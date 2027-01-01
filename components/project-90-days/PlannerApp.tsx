'use client';

// Project 90 Days аппын бүрхүүл: нэвтрэлт, эрх, хадгалалт, синк, зөрчил, суулгах, шинэчлэх.
// Аппын дэлгэцүүд өөрөө planner-engine.js-д. Өгөгдлийн жинхэнэ хамгаалалт нь Supabase-ийн RLS
// (p90_records, has_app); энд харуулах/нуух нь зөвхөн дэлгэцийн төлөв.
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase-browser';
import { mountPlanner, type PlannerHandle } from './planner-engine.js';
import { fromRecords, importInto, sanitize, toRecords, type Data, type PlannerState, type Records } from './records';
import { resolve, type Pick, type Row } from './sync-record';
import { PlannerStore, cleanOthers, removeUser } from './store';
import { SyncError, storedUser, syncNow, type Failure } from './sync';
import { Conflicts, Login, Menu, UpdateBanner, type Counts } from './PlannerUi';
import './planner.css';

const LEGACY_KEY = 'shildeg2027'; // хуучин HTML аппын localStorage
const LEGACY_FLAG = 'p90-legacy'; // 'no' эсвэл 'done:<хэрэглэгч>'
const WRITE_MS = 150, SYNC_MS = 4000, RETRY_MIN = 5_000, RETRY_MAX = 300_000;

type Phase = 'loading' | 'signed-out' | 'need-online' | 'no-access' | 'broken' | 'ready';
const ls = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* хувийн горим */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* хувийн горим */ } }
};
const live = (rows: Row[]): [string, Data][] => rows.filter((r) => r.data).map((r) => [r.key, r.data!]);

function saveFile(rows: Row[]) {
  const S = fromRecords(live(rows));
  const conflicts = rows.filter((r) => r.conflict).map((r) => ({ key: r.key, data: r.conflict!.data }));
  const l = document.createElement('a');
  l.href = URL.createObjectURL(new Blob([JSON.stringify(conflicts.length ? { ...S, conflicts } : S)], { type: 'application/json' }));
  l.download = `project-90-days-${new Date().toLocaleDateString('sv')}.json`;
  document.body.append(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(l.href), 60_000);
}

export default function PlannerApp() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [notice, setNotice] = useState('');
  const [counts, setCounts] = useState<Counts>({ dirty: 0, conflicts: 0, rejected: 0, rows: 0 });
  const [writing, setWriting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const [syncedAt, setSyncedAt] = useState(0);
  const [conflictRows, setConflictRows] = useState<Row[] | null>(null);
  const [menu, setMenu] = useState(false);
  const [legacy, setLegacy] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const store = useRef<PlannerStore | null>(null);
  const engine = useRef<PlannerHandle | null>(null);
  const state = useRef<PlannerState | null>(null);
  const snap = useRef<Records>(new Map());
  const pending = useRef(false);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const writeTimer = useRef(0), syncTimer = useRef(0), retry = useRef(0);
  const running = useRef<Promise<boolean> | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const leaving = useRef(false);
  const generation = useRef(0);

  const recount = useCallback(async () => {
    const s = store.current;
    if (!s) return;
    const rows = await s.rows();
    setCounts({ dirty: rows.filter((r) => r.dirty).length, conflicts: rows.filter((r) => r.conflict).length, rejected: rows.filter((r) => r.rejected).length, rows: rows.length });
    setConflictRows((open) => (open ? rows.filter((r) => r.conflict) : null));
  }, []);

  /** Дэлгэц дээрх өөрчлөлтийг IndexedDB-д бичнэ. Бүтэлгүйтвэл snap хэвээр: дараагийн удаа дахин бичнэ */
  const flush = useCallback((): Promise<void> => {
    clearTimeout(writeTimer.current);
    chain.current = chain.current.then(async () => {
      const s = store.current;
      if (!pending.current || !s || !state.current) return;
      pending.current = false;
      const next = toRecords(state.current);
      try {
        const n = await s.commit(snap.current, next);
        snap.current = next;
        setStorageFailed(false);
        if (n) channel.current?.postMessage('changed');
      } catch {
        pending.current = true;
        setStorageFailed(true);
      }
      if (!pending.current) setWriting(false);
      await recount().catch(() => {});
    });
    return chain.current;
  }, [recount]);

  /** Сангийн төлөвийг дэлгэцэд гаргана; энэ хооронд бичсэн зүйлийг алдахгүй */
  const reload = useCallback(async () => {
    const s = store.current;
    if (!s) return;
    for (let i = 0; i < 20; i++) {
      await flush();
      const rows = await s.rows();
      if (store.current !== s || !engine.current) return;
      if (pending.current && i < 19) continue;
      const S = fromRecords(live(rows));
      snap.current = toRecords(S);
      state.current = S;
      engine.current.setState(S);
      break;
    }
    await recount();
  }, [flush, recount]);

  const close = useCallback(() => {
    clearTimeout(syncTimer.current); clearTimeout(writeTimer.current);
    channel.current?.close(); channel.current = null;
    store.current?.close(); store.current = null;
    engine.current = null; state.current = null; pending.current = false; snap.current = new Map();
    root.current?.replaceChildren();
    setConflictRows(null); setMenu(false); setWriting(false);
  }, []);

  const sync = useCallback(async (): Promise<boolean> => {
    if (running.current) return running.current;
    const s = store.current;
    if (!s) return false;
    clearTimeout(syncTimer.current); syncTimer.current = 0;
    const job = (async () => {
      await flush();
      setSyncing(true);
      try {
        const changed = await syncNow(s);
        if (store.current !== s) return false;
        retry.current = 0;
        setFailure(null); setSyncedAt(Date.now());
        if (changed) { await reload(); channel.current?.postMessage('changed'); }
        return true;
      } catch (e) {
        if (store.current !== s) return false;
        const kind = e instanceof SyncError ? e.kind : 'server';
        setFailure(kind);
        if (kind === 'forbidden') {
          // Эрх хаагдсан: аппыг хаана, төхөөрөмж дээрх бичвэр үлдэнэ
          await flush(); await s.setMeta({ verifiedAt: 0 });
          engine.current = null; root.current?.replaceChildren();
          setPhase('no-access');
        } else if (kind !== 'auth') {
          retry.current = Math.min(RETRY_MAX, Math.max(RETRY_MIN, retry.current * 2));
          syncTimer.current = window.setTimeout(() => { syncTimer.current = 0; if (navigator.onLine) void sync(); }, retry.current);
        }
        return false;
      } finally {
        running.current = null;
        setSyncing(false);
        await recount().catch(() => {});
      }
    })();
    running.current = job;
    return job;
  }, [flush, recount, reload]);

  const boot = useCallback(async () => {
    const gen = ++generation.current;
    const stale = () => gen !== generation.current;
    close();
    setNotice(''); setFailure(null); setPhase('loading'); setSyncedAt(0);
    const u = storedUser();
    setUser(u);
    void cleanOthers(u?.id ?? null);
    if (!u) { setPhase('signed-out'); return; }
    let s: PlannerStore;
    try { s = await PlannerStore.open(u.id); } catch { setPhase('broken'); return; }
    if (stale()) { s.close(); return; }
    store.current = s;
    const meta = await s.meta();
    setSyncedAt(meta.syncedAt ?? 0);

    // Анх удаа, эсвэл эрх нь баталгаажаагүй: заавал онлайнаар шалгана
    if (!meta.verifiedAt || !meta.pulled) {
      try {
        await syncNow(s);
        setSyncedAt(Date.now());
      } catch (e) {
        if (stale()) return;
        const kind = e instanceof SyncError ? e.kind : 'server';
        await recount();
        if (kind === 'forbidden') setPhase('no-access');
        else if (kind === 'auth') { setNotice('Нэвтрэлтийн хугацаа дууссан байна. Дахин нэвтэрнэ үү.'); setPhase('signed-out'); }
        else setPhase('need-online');
        return;
      }
    }
    if (stale()) return;
    const S = fromRecords(live(await s.rows()));
    if (stale()) return;
    snap.current = toRecords(S);
    state.current = S;
    setPhase('ready');
    engine.current = mountPlanner(root.current!, {
      state: S,
      sanitize,
      onChange(next) {
        state.current = next;
        pending.current = true;
        setWriting(true);
        clearTimeout(writeTimer.current);
        writeTimer.current = window.setTimeout(() => void flush(), WRITE_MS);
        if (!syncTimer.current) syncTimer.current = window.setTimeout(() => { syncTimer.current = 0; void sync(); }, SYNC_MS);
      }
    });
    if ('BroadcastChannel' in window) {
      channel.current = new BroadcastChannel('p90-' + u.id);
      channel.current.onmessage = (e) => { if (e.data === 'changed') void reload(); else void boot(); };
    }
    setLegacy(!!ls.get(LEGACY_KEY) && !ls.get(LEGACY_FLAG));
    void navigator.storage?.persist?.().catch(() => false);
    await recount();
    void sync();
  }, [close, flush, recount, reload, sync]);

  useEffect(() => {
    void boot();
    const { data: sub } = supabase().auth.onAuthStateChange((event, session) => {
      if (leaving.current) return;
      // Supabase-ийн түгжээн дотроос дуудагддаг тул дараагийн мөчлөгт шилжүүлнэ
      setTimeout(async () => {
        if (event === 'SIGNED_OUT' && store.current) {
          await flush();
          await boot();
          setNotice('Нэвтрэлт дууссан байна. Илгээгдээгүй бичвэр энэ төхөөрөмжид хэвээр байгаа, дахин нэвтрэхэд хадгалагдана.');
        } else if (event === 'SIGNED_IN' && session && store.current && session.user.id !== store.current.uid) { await flush(); await boot(); }
      });
    });
    const online = () => { if (store.current && engine.current) void sync(); else if (storedUser()) void boot(); };
    const offline = () => setFailure('offline');
    const visible = () => {
      if (document.visibilityState === 'hidden') { void flush(); return; }
      engine.current?.resume();
      if (engine.current) void sync();
    };
    const hide = () => void flush();
    addEventListener('online', online); addEventListener('offline', offline); addEventListener('pagehide', hide);
    document.addEventListener('visibilitychange', visible);
    return () => {
      generation.current++;
      sub.subscription.unsubscribe();
      removeEventListener('online', online); removeEventListener('offline', offline); removeEventListener('pagehide', hide);
      document.removeEventListener('visibilitychange', visible);
      void flush().then(close);
    };
  }, [boot, close, flush, sync]);

  const merge = async (raw: string): Promise<string> => {
    const s = store.current;
    if (!s) return '';
    let incoming: Records;
    try { incoming = toRecords(sanitize(JSON.parse(raw))); } catch { return 'Хуулбар танигдсангүй. Хуучин аппын «Хуулбар авах» товчоор авсан бичвэр эсвэл татсан файл байх ёстой.'; }
    await flush();
    const current: Records = new Map(live(await s.rows()));
    const { next, added, skipped } = importInto(current, incoming);
    await s.commit(current, next);
    await reload();
    channel.current?.postMessage('changed');
    void sync();
    return `${added} бичлэг нэмэгдлээ.` + (skipped ? ` ${skipped} талбар одоогийн бичвэртэй зөрсөн тул одоогийнх нь хэвээр үлдлээ.` : '');
  };

  const importLegacy = async () => {
    const msg = await merge(ls.get(LEGACY_KEY) ?? '');
    if (/^\d/.test(msg)) ls.set(LEGACY_FLAG, 'done:' + user!.id);
    setLegacy(false);
    setNotice(msg);
  };

  const exportFile = async () => { await flush(); const s = store.current; if (s) saveFile(await s.rows()); };

  /** force = false: бүх зүйл серверт хадгалагдсан үед л гарна */
  const signOut = async (force: boolean): Promise<boolean> => {
    const s = store.current;
    if (!s) return false;
    await flush();
    if (!force) {
      if ((await s.rows()).some((r) => r.dirty)) await sync();
      if (store.current !== s || pending.current || (await s.rows()).some((r) => r.dirty)) return false;
    }
    leaving.current = true;
    const ch = channel.current;
    // Зөвхөн энэ төхөөрөмжөөс гарна. Интернэтгүй үед ч локал нэвтрэлт арилна
    await supabase().auth.signOut({ scope: 'local' }).catch(() => {});
    if (storedUser()) { leaving.current = false; setNotice('Гарч чадсангүй. Дахин оролдоно уу.'); return true; }
    ch?.postMessage('signed-out');
    close();
    if (ls.get(LEGACY_FLAG) === 'done:' + s.uid) { ls.del(LEGACY_KEY); ls.del(LEGACY_FLAG); }
    await removeUser(s.uid).catch(() => {});
    leaving.current = false;
    await boot();
    return true;
  };

  const pick = async (key: string, choice: Pick) => {
    await flush();
    await store.current?.update([key], (_, row) => (row?.conflict ? resolve(row, choice) : null));
    await reload();
    channel.current?.postMessage('changed');
    void sync();
  };
  const openConflicts = async () => { const s = store.current; if (s) setConflictRows((await s.rows()).filter((r) => r.conflict)); };

  const offline = failure === 'offline';
  const [tone, label] =
    storageFailed ? ['bad', 'Энэ хөтөч хадгалж чадахгүй байна. Хуудсыг бүү хаагаарай.']
    : counts.conflicts ? ['bad', `Хоёр төхөөрөмж дээр зөрсөн: ${counts.conflicts}`]
    : counts.rejected ? ['bad', `Хэт урт бичвэр хадгалагдсангүй: ${counts.rejected}`]
    : writing || (syncing && counts.dirty && !offline) ? ['busy', 'Хадгалж байна…']
    : offline ? ['off', counts.dirty ? `Холболтгүй. ${counts.dirty} өөрчлөлт энэ төхөөрөмжид хадгалагдсан` : 'Холболтгүй']
    : counts.dirty ? ['off', `Синк хийх шаардлагатай: ${counts.dirty}`]
    : ['ok', 'Хадгалагдлаа'];

  return (
    <div className="p90-shell">
      <UpdateBanner beforeReload={flush} />
      {phase === 'ready' && (
        <div className="p90-bar">
          <span className={'p90-status ' + tone} role="status" data-status={tone}>{label}</span>
          {counts.conflicts > 0 && <button type="button" onClick={openConflicts}>Сонгох</button>}
          {counts.dirty > 0 && !counts.conflicts && !syncing && <button type="button" onClick={() => void sync()}>Синк хийх</button>}
          <button type="button" onClick={() => setMenu(true)}>Цэс</button>
        </div>
      )}
      {notice && phase === 'ready' && <p className="p90-note" role="status">{notice} <button type="button" onClick={() => setNotice('')}>Ойлголоо</button></p>}
      {phase === 'ready' && legacy && (
        <div className="p90-note">
          <p>Энэ хөтөч дээр хуучин аппын тэмдэглэл байна. Таных мөн бол бүртгэлдээ нэг удаа импортлох уу? Одоогийн тэмдэглэл дарагдахгүй.</p>
          <div className="row"><button type="button" onClick={importLegacy}>Тийм, импортлох</button><button type="button" onClick={() => { ls.set(LEGACY_FLAG, 'no'); setLegacy(false); }}>Үгүй</button></div>
        </div>
      )}
      <div ref={root} hidden={phase !== 'ready'} data-planner />

      {phase !== 'ready' && (
        <main className="p90-gate" id="main">
          <img src="/project-90-days/logo.png" alt="" width={64} height={64} />
          <h1 className="p90-title">Project 90 Days</h1>
          {phase === 'loading' && <p role="status">Ачаалж байна…</p>}
          {phase === 'signed-out' && <Login notice={notice} onDone={boot} />}
          {phase === 'need-online' && <><p role="alert">Эхний удаа нээхэд интернэт хэрэгтэй. Холболтоо шалгаад дахин оролдоно уу.</p><button className="big" type="button" onClick={() => void boot()}>Дахин оролдох</button></>}
          {phase === 'broken' && <p role="alert">Энэ хөтөч дээр тэмдэглэл хадгалах боломжгүй байна. Хувийн (incognito) горимоос гараад, эсвэл өөр хөтчөөр нээнэ үү.</p>}
          {phase === 'no-access' && (
            <>
              <p role="alert"><strong>{user?.email}</strong> бүртгэлд энэ аппын эрх нээгдээгүй байна.</p>
              <p>«Өөрчлөлт 2027» багц авсан бол төлбөрөө баталгаажуулж, эрхээ нээлгэхээр <a href="tel:+97688116562">8811 6562</a> дугаарт холбогдоно уу. Энэ имэйлээ хэлээрэй.</p>
              <a className="p90-link" href="/uurchlult-2027">Багцын тухай үзэх</a>
              <button className="big" type="button" onClick={() => void boot()}>Эрхээ дахин шалгах</button>
              {counts.rows > 0 && <><p>Таны өмнөх бичвэр энэ төхөөрөмж дээр устаагүй байна{counts.dirty ? ` (${counts.dirty} нь серверт илгээгдээгүй)` : ''}.</p><button type="button" onClick={exportFile}>Файлаар хадгалж авах</button></>}
              <button type="button" onClick={() => setMenu(true)}>Гарах</button>
            </>
          )}
        </main>
      )}

      {menu && user && (
        <Menu email={user.email} counts={counts} syncedAt={syncedAt} failure={failure} hasAccess={phase === 'ready'}
          onClose={() => setMenu(false)} onSync={sync} onExport={exportFile} onImport={merge} onSignOut={signOut} />
      )}
      {conflictRows && conflictRows.length > 0 && <Conflicts rows={conflictRows} onPick={pick} onClose={() => setConflictRows(null)} />}
    </div>
  );
}

'use client';

// Vision Board 2027: сайтын нэвтрэлт, 1 сарын эрх, самбарын хадгалалтыг удирдана. Дэлгэц нь engine.js.
//
// Хадгалалт: өөрчлөгдсөн хэсэг (sections.ts) нь ~1 секундийн дараа vb_push-ээр, зураг нь private Storage руу явна.
// Серверт очоогүй бичвэр энэ хөтөчийн localStorage-д (vb-draft:<хэрэглэгч>) түр үлдэж, хадгалагдмагц устана.
// Эрх дуусахад сервер бичихийг хаана; энд зөвхөн харах горимд шилжиж, хадгалагдаагүй бичвэрийг дэлгэцэд үлдээнэ.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCart } from '@/components/cart/CartProvider';
import { money } from '@/lib/catalog';
import { supabase } from '@/lib/supabase-browser';
import AL from './core.js';
import { mountBoard, type BoardHandle } from './engine.js';
import { CloudError, SLUG, getAccess, loadImages, pull, push, removeImages, uploadImage, wipeAll, type Access } from './cloud';
import { hasLegacy, markLegacy, readLegacy, toJpeg } from './legacy';
import { KEYS, clean, fromSections, importInto, stable, toSections, type Board, type Key, type Sections } from './sections';

const SAVE_MS = 1100, RETRY_MS = 8000, BUNDLE = 'oorchlolt-2027';
const LOGIN = '/nevtreh?next=my-courses/vision-board';
type Phase = 'loading' | 'signed-out' | 'none' | 'offline' | 'ready';

type Session = {
  uid: string;
  email: string;
  state: Board;
  /** Сервер дэх хэсэг бүрийн агуулга (stable) ба хувилбар */
  saved: Record<Key, string>;
  rev: Partial<Record<Key, number>>;
  images: Record<string, string>;
  /** Storage руу хараахан очоогүй зургууд */
  uploads: Map<string, Blob>;
  removals: Set<string>;
  conflicts: Partial<Record<Key, { data: Board; rev: number }>>;
  /** Илгээсэн боловч хариу нь ирээгүй үйлдлүүд: өөрийн илгээлтээ «өөр төхөөрөмж» гэж андуурахгүй */
  sent: Set<string>;
  rejected: Set<Key>;
};

const draftKey = (uid: string) => 'vb-draft:' + uid;
type Draft = { parts?: Partial<Record<Key, { data: Board; rev: number }>>; removals?: string[] };
const readDraft = (uid: string): Draft => { try { return JSON.parse(localStorage.getItem(draftKey(uid)) || '{}') || {}; } catch { return {}; } };

/** «2027.02.01 18:30» — Улаанбаатарын цагаар */
function when(iso: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ulaanbaatar', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}`;
}

export default function VisionBoardApp() {
  const box = useRef<HTMLDivElement>(null);
  const board = useRef<BoardHandle | null>(null);
  const ses = useRef<Session | null>(null);
  const timer = useRef(0), draftTimer = useRef(0), expiry = useRef(0);
  const busy = useRef(false), again = useRef(false);
  const readOnly = useRef(false);
  const [phase, setPhase] = useState<Phase>('loading');
  const [access, setAccess] = useState<Access | null>(null);
  const [locked, setLocked] = useState(false);
  const [unsaved, setUnsaved] = useState(0);
  const [conflict, setConflict] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);
  const [legacy, setLegacy] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const { items, add, open, getProduct } = useCart();

  /* ---------- Юу хадгалагдаагүй байна ---------- */
  const dirty = useCallback((s: Session) => {
    const now = toSections(s.state, s.uploads);
    return KEYS.filter((k) => stable(now[k]) !== s.saved[k]).map((k) => ({ key: k, data: now[k] }));
  }, []);
  const pending = useCallback((s: Session) => dirty(s).length + s.uploads.size, [dirty]);

  const writeDraft = useCallback(() => {
    const s = ses.current; if (!s) return;
    const d = dirty(s);
    try {
      if (!d.length && !s.removals.size) localStorage.removeItem(draftKey(s.uid));
      else localStorage.setItem(draftKey(s.uid), JSON.stringify({ parts: Object.fromEntries(d.map((x) => [x.key, { data: x.data, rev: s.rev[x.key] ?? 0 }])), removals: [...s.removals] }));
    } catch { /* зай дүүрсэн, хувийн горим: санах ойд хэвээр, төлөв нь «хадгалагдаагүй» */ }
  }, [dirty]);

  const status = useCallback((kind: 'ok' | 'saving' | 'bad', text: string) => board.current?.setStatus(kind, text), []);

  /* ---------- Эрх ---------- */
  const lock = useCallback((v: boolean) => {
    readOnly.current = v; setLocked(v); board.current?.setReadOnly(v);
  }, []);
  const flushRef = useRef<() => Promise<void>>(async () => {});
  const applyAccess = useCallback((a: Access) => {
    setAccess(a);
    clearTimeout(expiry.current);
    lock(a.state !== 'active');
    if (a.state === 'active' && !a.admin && a.seconds_left != null) {
      // Төхөөрөмжийн цаг биш, серверийн өгсөн үлдсэн хугацаагаар. Дуусахаас өмнө сүүлийн бичвэрийг илгээнэ.
      const end = performance.now() + a.seconds_left * 1000;
      const tick = () => {
        const left = end - performance.now();
        if (left <= 0) { lock(true); getAccess().then(applyAccessRef.current, () => status('bad', 'Эрхийн хугацаа дууссан')); return; }
        if (left < 6000) void flushRef.current();
        expiry.current = window.setTimeout(tick, left > 6000 ? Math.min(left - 5000, 3600_000) : left + 50);
      };
      tick();
    }
  }, [lock, status]);
  const applyAccessRef = useRef(applyAccess); applyAccessRef.current = applyAccess;

  /* ---------- Хадгалах ---------- */
  const flush = useCallback(async () => {
    const s = ses.current; if (!s) return;
    if (busy.current) { again.current = true; return; }
    clearTimeout(timer.current);
    if (readOnly.current) { const n = pending(s); setUnsaved(n); status(n ? 'bad' : 'ok', n ? 'Хадгалагдаагүй өөрчлөлт байна' : 'Зөвхөн харах'); return; }
    busy.current = true;
    let retry = false;
    try {
      if (pending(s) || s.removals.size) status('saving', 'Хадгалж байна');
      const queue = [...s.uploads];
      for (let i = 0; i < queue.length; i += 3) {
        await Promise.all(queue.slice(i, i + 3).map(async ([id, blob]) => { await uploadImage(s.uid, id, blob); if (!s.uploads.delete(id)) s.removals.add(id); /* илгээж байх зуур хассан зураг */ }));
      }
      const changes = dirty(s).filter((c) => !s.conflicts[c.key]).map((c) => ({ key: c.key, data: c.data, base_rev: s.rev[c.key] ?? 0, mid: crypto.randomUUID() }));
      s.rejected.clear();
      if (changes.length) {
        changes.forEach((c) => s.sent.add(c.mid));
        for (const r of await push(changes)) {
          const mine = changes.find((c) => c.key === r.key)!;
          if (r.status === 'ok') { s.saved[r.key] = stable(mine.data); s.rev[r.key] = r.rev; }
          else if (r.status === 'rejected') s.rejected.add(r.key);
          // Хариу нь алдагдсан өөрийн өмнөх илгээлт: түүний дээр үргэлжлүүлнэ
          else if (r.mid && s.sent.has(r.mid)) { s.rev[r.key] = r.rev; again.current = true; }
          else s.conflicts[r.key] = { data: r.data ?? {}, rev: r.rev };
        }
        s.sent.clear();
      }
      // Самбараас хассан зургийг самбар нь хадгалагдсаны дараа л устгана
      if (s.removals.size && !dirty(s).some((d) => d.key === 'collage')) {
        const ids = [...s.removals];
        await removeImages(s.uid, ids); ids.forEach((id) => s.removals.delete(id));
      }
      setNeedLogin(false);
      const left = pending(s);
      if (Object.keys(s.conflicts).length) { setConflict(true); status('bad', 'Өөр төхөөрөмж дээр өөрчлөгдсөн байна'); }
      else if (s.rejected.size) status('bad', 'Бичвэр хэт том тул хадгалж чадсангүй');
      else if (left) { retry = true; status('saving', 'Хадгалж байна'); }
      else status('ok', 'Хадгалагдлаа');
    } catch (e) {
      const kind = e instanceof CloudError ? e.kind : 'offline';
      if (kind === 'forbidden') {
        status('bad', 'Хадгалж чадсангүй');
        await getAccess().then((a) => applyAccessRef.current(a), () => {});
      } else if (kind === 'auth') { setNeedLogin(true); status('bad', 'Нэвтрэлт дууссан. Хадгалагдаагүй байна'); }
      else { retry = true; status('bad', kind === 'offline' ? 'Холболт тасарлаа. Хадгалагдаагүй байна' : 'Хадгалж чадсангүй. Дахин оролдоно'); }
    }
    busy.current = false;
    setUnsaved(pending(s)); writeDraft();
    if (ses.current !== s) return;
    if (again.current) { again.current = false; timer.current = window.setTimeout(() => void flushRef.current(), 50); }
    else if (retry) timer.current = window.setTimeout(() => void flushRef.current(), RETRY_MS);
  }, [dirty, pending, status, writeDraft]);
  flushRef.current = flush;

  const changed = useCallback((state: Board) => {
    const s = ses.current; if (!s) return;
    s.state = state;
    status('saving', 'Хадгалж байна');
    clearTimeout(draftTimer.current); draftTimer.current = window.setTimeout(writeDraft, 250);
    clearTimeout(timer.current); timer.current = window.setTimeout(() => void flushRef.current(), SAVE_MS);
  }, [status, writeDraft]);

  /* ---------- Ачаалах ---------- */
  const fetchImages = useCallback(async (s: Session, ids: string[]) => {
    const need = ids.filter((id) => !s.images[id]);
    if (!need.length) { setMissing([]); return; }
    const r = await loadImages(s.uid, need);
    Object.assign(s.images, r.images); setMissing(r.missing);
  }, []);
  const collageIds = (s: Session) => (s.state.collage as { id: string }[]).map((c) => c.id);

  const boot = useCallback(async () => {
    setPhase('loading'); setNote('');
    try {
      const { data } = await supabase().auth.getSession();
      const user = data.session?.user;
      if (!user) { setPhase('signed-out'); return; }
      const a = await getAccess();
      if (a.state === 'none') { setAccess(a); setPhase('none'); return; }
      const rows = await pull(user.id);
      const parts = Object.fromEntries(rows.map((r) => [r.key, r.data])) as Partial<Sections>;
      const server = fromSections(rows.length ? parts : AL.newState() as Partial<Sections>);
      const base = toSections(server);
      const s: Session = {
        uid: user.id, email: user.email ?? '', state: server, images: {}, uploads: new Map(), removals: new Set(), conflicts: {}, sent: new Set(), rejected: new Set(),
        saved: Object.fromEntries(KEYS.map((k) => [k, stable(base[k])])) as Record<Key, string>,
        rev: Object.fromEntries(rows.map((r) => [r.key, r.rev]))
      };
      // Өмнө нь илгээгдэж амжаагүй бичвэр
      const draft = readDraft(s.uid), mine: Partial<Sections> = {};
      for (const k of KEYS) {
        const d = draft.parts?.[k]; if (!d) continue;
        mine[k] = d.data;
        if (d.rev !== (s.rev[k] ?? 0)) s.conflicts[k] = { data: base[k], rev: s.rev[k] ?? 0 };
      }
      if (Object.keys(mine).length) s.state = fromSections({ ...base, ...mine });
      for (const k of Object.keys(s.conflicts) as Key[]) if (stable(toSections(s.state)[k]) === s.saved[k]) delete s.conflicts[k];
      (draft.removals ?? []).forEach((id) => { if (!collageIds(s).includes(id)) s.removals.add(id); });
      await fetchImages(s, collageIds(s));
      ses.current = s;
      readOnly.current = a.state !== 'active';
      setConflict(Object.keys(s.conflicts).length > 0);
      setLegacy(a.state === 'active' && hasLegacy(s.uid));
      setPhase('ready'); applyAccess(a);
    } catch (e) {
      const kind = e instanceof CloudError ? e.kind : 'offline';
      setPhase(kind === 'auth' ? 'signed-out' : 'offline');
    }
  }, [applyAccess, fetchImages]);

  useEffect(() => { void boot(); }, [boot]);

  const replace = useCallback((next: Board) => {
    const s = ses.current!; s.state = next; board.current?.setState(next, s.images); changed(next);
  }, [changed]);

  /* Импорт: хуучин аппын энэ хөтөч дэх өгөгдөл эсвэл JSON файл */
  const importData = useCallback(async (old: Board, pictures: Record<string, string>) => {
    const s = ses.current!; const ids: Record<string, string> = {};
    const collage = Array.isArray(old.collage) ? old.collage : [];
    // Хамгийн хуучин хувилбарын зургийн сан (gallery) самбарт шилжинэ
    const gallery = (Array.isArray(old.gallery) ? old.gallery : []).map((g: unknown) => (typeof g === 'string' ? g : String((g as Board)?.u ?? '')));
    const extra = collage.length ? [] : gallery.map((u: string, i: number) => { pictures['g' + i] = u; return { id: 'g' + i, x: .25 + (i % 2) * .5, y: .15 + (Math.floor(i / 2) % 4) * .23, w: .45, r: 0, ar: 1 }; });
    for (const c of [...collage, ...extra] as Board[]) {
      const jpeg = typeof pictures[c.id] === 'string' ? await toJpeg(pictures[c.id]) : null;
      if (!jpeg) continue;
      const id = AL.uid('i'); ids[c.id] = id; s.images[id] = URL.createObjectURL(jpeg); s.uploads.set(id, jpeg);
    }
    replace(importInto(s.state, { ...old, collage: [...collage, ...extra] }, ids));
    setNote('Өмнөх өгөгдөл нэмэгдлээ. Одоогийн бичвэр хэвээр үлдсэн.');
  }, [replace]);

  /* ---------- Дэлгэцийг холбох ---------- */
  useEffect(() => {
    const s = ses.current;
    if (phase !== 'ready' || !s || !box.current) return;
    const h = mountBoard(box.current, {
      state: s.state, images: s.images, email: s.email, readOnly: readOnly.current,
      onChange: changed,
      addImage(id, blob) { s.uploads.set(id, blob); },
      removeImage(id) { if (!s.uploads.delete(id)) s.removals.add(id); },
      async exportJson(state) {
        const images: Record<string, string> = {};
        await Promise.all(Object.entries(s.images).map(async ([id, url]) => {
          const blob = await (await fetch(url)).blob();
          images[id] = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = no; r.readAsDataURL(blob); });
        }));
        return new Blob([JSON.stringify({ ...clean(state), images }, null, 1)], { type: 'application/json' });
      },
      async importFile(file) {
        try {
          const d = JSON.parse(await file.text());
          if (!d || !Array.isArray(d.wishes)) throw new Error('format');
          await importData(d, d.images && typeof d.images === 'object' ? d.images : {});
        } catch { h.toast('Энэ файл Vision Board-ийн JSON файл биш байна'); }
      },
      async wipe() {
        if (busy.current) return false;
        busy.current = true; clearTimeout(timer.current);
        try { await wipeAll(s.uid); } catch { return false; } finally { busy.current = false; }
        Object.values(s.images).forEach((u) => URL.revokeObjectURL(u));
        try { localStorage.removeItem(draftKey(s.uid)); } catch { /* хувийн горим */ }
        ses.current = null; void boot();
        return true;
      },
      async logout() {
        await flushRef.current();
        const n = pending(s);
        if (n && !confirm('Серверт хадгалагдаагүй өөрчлөлт байна. Гарвал устна.\n\nҮлдээхийг хүсвэл «Болих» дараад цэснээс «Өгөгдлөө JSON файлаар татах»-ыг сонгоорой. Ингээд гарах уу?')) return;
        ses.current = null; clearTimeout(draftTimer.current);
        try { localStorage.removeItem(draftKey(s.uid)); } catch { /* хувийн горим */ }
        await supabase().auth.signOut().catch(() => {});
        location.assign('/minii-hicheel');
      }
    });
    board.current = h;
    void flushRef.current();
    return () => { h.destroy(); board.current = null; };
  }, [phase, boot, changed, importData, pending]);

  /* ---------- Гадны үйл явдал ---------- */
  useEffect(() => {
    const online = () => { if (ses.current) void flushRef.current(); else void boot(); };
    const offline = () => { if (ses.current) status('bad', pending(ses.current) ? 'Холболт тасарлаа. Хадгалагдаагүй байна' : 'Холболт тасарлаа'); };
    const leave = (e: BeforeUnloadEvent) => { const s = ses.current; if (s && pending(s)) { writeDraft(); e.preventDefault(); } };
    // Өөр төхөөрөмж дээр засаад буцаж ирсэн байж болно: энд өөрчлөлтгүй бол шинэ хувилбарыг авна
    const visible = async () => {
      const s = ses.current;
      if (!s) return;
      if (document.visibilityState !== 'visible') { writeDraft(); void flushRef.current(); return; }
      try {
        applyAccessRef.current(await getAccess());
        if (pending(s) || busy.current) { void flushRef.current(); return; }
        const rows = (await pull(s.uid)).filter((r) => r.rev !== (s.rev[r.key] ?? 0));
        if (!rows.length || pending(s) || busy.current || ses.current !== s) return;
        const next = fromSections({ ...toSections(s.state), ...Object.fromEntries(rows.map((r) => [r.key, r.data])) });
        const base = toSections(next);
        rows.forEach((r) => { s.rev[r.key] = r.rev; s.saved[r.key] = stable(base[r.key]); });
        s.state = next; await fetchImages(s, collageIds(s));
        board.current?.setState(next, s.images);
      } catch { /* холболтгүй: дараагийн удаа */ }
    };
    addEventListener('online', online); addEventListener('offline', offline); addEventListener('beforeunload', leave); addEventListener('pagehide', writeDraft);
    document.addEventListener('visibilitychange', visible);
    const { data } = supabase().auth.onAuthStateChange((event, session) => {
      const s = ses.current; if (!s) return;
      if (event === 'SIGNED_OUT') { if (pending(s)) setNeedLogin(true); else { ses.current = null; setPhase('signed-out'); } }
      // Өөр хүн нэвтэрсэн бол өмнөх хүний самбарыг дэлгэцээс бүрэн авна
      else if (session && session.user.id !== s.uid) { writeDraft(); ses.current = null; location.reload(); }
      else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') setTimeout(() => void flushRef.current(), 0);
    });
    return () => {
      removeEventListener('online', online); removeEventListener('offline', offline); removeEventListener('beforeunload', leave); removeEventListener('pagehide', writeDraft);
      document.removeEventListener('visibilitychange', visible); data.subscription.unsubscribe();
      clearTimeout(timer.current); clearTimeout(draftTimer.current); clearTimeout(expiry.current);
    };
  }, [boot, fetchImages, pending, status, writeDraft]);

  const resolve = async (keepMine: boolean) => {
    const s = ses.current!; const c = s.conflicts; s.conflicts = {}; setConflict(false);
    for (const k of Object.keys(c) as Key[]) s.rev[k] = c[k]!.rev;
    if (!keepMine) {
      const theirs = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v!.data]));
      const next = fromSections({ ...toSections(s.state), ...theirs }), base = toSections(next);
      for (const k of Object.keys(c) as Key[]) s.saved[k] = stable(base[k]);
      if (c.collage) { s.uploads.clear(); s.removals.clear(); }
      s.state = next; await fetchImages(s, collageIds(s));
      board.current?.setState(next, s.images);
    }
    void flush();
  };
  const runImport = async () => {
    const s = ses.current!; setLegacy(false);
    const old = await readLegacy();
    await importData(old.state, old.images); markLegacy(s.uid, true);
  };
  const retryImages = async () => { const s = ses.current!; await fetchImages(s, missing); board.current?.setState(s.state, s.images); };
  const buy = () => {
    // Багцад энэ апп багтдаг: хоёуланг нь зэрэг төлүүлэхгүй
    if (!items.some((l) => l.id === SLUG || l.id === BUNDLE)) add(SLUG);
    open();
  };
  const price = getProduct(SLUG)?.price;

  return (
    <div className="vb">
      <div className="vb-bar">
        <a href="/minii-hicheel">← Миний хичээл</a>
        {phase === 'ready' && access && (
          <span>{access.expires_at ? <>{locked ? 'Эрх дууссан: ' : 'Эрх дуусах: '}<b>{when(access.expires_at)}</b></> : access.admin ? 'Админ эрх' : ''}</span>
        )}
      </div>
      {phase === 'ready' && (
        <div className="vb-notes">
          {locked && (
            <div className="warnbox" role="status">
              <p><b>Эрхийн хугацаа дууссан.</b> Өмнөх самбар тань хэвээр. Харах, татах боломжтой, засах бол эрхээ сунгана уу.</p>
              {unsaved > 0 && <p>Сүүлийн өөрчлөлт серверт хадгалагдаагүй, дэлгэц дээр үлдсэн. «Цэс» → «Өгөгдлөө JSON файлаар татах»-аар хадгалж аваарай. Эрхээ сунгавал энэ төхөөрөмжөөс үргэлжлүүлэн хадгална.</p>}
              <div className="row"><button className="btn sm" type="button" onClick={buy}>Эрх сунгах</button><button className="btn ghost sm" type="button" onClick={() => void getAccess().then((a) => { applyAccess(a); void flush(); }, () => setNote('Эрхийг шалгаж чадсангүй. Интернэтээ шалгана уу.'))}>Эрхээ дахин шалгах</button></div>
            </div>
          )}
          {needLogin && <div className="warnbox" role="alert"><p>Нэвтрэлтийн хугацаа дууссан. Шинэ цонхонд дахин нэвтэрмэгц өөрчлөлт тань хадгалагдана.</p><a className="btn sm" href="/nevtreh" target="_blank" rel="noopener">Дахин нэвтрэх</a></div>}
          {conflict && !locked && (
            <div className="warnbox" role="alert">
              <p><b>Энэ самбарыг өөр төхөөрөмж дээр бас зассан байна.</b> Аль хувилбарыг үлдээх вэ? Сонгох хүртэл аль нь ч устахгүй.</p>
              <div className="row"><button className="btn sm" type="button" onClick={() => void resolve(true)}>Энэ дэлгэц дээрхийг</button><button className="btn ghost sm" type="button" onClick={() => void resolve(false)}>Нөгөө төхөөрөмжийнхийг</button></div>
            </div>
          )}
          {legacy && (
            <div className="note">
              <p>Энэ хөтөч дээр өмнөх Vision Board-ийн өгөгдөл байна. Таных мөн бол бүртгэлдээ нэг удаа нэмэх үү? Одоогийн бичвэр дарагдахгүй.</p>
              <div className="row"><button className="btn sm" type="button" onClick={() => void runImport()}>Тийм, импортлох</button><button className="btn ghost sm" type="button" onClick={() => { markLegacy(ses.current!.uid, false); setLegacy(false); }}>Үгүй</button></div>
            </div>
          )}
          {missing.length > 0 && <div className="warnbox" role="status"><p>{missing.length} зураг ачаалж чадсангүй. Самбараас хасагдаагүй.</p><button className="btn ghost sm" type="button" onClick={() => void retryImages()}>Дахин ачаалах</button></div>}
          {note && <div className="note" role="status"><p>{note}</p><button className="btn ghost sm" type="button" onClick={() => setNote('')}>Ойлголоо</button></div>}
        </div>
      )}
      {phase === 'ready' ? <div ref={box} data-board /> : (
        <main className="vb-gate" id="main">
          <h1>Vision Board 2027</h1>
          {phase === 'loading' && <p role="status">Ачаалж байна…</p>}
          {phase === 'signed-out' && <><p>Самбараа нээхийн тулд сайтын бүртгэлээрээ нэвтэрнэ үү.</p><a className="btn" href={LOGIN}>Нэвтрэх</a></>}
          {phase === 'offline' && <><p role="alert">Холболт тасарлаа. Интернэтээ шалгаад дахин оролдоно уу.</p><button className="btn" type="button" onClick={() => void boot()}>Дахин оролдох</button></>}
          {phase === 'none' && (
            <>
              <p role="alert">Таны бүртгэлд Vision Board 2027-ийн эрх нээгдээгүй байна.</p>
              <p>Төлбөрөө төлсөн бол <a href="tel:+97688116562">8811 6562</a> дугаарт холбогдож, захиалгын дугаар, бүртгэлтэй имэйлээ хэлээрэй.</p>
              <div className="row"><button className="btn" type="button" onClick={buy}>1 сарын эрх авах{price ? ` — ${money(price)}` : ''}</button><button className="btn ghost" type="button" onClick={() => void boot()}>Эрхээ дахин шалгах</button></div>
            </>
          )}
        </main>
      )}
    </div>
  );
}

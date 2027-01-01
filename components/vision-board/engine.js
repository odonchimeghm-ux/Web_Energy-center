/* Алхам: 100 хүслээс бодит алхам руу. Дэлгэцийн логик (эх аппаас хөрвүүлсэн). Нэвтрэлт, эрх, хадгалалт гадна (VisionBoardApp). */
import AL from './core.js';
import ART from './art.js';
import EX from './export.js';
import mark from './assets/mark.webp';

export function mountBoard(root, host) {
/* Алхам: 100 хүслээс бодит алхам руу. Дэлгэцийн логик. */
  const $ = (s, r) => (r || root).querySelector(s);
  const esc = EX.esc;
  const STEPS = [
    { id: 1, t: '100 хүсэл', i: '✨' },
    { id: 2, t: 'Ойлгох', i: '🔍', h: 'Өөрийгөө ойлгоё', p: 'Хүслүүдээ нэгтгэж, өөрт чухлаа тодруулна.' },
    { id: 3, t: 'Самбар', i: '🖼️', h: '«Мөрөөдлийн самбар» 2027 бүтээе', p: 'Таны сонгосон хүслүүд нэгэн зурагт нэгдэж, мөрөөдлийн самбар тань бүтнэ.' },
    { id: 4, t: String(AL.YEAR), i: '🗺️', h: 'Замаа гэрэлтүүлье', p: 'Одоо зорилгуудаа жижиг алхамууд болгон хувиргая.' },
    { id: 5, t: 'Багц', i: '🎁', h: 'Бэлгээ авъя', p: 'Өөрийн жинхэнэ хүсэлд тулгуурлан бүтээсэн, 2027 оны мөрөөдлийн самбар, эхний 90 хоногийн «Project 90 days» төлөвлөгөө тань бэлэн боллоо.<br><br>Өөртөө зориулсан бэлгээ хүлээн аваарай!' }
  ];

  let S = host.state, step = 1, ro = host.readOnly;
  let saveState = { t: 'ok', msg: '' };
  const off = new AbortController();
  const on = (target, type, fn) => target.addEventListener(type, fn, { signal: off.signal });
  root.innerHTML = '<div id="app"></div><div id="toast" role="status" aria-live="polite"></div>';
  /* Хэвлэх хэсэг <body>-ийн шууд хүүхэд байна: хэвлэхэд бусад бүхнийг нууна (vision-board.css) */
  const printBox = document.createElement('div');
  printBox.className = 'vb vb-print'; printBox.setAttribute('aria-hidden', 'true');
  printBox.innerHTML = '<div id="printRoot"></div>';
  document.body.appendChild(printBox);
  const ui = { sel: null, pvZoom: window.matchMedia('(max-width:720px)').matches ? 0 : 0.7, eco: false };

  /* ---------- Хадгалалт ---------- */
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2800); }
  function setStatus(t, msg) { saveState = { t, msg }; const e = $('#status'); if (e) { e.textContent = msg; e.className = 'status ' + t; } }
  /* Хадгалалтыг гаднаас (VisionBoardApp) удирдана: өөрчлөгдсөн хэсэг нь л Supabase руу явна. */
  function changed() { if (!ro) host.onChange(S); }
  const RO_MSG = 'Эрх дууссан тул засах боломжгүй. Харах, татах боломжтой.';
  /* Эрх дууссан үед зөвшөөрөх үйлдлүүд: харах, татах, хэвлэх */
  const RO_OK = new Set(['menu', 'step', 'visprint', 'vispng', 'printboard', 'sec', 'selall', 'selboard', 'selpriv', 'pdfsel', 'printsel', 'docxsel', 'pdf', 'docx', 'png', 'export-json', 'logout']);
  function lock() {
    if (!ro) return;
    root.querySelectorAll('#main input, #main textarea, #main button, #main label.btn').forEach(e => {
      if (e.id === 'eco' || RO_OK.has(e.dataset.act)) return;
      if (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && /^(text|number)$/.test(e.type))) e.readOnly = true;
      else if (e.tagName === 'LABEL') e.hidden = true;
      else e.disabled = true;
    });
  }

  /* ---------- Туслахууд ---------- */
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); const l = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[l] = v; }
  const hasPlan = () => (S.goals || []).some(g => g.plan);
  const chips = ids => (ids || []).map(id => { const c = AL.CAT_BY_ID[id]; return c ? `<span class="chip" style="background:${c.color}">${esc(c.name)}</span>` : ''; }).join('') || '<span class="chip mut">Ангилаагүй</span>';
  const sci = () => ''; // «Судалгааны үндэс» хэсгийг хэрэглэгчийн хүсэлтээр нуусан

  /* Гацуур: дууссан алхам бүрт нэг чимэглэл асна, дөрөв бүрдвэл од гэрэлтэнэ. */
  const tree = done => {
    const balls = [[62, 122], [40, 88], [72, 66], [52, 40]], n = [1, 2, 3, 4].filter(k => done[k]).length;
    return `<svg class="tree" viewBox="0 0 110 160" role="img" aria-label="Гацуур: 4 алхмаас ${n} нь асаалттай">
      <rect x="48" y="138" width="14" height="18" rx="3" fill="#7a5a32"/>
      <g fill="#1f6b4f" stroke="#d5dee4" stroke-width="1.4" stroke-linejoin="round"><path d="M55 74 L104 142 Q55 130 6 142Z"/><path d="M55 46 L94 108 Q55 98 16 108Z"/><path d="M55 20 L84 74 Q55 66 26 74Z"/></g>
      <path d="M30 122 Q55 136 82 116 M32 92 Q55 100 76 82 M40 62 Q55 68 68 54" fill="none" stroke="#e3bd5b" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/>
      ${balls.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.5" ${done[i + 1] ? 'class="lit" fill="#ffd96a"' : 'fill="#52766a"'} stroke="#f3f7fa" stroke-width="1"/>`).join('')}
      <path ${n === 4 ? 'class="lit" fill="#ffe27a"' : 'fill="#d5dee4"'} d="M55 2l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1Z"/></svg>`;
  };

  /* ---------- Дэлгэц ---------- */
  /* Хүсэл нь устсан, өөрчлөгдсөн зорилгыг устгахгүй түр хадгална. Хүсэл эргэж орвол сэргээнэ. */
  function syncGoals() {
    const items = AL.items(S), byId = new Map(items.map(i => [i.id, i]));
    const live = [], parked = [];
    for (const g of (S.goals || []).concat(S.orphanGoals || [])) {
      let it = byId.get(g.itemId);
      if (!it && g.itemText) { it = items.find(i => i.text === g.itemText); if (it) g.itemId = it.id; }
      if (it && live.length < 3 && !live.some(x => x.itemId === g.itemId)) { g.itemText = it.text; live.push(g); } else parked.push(g);
    }
    if (live.length !== (S.goals || []).length) S.approved = false;
    S.goals = live; S.orphanGoals = parked;
  }
  /* Нэг хуудсандаа дахин зурахад гүйлгэсэн байрлалыг хадгална, алхам солиход дээрээс нь эхэлнэ. */
  let lastView = '';
  const lists = () => [...root.querySelectorAll('#main .pick')].map(e => e.parentElement).filter((e, i, a) => a.indexOf(e) === i);
  function render() {
    const view = String(step), keep = view === lastView, y = window.scrollY, tops = keep ? lists().map(e => e.scrollTop) : [];
    lastView = view;
    draw();
    lock();
    fitAll();
    lists().forEach((e, i) => { e.scrollTop = tops[i] || 0; });
    window.scrollTo(0, keep ? y : 0);
  }
  /* Бичвэрийн талбар агуулгынхаа хэмжээгээр сунана (утсан дээр). */
  const phone = () => window.matchMedia('(max-width:720px)').matches;
  function fit(t) { if (t.id === 'wishText') return; if (!phone()) { t.style.height = ''; return; } const y = window.scrollY; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; if (window.scrollY !== y) window.scrollTo(0, y); }
  function fitAll() { root.querySelectorAll('#main textarea').forEach(fit); }
  on(root, 'input', e => { if (e.target.tagName === 'TEXTAREA') fit(e.target); });
  on(window, 'resize', () => { fitAll(); if (step === 5) fitPreview(); });
  /* A4 хуудсыг утасны өргөнд багтаана. */
  function fitPreview() { const pv = $('#pv'); if (pv) pv.style.setProperty('--z', ui.pvZoom || Math.max(.2, (pv.parentElement.clientWidth - 18) / 794).toFixed(3)); }
  function draw() {
    const app = $('#app');
    const inApp = /FBAN|FBAV|FB_IAB|Instagram/.test(navigator.userAgent) ? '<div class="banner"><b>Safari эсвэл Chrome дээр нээгээрэй.</b> Facebook, Instagram доторх хөтөч дээр PDF, зураг татагдахгүй байж болно.</div>' : '';
    syncGoals();
    const stepDone = { 1: S.wishes.length >= 10, 2: S.wishes.some(w => (w.cats || []).length), 3: (S.picks || []).length >= 6, 4: S.approved, 5: false };
    app.innerHTML = `${inApp}<div class="top"><div class="topin"><div class="logo"><span class="brand-spark"><img src="${mark.src}" alt="Энержи сэтгэл зүйн төв"></span><span>Өөрчлөлт 2027<span class="vbt">Vision Board</span><small>Одоо · Өнгөрсөн · <b class="next">Ирээдүй</b></small></span></div>
      <div class="menu" id="menu"><button class="btn ghost sm" data-act="menu">Цэс</button><div class="pop">
        <div class="muted" style="padding:6px 8px;font-size:.82rem">${esc(host.email)}</div>
        <button data-act="export-json">Өгөгдлөө JSON файлаар татах</button>
        ${ro ? '' : '<label class="mi">Хуучин JSON файлаас нэмэх<input type="file" accept="application/json,.json" hidden data-act="import-json"></label><button data-act="wipe">Бүх мэдээллээ устгах</button>'}
        <button data-act="logout">Гарах</button></div></div></div>
      <nav class="steps">${STEPS.map(s => `<button data-act="step" data-v="${s.id}" class="${step === s.id ? 'on' : ''} ${stepDone[s.id] ? 'done' : ''}"><i aria-hidden="true">${s.i}</i><span>${s.t}</span></button>`).join('')}</nav></div>
      <main id="main"></main><span id="status" class="status" role="status"></span><footer class="app-footer"><b>Энержи сэтгэл зүйн төв</b><small>© 2027 · <a class="site" href="https://www.energyacademy.mn" target="_blank" rel="noopener">www.energyacademy.mn</a> · Хуулбарлан борлуулахыг хориглоно.</small></footer>`;
    setStatus(saveState.t, saveState.msg);
    const m = $('#main');
    try { ({ 1: v1, 2: v2, 3: v3, 4: v4, 5: v5 })[step](m); }
    catch { m.innerHTML = '<div class="card"><h3>Энэ хэсгийг нээхэд алдаа гарлаа</h3><p class="muted">Таны мэдээлэл хадгалагдсан хэвээр. Хуудсаа дахин ачаална уу.</p></div>'; }
    const art = m.querySelector('.welcome-panel>img');
    if (art) art.outerHTML = tree(stepDone);
    const st = STEPS[step - 1];
    if (st.h) m.insertAdjacentHTML('afterbegin', `<div class="trail-hero"><span>${tree(stepDone)}</span><div><small>${step} / 5 алхам</small><b>${st.h}</b><p>${st.p}</p></div></div>`);
  }

  /* ----- 1. 100 хүсэл ----- */
  function v1(m) {
    const n = S.wishes.length;
    m.innerHTML = `<section class="welcome-panel"><div><p class="eyebrow">МИНИЙ ${AL.YEAR} · PROJECT 90 DAYS</p><h1>Миний 100 хүсэл</h1><p>Надад юу чухал вэ? Яагаад?<br>Өнөөдөр нэг хүслээсээ эхэлье.</p><span class="trail-tag">1 / 5 алхам · Гацуураа гэрэлтүүлье</span></div><img alt="Мандах нар руу хөтлөх алтлаг замтай усан будгийн зураг"></section><p class="lead">Мөр бүрт нэг хүсэл бичээрэй. Одоохондоо шүүх, бодит эсэхийг тунгаах хэрэггүй. Жагсаалтыг хуулж ирээд шууд буулгаж болно. Бичсэн бүхэн автоматаар хадгалагдана.</p>
      <div class="card"><div class="row sp"><span class="counter" id="cnt">${n} / 100</span><button class="btn ghost sm" data-act="prompts">Гацсан уу? Асуулт авах</button></div>
      <div class="bar" style="margin:8px 0 12px"><i id="bar" style="width:${Math.min(100, n)}%"></i></div>
      <textarea id="wishText" placeholder="1. Өөрт тохирсон хөдөлгөөнийг тогтмол хийх&#10;2. Гадаад хэлээ сайжруулах&#10;3. Гэр бүлтэйгээ аялах" spellcheck="false"></textarea>
      <div id="over" class="warnbox" style="display:none">Эхний 100 хүслийг л тооцлоо. Үлдсэнийг дараа нь нэмж болно.</div></div>
      <div id="promptBox"></div>
      <div class="row"><button class="btn" data-act="step" data-v="2">Өөрийгөө ойлгох руу</button><span class="muted">Хүссэн үедээ үргэлжлүүлээд бичээрэй.</span></div>
      ${sci('Хүслээ чөлөөтэй бичих нь дараагийн алхамд сонгох, төлөвлөх материал өгнө. Гэхдээ зөвхөн сайхан бодол нь үйлдлийн эрч хүчийг бууруулж болдог (Kappes ба Oettingen, 2011, Journal of Experimental Social Psychology). Тиймээс энэ аппад жагсаалт нь зорилго, саад, дэмжлэгийн алхамтай холбогддог.')}`;
    const ta = $('#wishText');
    ta.value = numbered(S.wishes.map(w => w.text), true);
    if (ro) return;
    ta.addEventListener('input', e => {
      const raw = ta.value.split('\n');
      const pos = ta.selectionStart;
      let before = ta.value.slice(0, pos).split('\n');
      let ci = before.length - 1, fromEnd = raw[ci].length - before[ci].length;
      const del = e.inputType === 'deleteContentBackward';
      const out = []; let newCi = -1;
      raw.forEach((l, i) => {
        const t = AL.stripLead(l);
        const isLast = i === raw.length - 1;
        const keep = t.trim() !== '' || (i === ci && !del) || (isLast && !(del && i === ci));
        if (!keep) { if (i === ci) newCi = out.length - 1; return; }
        if (i === ci) newCi = out.length;
        out.push(t);
      });
      if (newCi < 0) newCi = out.length - 1;
      const val = out.map((t, i) => (i + 1) + '. ' + t).join('\n');
      if (val !== ta.value) {
        ta.value = val;
        const ls = val.split('\n'); const idx = Math.max(0, Math.min(newCi, ls.length - 1));
        const start = ls.slice(0, idx).reduce((a, l) => a + l.length + 1, 0);
        const p = Math.max(start + ls[idx].length - fromEnd, start);
        ta.setSelectionRange(p, p);
      }
      const r = AL.syncWishes(S.wishes, ta.value, 100);
      S.wishes = r.wishes; AL.autoClassify(S.wishes);
      $('#cnt').textContent = S.wishes.length + ' / 100'; $('#bar').style.width = Math.min(100, S.wishes.length) + '%';
      $('#over').style.display = r.over ? 'block' : 'none';
      changed();
    });
    ta.addEventListener('focus', () => { if (!ta.value.trim()) ta.value = '1. '; });
    ta.addEventListener('blur', () => { ta.value = numbered(S.wishes.map(w => w.text), false); });
  }
  function numbered(list, withNext) {
    const body = list.map((t, i) => (i + 1) + '. ' + t).join('\n');
    return withNext && list.length ? body + '\n' + (list.length + 1) + '. ' : body;
  }
  function promptsHtml() {
    AL.autoClassify(S.wishes);
    const count = id => S.wishes.filter(w => (w.cats || []).includes(id)).length;
    const empty = AL.CATS.filter(c => count(c.id) === 0);
    const list = (empty.length ? empty : AL.CATS).slice(0, 5);
    return `<div class="card"><h3>Тусалж болох асуултууд</h3>${list.map(c => `<div class="prompt"><b>${esc(c.name)}:</b> ${esc(AL.PROMPTS[c.id])}</div>`).join('')}
      <p class="muted">${empty.length ? 'Та яаралгүй санаанд орсноо шууд бичээрэй. Одоохондоо бичих зүйл байхгүй бол түр орхиод дараа үргэлжлүүлэн бичсэн ч болно.' : 'Бүх бүлэгт хүсэл байна. Хүсвэл илүү нарийвчилж болно.'}</p></div>`;
  }

  /* ----- 2. Ойлгох ----- */
  function recompute() {
    AL.autoClassify(S.wishes);
    const r = AL.suggestMerges(S.wishes, S.merges);
    S.merges = r.merges; S.guarded = r.guarded;
    const ids = new Set(AL.items(S).map(i => i.id));
    S.picks = (S.picks || []).filter(id => ids.has(id));
  }
  /* «Амьдралын тэнцвэр» хүрд: хүн өөрөө 10 бүлгийг 1–10 оноогоор үнэлнэ */
  function wheelSvg() {
    const B = S.balance || {}, n = AL.CATS.length, C = 160, R = 122;
    const pt = (r, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return (C + r * Math.cos(a)).toFixed(1) + ' ' + (C + r * Math.sin(a)).toFixed(1); };
    const arc = (r, i) => `M${C} ${C}L${pt(r, i)}A${r} ${r} 0 0 1 ${pt(r, i + 1)}Z`;
    const sect = AL.CATS.map((c, i) => { const v = Number(B[c.id]) || 0; return `<path class="wbg" d="${arc(R, i)}"/>${v ? `<path fill="${c.color}" d="${arc(R * v / 10, i)}"/>` : ''}`; }).join('');
    const rings = [2, 4, 6, 8, 10].map(k => `<circle class="wring" cx="${C}" cy="${C}" r="${R * k / 10}"/>`).join('');
    const nums = AL.CATS.map((c, i) => { const [x, y] = pt(R + 20, i + 0.5).split(' '); return `<circle cx="${x}" cy="${y}" r="13" fill="${c.color}"/><text x="${x}" y="${y}">${i + 1}</text>`; }).join('');
    return `<svg id="wheel" viewBox="0 0 320 320" role="img" aria-label="Амьдралын тэнцвэр хүрд">${sect}${rings}${nums}</svg>`;
  }
  function wheelCard(groups) {
    const B = S.balance = S.balance || {};
    return `<div class="card balance"><h2 style="margin-top:0">«Амьдралын тэнцвэр» хүрд</h2>
      <p class="muted">Амьдралынхаа талбар бүрд одоо хэр сэтгэл хангалуун байгаагаа 1–10 оноогоор үнэлээрэй.</p>
      ${wheelSvg()}
      <div class="wlist">${groups.map((g, i) => { const v = Number(B[g.c.id]) || 0; return `<label class="wrow"><span class="wn" style="background:${g.c.color}">${i + 1}</span><span class="wname">${esc(g.c.name)}<small>${g.l.length} хүсэл</small></span><input type="range" min="0" max="10" step="1" value="${v}" data-path="balance.${g.c.id}" data-type="num" data-wheel="1" aria-label="${esc(g.c.name)} үнэлгээ"><b>${v || '·'}</b></label>`; }).join('')}</div></div>`;
  }
  function v2(m) {
    AL.autoClassify(S.wishes);
    if (!ro && S.wishes.length && !S.merges.length && !S._merged) { recompute(); S._merged = true; changed(); }
    const acc = S.merges.filter(x => x.status === 'accepted').length;
    const groups = AL.CATS.map(c => ({ c, l: S.wishes.filter(w => (w.cats || []).includes(c.id)) }));
    const unc = S.wishes.filter(w => !(w.cats || []).length);
    const wRow = (w, i) => `<div class="wr"><span class="n">${i + 1}</span><div>${esc(w.text)}<details class="cs"><summary>${chips(w.cats)} <small class="muted">засах</small></summary><div class="opts">${AL.CATS.map(c => `<label><input type="checkbox" data-act="togcat" data-w="${w.id}" data-c="${c.id}" ${(w.cats || []).includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('')}</div></details></div></div>`;
    m.innerHTML = `<h1>Өөрийгөө ойлгох</h1><p class="lead">Таны хүслүүдийг ${AL.CATS.length} бүлэгт ангилж, утга ойролцоо хүслүүдийг нэгтгэх санал бэлтгэлээ. Анх бичсэн хүсэл бүр тань хэвээр хадгалагдана. Аль хүслийг нэгтгэхээ та өөрөө шийдээрэй.</p>
      <div class="note">Энэ ангилал нь тогтсон түлхүүр үгс дээр суурилсан санал. Бүлгийг өөрөө хэдийд ч засаж болно. Нэг хүсэл хэд хэдэн бүлэгт орж болно.</div>
      <div class="row" style="margin:12px 0"><button class="btn ghost sm" data-act="recompute">Саналыг шинэчлэх</button><span class="muted">${S.wishes.length} хүсэл, ${acc} нэгтгэл зөвшөөрсөн</span></div>
      ${wheelCard(groups)}
      <h2>Нэгтгэвэл ингэж илэрхийлж болно</h2>
      ${S.merges.length ? S.merges.map(mg => `<div class="card merge ${mg.status === 'accepted' ? 'ok' : mg.status === 'rejected' ? 'no' : ''}">
        <label class="f"><span>Хүслийн чиглэл-${S.merges.indexOf(mg) + 1}</span><input type="text" data-path="merges.${S.merges.indexOf(mg)}.title" data-type="text" value="${esc(mg.title)}"></label>
        <ul style="margin:0 0 8px;padding-left:20px">${mg.wishIds.map(id => { const w = S.wishes.find(x => x.id === id); return w ? `<li>${esc(w.text)}</li>` : ''; }).join('')}</ul>
        <div class="row">${mg.status === 'accepted' ? `<span class="muted">Нэгтгэсэн</span><button class="btn ghost sm" data-act="mstat" data-m="${mg.id}" data-v="pending">Буцаах</button>` : mg.status === 'rejected' ? `<span class="muted">Тусад нь үлдээсэн</span><button class="btn ghost sm" data-act="mstat" data-m="${mg.id}" data-v="pending">Буцаах</button>` : `<button class="btn sm" data-act="mstat" data-m="${mg.id}" data-v="accepted">Нэгтгэх</button><button class="btn ghost sm" data-act="mstat" data-m="${mg.id}" data-v="rejected">Тусад нь үлдээх</button>`}</div></div>`).join('') : '<p class="muted">Нэгтгэх санал одоогоор алга.</p>'}
      ${S.guarded && S.guarded.length ? `<div class="card"><h3>Автоматаар нэгтгэхгүй хүслүүд</h3><p class="muted">Биеийн галбир болон өөртөө хандах хандлагатай холбоотой хүслүүд тус бүрдээ өөр утга агуулж болох тул нэгтгэх санал оруулаагүй. Жишээлбэл, «Жин хасах» болон «Өөрийгөө хайрлах» гэх мэт.</p><ul>${S.guarded.map(id => { const w = S.wishes.find(x => x.id === id); return w ? `<li>${esc(w.text)}</li>` : ''; }).join('')}</ul></div>` : ''}
      <h2 style="margin-top:22px">Миний хүсэл мөрөөдөл</h2>
      ${groups.filter(g => g.l.length).map(g => `<div class="card"><h3><i class="cdot" style="background:${g.c.color}"></i>${esc(g.c.name)} <small class="muted">${g.l.length}</small></h3>${g.l.map(w => wRow(w, S.wishes.indexOf(w))).join('')}</div>`).join('')}
      ${unc.length ? `<div class="card"><h3>Ангилаагүй <small class="muted">${unc.length}</small></h3>${unc.map(w => wRow(w, S.wishes.indexOf(w))).join('')}</div>` : ''}
      ${!S.wishes.length ? '<p class="muted">Эхлээд 1 дүгээр алхамд хүслээ бичнэ үү.</p>' : ''}
      <div class="row" style="margin-top:14px"><button class="btn" data-act="step" data-v="3">Мөрөөдлийн самбар руу</button></div>`;
  }

  /* ----- 3. Самбар ----- */
  const cfgOf = it => {
    S.boardCfg = S.boardCfg || {};
    if (!S.boardCfg[it.id]) S.boardCfg[it.id] = { title: it.text.length > 46 ? it.text.slice(0, 44) + '…' : it.text, words: it.text, own: null, change: '', room: null, art: { cat: it.cats[0] || 'soul', v: 0 }, upload: null };
    return S.boardCfg[it.id];
  };
  /* Зураг хувийн Storage-д (host), байрлал нь S.collage-д. IMG: зургийн id → энэ хөтөч дэх blob: хаяг.
     blob: хаяг нь нэг эх сурвалжийнх тул canvas-аас PNG/PDF гаргахад CORS саад болохгүй. */
  let IMG = host.images;
  function putImg(id, blob, url) { IMG[id] = url; host.addImage(id, blob); }
  function delImg(id) { const u = IMG[id]; delete IMG[id]; if (u) URL.revokeObjectURL(u); host.removeImage(id); }
  const collage = () => (S.collage || (S.collage = []));
  const shown = () => collage().filter(c => IMG[c.id]);
  const mains = () => (S.main || []).filter(id => IMG[id]).slice(0, 5);
  const itemOf = id => collage().find(c => c.id === id);
  /* Зургуудыг чөлөөтэй, бага зэрэг давхцуулж эвлүүлнэ. Самбарын харьцаа 9:16. */
  function arrange() {
    const list = shown(), n = list.length; if (!n) return;
    const cols = n === 1 ? 1 : n <= 8 ? 2 : n <= 18 ? 3 : n <= 36 ? 4 : 5;
    /* Багана бүрийг самбарын өндрөөр дүүргэнэ (зургийн илүү хэсгийг тайрч). */
    const cw = 1 / cols, hs = Array(cols).fill(0), place = [];
    list.forEach((c, i) => { if (!c.ar0) c.ar0 = c.ar || 1; const k = hs.indexOf(Math.min(...hs)), h = cw * c.ar0 * 9 / 16; place.push([c, k, hs[k], h, i]); hs[k] += h; });
    const tilt = [-3, 2.5, -1.5, 3.5, -2.5, 1.5];
    place.forEach(([c, k, top, h, i]) => {
      const th = h / hs[k];
      c.w = cw * 1.08; c.x = cw * (k + .5); c.y = (top + h / 2) / hs[k]; c.r = n === 1 ? 0 : tilt[i % 6];
      c.ar = n === 1 ? c.ar0 : (th * 1.06 * 16 / 9) / c.w;
    });
  }
  async function addImages(files) {
    let ok = 0;
    for (const f of files) {
      try {
        const b = await downscale(f, 900), u = URL.createObjectURL(b), im = await ART.loadImg(u), id = AL.uid('i');
        if (!im) throw new Error('image');
        putImg(id, b, u); collage().push({ id, x: .5, y: .5, w: .45, r: 0, ar: im.height / im.width }); ok++;
      } catch (e) { toast('Нэг зургийг уншиж чадсангүй'); }
    }
    if (!ok) return;
    if (!S.manual) arrange();
    else collage().slice(-ok).forEach((c, i) => { c.x = .3 + (i % 3) * .2; c.y = .25 + (i % 4) * .15; });
    changed(); render();
  }
  const cstyle = c => `left:${c.x * 100}%;top:${c.y * 100}%;width:${c.w * 100}%;transform:translate(-50%,-50%) rotate(${c.r}deg)`;
  const titleCard = `<div class="ctitle"><b>${AL.YEAR}</b><span>Миний мөрөөдөл</span></div>`;
  function collageCard() {
    const list = shown(), m = mains(), sel = list.some(c => c.id === ui.cur) ? ui.cur : null;
    const tool = (v, t) => `<button class="btn ghost sm" data-act="ctool" data-v="${v}">${t}</button>`;
    return `<div class="card"><h3>Миний мөрөөдлийн самбар</h3>
      <p class="muted">Хүссэн тоогоороо зураг нэмээрэй. Зураг дээр дарж сонгоод байрлалыг нь чирж өөрчлөх, томсгох, жижигсгэх, эргүүлэх эсвэл хасах боломжтой.</p>
      <div class="row"><label class="btn sm">Өөрийн зураг нэмэх<input type="file" accept="image/*" multiple hidden data-act="cadd"></label>
      <a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.pinterest.com/search/pins/?q=${encodeURIComponent('vision board ' + AL.YEAR)}">Pinterest нээх</a>
      ${list.length > 1 ? '<button class="btn ghost sm" data-act="carrange">Дахин эвлүүлэх</button>' : ''}</div>
      <p class="muted" style="font-size:.8rem">Pinterest дээрээс зургаа утсандаа хадгалаад «Өөрийн зураг нэмэх» товчоор оруулна.</p>
      <div id="cbar" class="row cbar" ${sel ? '' : 'hidden'}>${tool('big', 'Томсгох')}${tool('small', 'Жижигсгэх')}${tool('left', '↺')}${tool('right', '↻')}${tool('front', 'Урагш')}${tool('del', 'Хасах')}</div>
      <div id="cboard" class="cboard">${list.map(c => `<div class="ci${c.id === sel ? ' on' : ''}" data-cid="${c.id}" style="${cstyle(c)}"><img src="${IMG[c.id]}" alt="" draggable="false" style="aspect-ratio:${1 / (c.ar || 1)}">${m.includes(c.id) ? `<em>${m.indexOf(c.id) + 1}</em>` : ''}</div>`).join('')}
      ${list.length ? titleCard : '<p class="cempty">Зургаа нэмж, мөрөөдлийн самбараа хүссэнээрээ бүтээгээрэй.</p>'}</div>
      ${list.length ? '<div class="row" style="margin-top:10px"><button class="btn" data-act="png" data-k="boardPhone">Утасны дэлгэц болгож татах</button><button class="btn ghost" data-act="png" data-k="boardPng">PNG татах</button><button class="btn ghost" data-act="printboard">Хэвлэх (A4 PDF)</button></div>' : ''}</div>`;
  }
  async function renderCollage(w, h, eco) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    x.fillStyle = eco ? '#ffffff' : '#0B3D2E'; x.fillRect(0, 0, w, h);
    const bw = Math.min(w, h * 9 / 16), bh = bw * 16 / 9;
    x.translate((w - bw) / 2, (h - bh) / 2);
    x.save(); x.beginPath(); x.rect(0, 0, bw, bh); x.clip();
    x.fillStyle = eco ? '#ffffff' : '#FBF8EF'; x.fillRect(0, 0, bw, bh);
    for (const c of shown()) {
      const im = await ART.loadImg(IMG[c.id]); if (!im) continue;
      const iw = c.w * bw, ih = iw * (c.ar || 1), b = bw * .006;
      x.save(); x.translate(c.x * bw, c.y * bh); x.rotate(c.r * Math.PI / 180);
      x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = bw * .02; x.fillStyle = '#fff'; x.fillRect(-iw / 2, -ih / 2, iw, ih);
      x.shadowColor = 'transparent';
      const dw = iw - 2 * b, dh = ih - 2 * b, k = Math.max(dw / im.width, dh / im.height), sw = dw / k, sh = dh / k;
      x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, -dw / 2, -dh / 2, dw, dh);
      x.restore();
    }
    const tw = bw * .44, th = bw * .2;
    x.fillStyle = '#fbf8ef'; x.strokeStyle = '#d9ae4a'; x.lineWidth = bw * .004;
    x.fillRect((bw - tw) / 2, (bh - th) / 2, tw, th); x.strokeRect((bw - tw) / 2, (bh - th) / 2, tw, th);
    x.textAlign = 'center'; x.fillStyle = '#0B3D2E';
    x.font = `700 ${bw * .11}px "Golos Text", sans-serif`; x.fillText(AL.YEAR, bw / 2, bh / 2 + bw * .025);
    x.font = `400 ${bw * .034}px "Golos Text", sans-serif`; x.fillText('Миний мөрөөдөл', bw / 2, bh / 2 + bw * .072);
    x.restore();
    return cv;
  }
  /* Алсын харааны хуудас: самбараас сонгосон 5 зураг, 5 зорилготойгоо. */
  const visionData = () => {
    const V = S.vision, m = mains();
    return Object.assign({}, V, { slots: [0, 1, 2, 3, 4].map(i => ({ id: 'm' + i, label: (V.goals5 || [])[i] || '', img: m[i] ? IMG[m[i]] : null })) });
  };
  const forExport = () => Object.assign({}, S, { vision: visionData() });
  function selectCi(id) {
    ui.cur = id;
    root.querySelectorAll('#cboard .ci').forEach(e => e.classList.toggle('on', e.dataset.cid === id));
    const bar = $('#cbar'); if (bar) bar.hidden = !id;
  }
  let drag = null;
  on(root, 'pointerdown', e => {
    if (ro) return;
    const el = e.target.closest('#cboard .ci');
    if (!el) { if (e.target.id === 'cboard') selectCi(null); return; }
    const c = itemOf(el.dataset.cid); if (!c) return;
    /* Хуруугаар: эхлээд дарж сонгоно, дараа нь чирнэ. Ингэснээр хуудас гүйлгэхэд саад болохгүй. */
    if (e.pointerType === 'touch' && ui.cur !== c.id) return;
    selectCi(c.id);
    const r = $('#cboard').getBoundingClientRect();
    drag = { c, el, r, sx: e.clientX, sy: e.clientY, x: c.x, y: c.y };
    el.setPointerCapture(e.pointerId);
  });
  on(document, 'pointermove', e => {
    if (!drag) return;
    const { c, el, r } = drag;
    c.x = Math.min(1, Math.max(0, drag.x + (e.clientX - drag.sx) / r.width));
    c.y = Math.min(1, Math.max(0, drag.y + (e.clientY - drag.sy) / r.height));
    el.setAttribute('style', cstyle(c));
  });
  const endDrag = () => { if (!drag) return; const moved = drag.c.x !== drag.x || drag.c.y !== drag.y; drag = null; if (moved) { S.manual = true; changed(); } };
  on(document, 'pointerup', endDrag);
  on(document, 'pointercancel', endDrag);
  on(root, 'click', e => { const el = e.target.closest('#cboard .ci'); if (el && !ro) selectCi(el.dataset.cid); });
  on(document, 'paste', e => {
    if (ro || !$('#cboard')) return;
    const fs = [...((e.clipboardData || {}).files || [])].filter(f => f.type.startsWith('image/'));
    if (fs.length) { e.preventDefault(); addImages(fs); }
  });
  function v3(m) {
    const its = AL.items(S);
    const n = (S.picks || []).length;
    m.innerHTML = `<h1>Мөрөөдлийн самбар</h1><p class="lead">Жагсаалтаасаа өөрт хамгийн чухал 6–9 хүслийг сонгоорой. Сонголтыг хиймэл оюун бус, та өөрөө хийнэ. Дараа нь сонгосон хүсэл бүрийнхээ тухай гурван асуултад хариулаад, доорх хэсэгт мөрөөдлийн самбараа зургаар бүтээгээрэй.</p>
      <div class="card"><div class="row sp"><b>Сонгосон: <span id="pcnt">${n}</span> / 9</b><span class="muted">Хамгийн багадаа 6</span></div>
      <div style="max-height:46vh;overflow:auto;margin-top:8px">${its.map(it => `<label class="pick"><input type="checkbox" data-act="pick" data-id="${esc(it.id)}" ${(S.picks || []).includes(it.id) ? 'checked' : ''}><span>${esc(it.text)}<br>${chips(it.cats)}</span></label>`).join('') || '<p class="muted">Эхлээд хүслээ бичнэ үү.</p>'}</div></div>
      ${(S.picks || []).map(id => AL.itemById(S, id)).filter(Boolean).map(it => pickCard(it)).join('')}
      ${collageCard()}
      ${visionCard()}
      <div class="row"><button class="btn" data-act="step" data-v="4">Миний ${AL.YEAR} руу</button></div>
      ${sci('Тодорхой сонголт хийх нь чухал: өөрийн үнэт зүйл, сонирхолд нийцсэн зорилгыг дагавал урт хугацаанд тууштай байх магадлал өндөр байдаг (Sheldon ба Elliot, 1999, Journal of Personality and Social Psychology). Харин зөвхөн сайхан дүр зургийг төсөөлөх нь эрч хүчийг бууруулдаг тул дараагийн алхамд саад, дэмжлэгийг заавал бичнэ (Kappes ба Oettingen, 2011).')}`;
    drawVisionPreview();
  }

  /* ---------- Зургаар илэрхийлэх хуудас ---------- */
  let vTimer = null;
  function drawVisionPreview() {
    clearTimeout(vTimer);
    vTimer = setTimeout(async () => { const cv = $('#vpv'); if (cv) await ART.drawVision(cv, visionData(), 1000, 1414, {}); }, 250);
  }
  function visionCard() {
    const V = S.vision, m = mains(), list = shown();
    return `<div class="card" id="vision"><h2 style="margin-top:0">Хүслээ зургаар илэрхийлэх</h2>
      <p class="muted">Мөрөөдлийн самбараасаа таны хүслийг хамгийн сайн илэрхийлэх 5 зургийг дарж сонгоорой.</p>
      <p><b>Сонгосон: ${m.length} / 5</b></p>
      ${list.length ? `<div class="mpick">${list.map(c => `<button data-act="cmain" data-id="${c.id}" class="${m.includes(c.id) ? 'on' : ''}"><img src="${IMG[c.id]}" alt="">${m.includes(c.id) ? `<em>${m.indexOf(c.id) + 1}</em>` : ''}</button>`).join('')}</div>` : '<p class="note">Дээрх самбарт зураг нэмсний дараа энд сонгоно.</p>'}
      <h3>5 гол зорилго</h3><button class="btn ghost sm" data-act="visfill">Сонгосон хүслүүдээс авах</button>
      ${[0, 1, 2, 3, 4].map(i => `<label class="f"><span>Миний зорилго-${i + 1}</span><input type="text" data-path="vision.goals5.${i}" data-type="text" data-vdraw="1" maxlength="80" value="${esc(V.goals5[i] || '')}"></label>`).join('')}
      <label class="f"><span>${AL.YEAR} онд намайг чиглүүлэх үг</span><input type="text" data-path="vision.word" data-type="text" data-vdraw="1" maxlength="40" placeholder="Жишээ нь: Тогтвортой" value="${esc(V.word)}"></label>
      <label class="f"><span>${AL.YEAR} онд би ... хүн</span><textarea data-path="vision.who" data-type="text" data-vdraw="1" maxlength="200">${esc(V.who)}</textarea></label>
      <h3>Урьдчилсан харагдац</h3><canvas id="vpv" class="bpv"></canvas>
      <div class="row" style="margin-top:8px"><button class="btn" data-act="visprint">Хуудсыг хэвлэх (A4 PDF)</button><button class="btn ghost" data-act="vispng" data-k="visionPng">PNG татах</button><button class="btn ghost" data-act="vispng" data-k="visionPhone">Утасны дэлгэц</button></div></div>`;
  }
  function pickCard(it) {
    const c = cfgOf(it), ci = c.art || { cat: 'soul', v: 0 };
    const k = esc(it.id);
    return `<div class="card"><h3>${esc(it.text)}</h3><div class="grid2"><div>
      <label class="f"><span>Самбар дээрх богино гарчиг</span><input type="text" data-path="boardCfg.${k}.title" data-type="text" data-draw="1" value="${esc(c.title)}" maxlength="60"></label>
      <label class="f"><span>Миний өөрийн үгээр</span><textarea data-path="boardCfg.${k}.words" data-type="text" data-draw="1" maxlength="220">${esc(c.words)}</textarea></label></div>
      <div><p><b>Энэ миний өөрийн хүсэл мөн үү?</b><br><label><input type="radio" name="own_${k}" data-act="own" data-id="${k}" data-v="1" ${c.own === true ? 'checked' : ''}> Тийм</label> &nbsp; <label><input type="radio" name="own_${k}" data-act="own" data-id="${k}" data-v="0" ${c.own === false ? 'checked' : ''}> Эргэлзэж байна</label></p>
      ${c.own === false ? '<p class="note">Заримдаа хүсэл нь бусдын хүлээлтээс үүсдэг. Үүнийг сонгох эсэх нь таны шийдвэр.</p>' : ''}
      <label class="f"><span>Энэ биелбэл миний амьдралд юу өөрчлөгдөх вэ?</span><textarea data-path="boardCfg.${k}.change" data-type="text">${esc(c.change)}</textarea></label>
      <p><b>Одоо үүнд зай гаргахыг хүсэж байна уу?</b><br><label><input type="radio" name="room_${k}" data-act="room" data-id="${k}" data-v="1" ${c.room === true ? 'checked' : ''}> Тийм</label> &nbsp; <label><input type="radio" name="room_${k}" data-act="room" data-id="${k}" data-v="0" ${c.room === false ? 'checked' : ''}> Одоохондоо биш</label></p></div></div>
    </div>`;
  }

  function downscale(file, max) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); cv.toBlob(b => (b ? res(b) : rej(new Error('blob'))), 'image/jpeg', 0.82); }; im.onerror = rej; im.src = fr.result; };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }

  /* ----- 4. Миний 2027 ----- */
  const goalField = (i, k, label, ph, type) => `<label class="f"><span>${label}</span>${type === 'ta' ? `<textarea data-path="goals.${i}.${k}" data-type="text" placeholder="${esc(ph || '')}">${esc(S.goals[i][k] || '')}</textarea>` : `<input type="text" data-path="goals.${i}.${k}" data-type="text" placeholder="${esc(ph || '')}" value="${esc(S.goals[i][k] || '')}">`}</label>`;
  function warnHtml() {
    const L = AL.checkLoad(S);
    if (!S.goals.length) return '';
    return `<div id="load" class="${L.warnings.length ? 'warnbox' : 'okbox'}">Нийт: долоо хоногт ${AL.f1(L.hours)} цаг, сард ${AL.money(L.budget)}₮. ${L.warnings.length ? L.warnings.map(w => '<br>' + esc(w)).join('') : 'Цаг, төсвийн зөрчил алга.'}</div>`;
  }
  function v4(m) {
    const its = AL.items(S);
    const pickIds = new Set(S.picks || []);
    const ordered = its.filter(i => pickIds.has(i.id)).concat(its.filter(i => !pickIds.has(i.id)));
    const sel = new Set(S.goals.map(g => g.itemId));
    m.innerHTML = `<h1>Миний ${AL.YEAR}</h1><p class="lead">2–3 хүслээ сонгоод, одоогийн нөхцөл, хүрэхийг хүссэн үр дүн, зориулах боломжтой цаг, төсвөө бичээрэй. Таны хариултад үндэслэн эхний 90 хоногийн төлөвлөгөөг гаргаж санал болгоно. Та төлөвлөгөөгөө хянаж, өөртөө тохируулан засаад баталгаажуулаарай.</p>
      <div class="card"><div class="grid2"><label class="f"><span>Миний нэр (багцын нүүрэнд)</span><input type="text" data-path="name" data-type="text" value="${esc(S.name)}"></label>
      <div class="grid2"><label class="f"><span>Долоо хоногт нийт чөлөөт цаг</span><input type="number" min="0" step="0.5" data-path="avail.hours" data-type="num" data-warn="1" value="${S.avail.hours}"></label>
      <label class="f"><span>Сард нийт төсөв (төгрөг)</span><input type="number" min="0" step="10000" data-path="avail.budget" data-type="num" data-warn="1" value="${S.avail.budget}"></label></div></div></div>
      <div class="card"><h3>Хоёроос гурван хүсэл сонгох <span class="muted" style="font-weight:400">(${S.goals.length} сонгосон)</span></h3>
      <div style="max-height:34vh;overflow:auto">${ordered.map(it => `<label class="pick"><input type="checkbox" data-act="goalpick" data-id="${esc(it.id)}" ${sel.has(it.id) ? 'checked' : ''}><span>${esc(it.text)}${pickIds.has(it.id) ? ' <span class="chip" style="background:#1f5d4a">Самбарт сонгосон</span>' : ''}</span></label>`).join('') || '<p class="muted">Өөрт хамгийн чухал санагдсан, ойрын 90 хоногийн хугацаанд үйлдэл болгохыг хүсч буй хүслээсээ эхлээд сонгоорой.</p>'}</div></div>
      ${S.goals.map((g, i) => { const it = AL.itemById(S, g.itemId); if (!it) return ''; return `<div class="card"><h3>${i + 1}. ${esc(it.text)}</h3>
        ${goalField(i, 'why', 'Энэ хүсэл миний хувьд яагаад чухал вэ?', '', 'ta')}
        <div class="grid2">${goalField(i, 'current', 'Одоогийн байдал', 'Одоо яг юу байгаа вэ?', 'ta')}${goalField(i, 'result', 'Хүссэн бодит үр дүн', '90 хоногийн дараа юу өөр болсон байх вэ? Хэмжигдэхүйц бичнэ үү.', 'ta')}</div>
        <div class="grid2"><label class="f"><span>Долоо хоногт гаргах цаг</span><input type="number" min="0.5" step="0.5" data-path="goals.${i}.hours" data-type="num" data-warn="1" value="${g.hours}"></label>
        <label class="f"><span>Сард гаргах төсөв (төгрөг)</span><input type="number" min="0" step="10000" data-path="goals.${i}.budget" data-type="num" data-warn="1" value="${g.budget}"></label></div>
        ${goalField(i, 'duties', 'Тогтсон гэр бүл, ажлын үүрэг', 'Өөрчилж болохгүй цаг', 'ta')}
        ${goalField(i, 'cue', 'Хэзээ, хаана хийх вэ?', 'Жишээ: өглөө цайгаа уусны дараа')}
        ${goalField(i, 'obstacles', 'Юу саад болж байна?', '', 'ta')}${goalField(i, 'support', 'Надад ямар дэмжлэг хэрэгтэй вэ?', '', 'ta')}</div>`; }).join('')}
      ${warnHtml()}
      <div class="row"><button class="btn" data-act="gen" ${S.goals.length >= 1 ? '' : 'disabled'}>${hasPlan() ? 'Төлөвлөгөөг дахин үүсгэх' : 'Төлөвлөгөө үүсгэх'}</button><span class="muted">Дахин үүсгэвэл таны засвар шинэчлэгдэнэ.</span></div>
      ${hasPlan() ? planHtml() : ''}
      ${sci('Тодорхой «хэрэв, тэгвэл» төлөвлөгөө нь зорилгод хүрэх магадлалыг дунд зэрэг, том хэмжээгээр нэмэгдүүлдэг (Gollwitzer ба Sheeran, 2006, нийт 94 туршилт, d = 0,65). Хүссэн ирээдүй ба бодит саадыг зэрэгцүүлэх, «хэрэв, тэгвэл» төлөвлөгөөтэй хослуулах арга нь жижиг, дунд зэргийн нөлөөтэй (Wang, Wang ба Gai, 2021, g = 0,336, 21 судалгаа). Зуршил тогтоход дунджаар 66 хоног шаардагддаг, нэг өдөр алгассан нь үйл явцыг эвддэггүй (Lally нар, 2010, European Journal of Social Psychology). Нэмж хэлэхэд эдгээр нь дунджийн үр дүн, таны хувьд өөр байж болно.')}`;
  }
  function planHtml() {
    const L = AL.checkLoad(S);
    return `<h2 style="margin-top:24px">Төлөвлөгөөний ноорог</h2><p class="muted">Эхний 90 хоног (1–3 дугаар сар). Бүх талбарыг засаж болно.</p>
      ${S.goals.filter(g => g.plan).map((g) => { const gi = S.goals.indexOf(g), it = AL.itemById(S, g.itemId), p = g.plan; return `<div class="card"><h3>${esc(it.text)}</h3>
        <label class="f"><span>Хэрэв, тэгвэл төлөвлөгөө</span><textarea class="one" rows="1" data-path="goals.${gi}.plan.ifThen" data-type="text">${esc(p.ifThen)}</textarea></label>
        ${p.quarters.slice(0, 1).map((q, qi) => `<div class="qcard"><div class="quarter-h"><b>Эхний 90 хоног, ${esc(q.months)}</b><span class="muted">${AL.f1(q.hours)} цаг, ${AL.money(q.budget)}₮</span></div>
          <label class="f"><span>Сэдэв</span><input type="text" data-path="goals.${gi}.plan.quarters.${qi}.theme" data-type="text" value="${esc(q.theme)}"></label>
          <label class="f"><span>90 хоногийн үр дүн</span><textarea data-path="goals.${gi}.plan.quarters.${qi}.outcome" data-type="text">${esc(q.outcome)}</textarea></label>
          <label class="f"><span>Алхмууд (мөр бүрт нэг)</span><textarea data-path="goals.${gi}.plan.quarters.${qi}.actions" data-type="lines" style="min-height:100px">${esc(q.actions.join('\n'))}</textarea></label></div>`).join('')}
        <h3>Эхний сар</h3>${p.month1.map((w, wi) => `<div class="qcard"><label class="f"><span>Долоо хоног ${w.n}</span><textarea class="one" rows="1" data-path="goals.${gi}.plan.month1.${wi}.focus" data-type="text">${esc(w.focus)}</textarea></label>
          <textarea data-path="goals.${gi}.plan.month1.${wi}.steps" data-type="lines">${esc(w.steps.join('\n'))}</textarea></div>`).join('')}
        <label class="f"><span>Эхний долоо хоногийн өдөр бүрийн алхам</span><textarea data-path="goals.${gi}.plan.week1" data-type="lines" style="min-height:130px">${esc(p.week1.join('\n'))}</textarea></label>
        <label class="f"><span>5 минутын хувилбар (завгүй үед)</span><textarea class="one" rows="1" data-path="goals.${gi}.plan.busy" data-type="text">${esc(p.busy)}</textarea></label></div>`; }).join('')}
      ${warnHtml()}
      ${L.warnings.length ? '<label class="pick"><input type="checkbox" id="ack"><span>Анхааруулгыг уншсан. Ийм хэвээр батлах.</span></label>' : ''}
      <div class="row" style="margin-top:10px"><button class="btn" data-act="approve">Төлөвлөгөөг батлах</button>${S.approved ? '<span class="muted">Баталсан. Багц руу орж болно.</span>' : ''}</div>`;
  }

  /* ----- 5. Багц ----- */
  const boardOk = () => shown().length >= 1;
  function availKeys() {
    return EX.SECTIONS.filter(s => {
      if (s.key === 'board') return boardOk();
      if (/^q\d$|yearmap|first30|goals/.test(s.key)) return hasPlan();
      if (s.key === 'wishes' || s.key === 'cats') return S.wishes.length > 0;
      return true;
    }).map(s => s.key);
  }
  function v5(m) {
    const av = availKeys();
    if (!ui.sel) ui.sel = new Set(av);
    ui.sel = new Set([...ui.sel].filter(k => av.includes(k)));
    const fn = EX.fileNames(S);
    const row = (label, btns) => `<tr><td>${label}</td><td>${btns}</td></tr>`;
    const b = (act, k, t, dis) => `<button class="btn ghost sm" data-act="${act}" data-k="${k}" ${dis ? 'disabled' : ''}>${t}</button>`;
    m.innerHTML = `<h1>Миний ${AL.YEAR} оны багц</h1>
      ${S.approved ? '<div class="okbox">Төлөвлөгөө батлагдсан. Доорх файлуудыг татаж, хэвлэж болно.</div>' : '<div class="warnbox">Төлөвлөгөөний хэсгүүдийг идэвхжүүлэхийн тулд 4 дүгээр алхамд төлөвлөгөөгөө хянаж, баталгаажуулаарай.</div>'}
      <div class="card"><h3>Миний 2027 оны Мастер төлөвлөгөө</h3><div class="row"><button class="btn" data-act="pdfsel">Бүх багцыг PDF татах</button><button class="btn ghost" data-act="docxsel">Засварлах Word татах</button><button class="btn ghost" data-act="printsel">Хэвлэх</button><button class="btn ghost" data-act="step" data-v="4">Буцаж засах</button></div>
      <p class="muted" style="margin:8px 0 4px">Багцад орох хэсгүүд. Жишээ нь 100 хүслээ хувийн байлгаад зөвхөн самбараа хэвлэж болно.</p>
      <div class="row" style="margin-bottom:6px"><button class="btn ghost sm" data-act="selall">Бүгдийг сонгох</button><button class="btn ghost sm" data-act="selboard">Зөвхөн самбар ба зургийн хуудас</button><button class="btn ghost sm" data-act="selpriv">100 хүслийг оруулахгүй</button><label class="row" style="gap:6px"><input type="checkbox" id="eco" ${ui.eco ? 'checked' : ''}> Бэхний хэмнэлттэй цагаан хувилбар</label></div>
      <div class="sel">${EX.SECTIONS.map(s => `<label><input type="checkbox" data-act="sec" data-k="${s.key}" ${ui.sel.has(s.key) ? 'checked' : ''} ${av.includes(s.key) ? '' : 'disabled'}> ${esc(s.title)}${s.private ? ' (хувийн)' : ''}</label>`).join('')}</div></div>
      <div class="card"><h3>Миний төлөвлөгөөнүүд</h3><table class="ftable">
        ${row('Миний 100 хүсэл', b('pdf', 'wishes', 'PDF', !S.wishes.length) + b('docx', 'wishes', 'Word', !S.wishes.length))}
        ${row('Миний хүсэл мөрөөдөл', b('pdf', 'cats', 'PDF', !S.wishes.length) + b('docx', 'cats', 'Word', !S.wishes.length))}
        ${row('Мөрөөдлийн самбар', b('png', 'boardPng', 'PNG', !boardOk()) + b('png', 'boardPhone', 'Утасны дэлгэц', !boardOk()) + b('png', 'boardSocial', 'Нийгмийн сүлжээ', !boardOk()) + b('pdf', 'board', 'A4 PDF', !boardOk()))}
        ${row('90 хоногийн зураглал (1 хуудас)', b('pdf', 'yearmap', 'PDF', !hasPlan()))}
        ${row('Эхний 90 хоногийн төлөвлөгөө', b('pdf', 'q1', 'PDF', !hasPlan()))}
        ${row('Эхний 30 хоногийн алхмууд', b('pdf', 'first30', 'PDF', !hasPlan()))}</table></div>
      <div class="card"><div class="row sp"><h3 style="margin:0">Хуудсуудын урьдчилсан харагдац</h3><label class="row" style="gap:6px">Хэмжээ <select id="zoom"><option value="0">Багтаах</option><option value="1">100%</option><option value="0.7">70%</option><option value="0.5">50%</option></select></label></div>
      <div class="pvwrap"><div id="pv" class="paper"></div></div></div>
      ${EX.closing().replace('class="closing"', 'class="note"')}`;
    $('#zoom').value = String(ui.pvZoom);
    refreshPreview();
  }
  const boardImgCache = {};
  async function boardImage(w, h, eco) {
    const key = JSON.stringify([shown(), w, h, eco]);
    if (boardImgCache.k === key) return boardImgCache.v;
    const v = (await renderCollage(w, h, eco)).toDataURL('image/png');
    boardImgCache.k = key; boardImgCache.v = v; return v;
  }
  async function html(keys, eco) {
    const boardImg = keys.includes('board') && boardOk() ? await boardImage(1240, 1754, eco) : null;
    return EX.render(forExport(), keys, { boardImg, date: new Date() });
  }
  async function refreshPreview() {
    const pv = $('#pv'); if (!pv) return;
    const keys = EX.SECTIONS.map(s => s.key).filter(k => ui.sel.has(k));
    pv.className = 'paper' + (ui.eco ? ' eco' : '');
    fitPreview();
    pv.innerHTML = keys.length ? await html(keys, ui.eco) : '<p style="padding:20px">Хэсэг сонгоогүй байна.</p>';
  }

  /* ---------- Татах ---------- */
  function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  async function printKeys(keys, filename) {
    if (!keys.length) return toast('Хэсэг сонгоогүй байна');
    const out = printBox.firstElementChild;
    out.className = 'paper' + (ui.eco ? ' eco' : '');
    out.innerHTML = await html(keys, ui.eco);
    await Promise.all([...out.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    const old = document.title;
    document.title = filename.replace(/\.pdf$/i, '');
    const done = () => { document.title = old; out.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    toast('Хэвлэх цонхонд «PDF болгон хадгалах» гэснийг сонгоно уу');
    setTimeout(() => window.print(), 250);
  }
  async function loadDocx() {
    if (window.docx) return window.docx;
    await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/vendor/docx-8.5.0.js'; s.onload = res; s.onerror = () => rej(new Error('docx')); document.head.appendChild(s); });
    return window.docx;
  }
  async function dlDocx(keys, name) {
    try {
      toast('Word файл бэлтгэж байна');
      const D = await loadDocx();
      let boardPng = null;
      if (keys.includes('board') && boardOk()) { const u = await boardImage(1240, 1754, false); boardPng = Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0)); }
      let visionPng = null;
      if (keys.includes('vision')) { const cv = document.createElement('canvas'); await ART.drawVision(cv, visionData(), 1240, 1754, {}); visionPng = Uint8Array.from(atob(cv.toDataURL('image/png').split(',')[1]), c => c.charCodeAt(0)); }
      const doc = EX.buildDocx(D, forExport(), keys, { date: new Date(), boardPng, visionPng });
      saveBlob(await D.Packer.toBlob(doc), name);
    } catch (e) { toast('Word файл үүсгэж чадсангүй. Интернэтээ шалгана уу.'); }
  }
  async function dlVisionPng(kind) {
    const f = EX.fileNames(S), size = kind === 'visionPhone' ? [1080, 1920] : [2480, 3508];
    const cv = document.createElement('canvas');
    await ART.drawVision(cv, visionData(), size[0], size[1], { eco: ui.eco });
    cv.toBlob(b => saveBlob(b, f[kind]), 'image/png');
  }
  async function dlPng(kind) {
    if (!boardOk()) return toast('Эхлээд самбарт зураг нэмнэ үү');
    const f = EX.fileNames(S);
    const size = { boardPng: [1440, 2560], boardPhone: [1080, 1920], boardSocial: [1920, 1080] }[kind];
    const cv = await renderCollage(size[0], size[1], ui.eco);
    cv.toBlob(b => saveBlob(b, f[kind]), 'image/png');
  }

  /* ---------- Үйлдлүүд ---------- */
  function selectedKeys() { return EX.SECTIONS.map(s => s.key).filter(k => ui.sel.has(k)); }

  const ACT = {
    async cadd(el) { await addImages([...el.files]); },
    carrange() { S.manual = false; arrange(); changed(); render(); },
    cmain(el) {
      const id = el.dataset.id, m = mains();
      if (m.includes(id)) S.main = m.filter(x => x !== id);
      else if (m.length >= 5) return toast('5 зураг сонгогдсон байна. Нэгийг болиод дахин сонгоно уу.');
      else S.main = m.concat(id);
      changed(); render();
    },
    ctool(el) {
      const c = itemOf(ui.cur), v = el.dataset.v; if (!c) return;
      if (v === 'del') { if (!confirm('Энэ зургийг самбараас хасах уу?')) return; S.collage = collage().filter(x => x !== c); S.main = (S.main || []).filter(x => x !== c.id); delImg(c.id); ui.cur = null; if (!S.manual) arrange(); changed(); return render(); }
      if (v === 'front') { S.collage = collage().filter(x => x !== c).concat(c); S.manual = true; changed(); return render(); }
      if (v === 'big') c.w = Math.min(1.2, c.w * 1.12);
      if (v === 'small') c.w = Math.max(.1, c.w / 1.12);
      if (v === 'left') c.r -= 4;
      if (v === 'right') c.r += 4;
      S.manual = true; const e = $('#cboard .ci.on'); if (e) e.setAttribute('style', cstyle(c)); changed();
    },
    menu() { $('#menu').classList.toggle('open'); },
    step(el) { step = +el.dataset.v; ui.sel = null; render(); },
    logout() { host.logout(); },
    prompts() { $('#promptBox').innerHTML = promptsHtml(); },
    recompute() { recompute(); changed(); render(); },
    mstat(el) { const mg = S.merges.find(x => x.id === el.dataset.m); mg.status = el.dataset.v; changed(); render(); },
    pick(el) {
      const id = el.dataset.id, a = S.picks || (S.picks = []);
      if (el.checked) { if (a.length >= 9) { el.checked = false; return toast('Ихдээ 9 хүсэл сонгоно'); } a.push(id); } else S.picks = a.filter(x => x !== id);
      changed(); render();
    },
    own(el) { cfgOf(AL.itemById(S, el.dataset.id)).own = el.dataset.v === '1'; changed(); render(); },
    room(el) { cfgOf(AL.itemById(S, el.dataset.id)).room = el.dataset.v === '1'; changed(); },
    visfill() { const t = (S.picks || []).map(id => AL.itemById(S, id)).filter(Boolean).slice(0, 5).map(it => ((S.boardCfg || {})[it.id] || {}).title || it.text); if (!t.length) return toast('Эхлээд самбарт хүсэл сонгоно уу'); S.vision.goals5 = [0, 1, 2, 3, 4].map(i => t[i] || ''); changed(); render(); },
    visprint() { printKeys(['vision'], EX.fileNames(S, new Date()).visionPdf); },
    vispng(el) { dlVisionPng(el.dataset.k); },
    printboard() { printKeys(['board'], EX.fileNames(S, new Date()).boardPdf); },
    goalpick(el) {
      const id = el.dataset.id;
      if (el.checked) { if (S.goals.length >= 3) { el.checked = false; return toast('Ихдээ 3 зорилго сонгоно'); } S.goals.push(AL.blankGoal(id)); } else S.goals = S.goals.filter(g => g.itemId !== id);
      S.approved = false; changed(); render();
    },
    async gen() {
      if (S.goals.length < 2 && !confirm('Та 1 зорилго сонгосон байна. Ингээд үргэлжлүүлэх үү?')) return;
      for (const g of S.goals) {
        const it = AL.itemById(S, g.itemId);
        g.plan = AL.makePlan(g, it, S.year);
      }
      S.approved = false; changed(); render();
      toast('Төлөвлөгөөний ноорог бэлэн боллоо. Засаад батлана уу.');
    },
    approve() {
      const L = AL.checkLoad(S), ack = $('#ack');
      if (L.warnings.length && !(ack && ack.checked)) return toast('Анхааруулгыг уншаад тэмдэглэнэ үү');
      S.approved = true; changed(); step = 5; ui.sel = null; render();
    },
    togcat(el) {
      const w = S.wishes.find(x => x.id === el.dataset.w), c = el.dataset.c;
      w.cats = w.cats || []; w.cats = el.checked ? [...new Set([...w.cats, c])] : w.cats.filter(x => x !== c); w.catsEdited = true; changed();
      const sum = el.closest('details').querySelector('summary'); sum.innerHTML = chips(w.cats) + ' <small class="muted">засах</small>';
    },
    sec(el) { el.checked ? ui.sel.add(el.dataset.k) : ui.sel.delete(el.dataset.k); refreshPreview(); },
    selall() { ui.sel = new Set(availKeys()); render(); },
    selboard() { ui.sel = new Set(['board', 'vision'].filter(k => availKeys().includes(k))); render(); },
    selpriv() { ui.sel = new Set(availKeys().filter(k => k !== 'wishes')); render(); },
    pdfsel() { printKeys(selectedKeys(), EX.fileNames(S, new Date()).workbookPdf); },
    printsel() { printKeys(selectedKeys(), 'Minii_' + S.year); },
    docxsel() { dlDocx(selectedKeys(), EX.fileNames(S, new Date()).workbookDocx); },
    pdf(el) {
      const k = el.dataset.k, f = EX.fileNames(S, new Date());
      const name = { wishes: f.wishesPdf, cats: f.catsPdf, board: f.boardPdf, yearmap: f.yearPdf, first30: f.first30Pdf, q1: f.q[0], q2: f.q[1], q3: f.q[2], q4: f.q[3] }[k];
      printKeys([k], name);
    },
    docx(el) { const k = el.dataset.k, f = EX.fileNames(S); dlDocx([k], k === 'wishes' ? f.wishesDocx : f.catsDocx); },
    png(el) { dlPng(el.dataset.k); },
    'export-json'() { host.exportJson(S).then(b => saveBlob(b, 'Vision_Board_2027_' + EX.isoDate() + '.json'), () => toast('Файл бэлтгэж чадсангүй')); },
    'import-json'(el) { const f = el.files[0]; el.value = ''; if (f) host.importFile(f); },
    async wipe() {
      if (!confirm('Таны бүх хүсэл, самбар, зураг, төлөвлөгөө бүрмөсөн устах бөгөөд сэргээх боломжгүй. Үргэлжлүүлэх үү?')) return;
      toast(await host.wipe() ? 'Мэдээлэл устгагдлаа' : 'Устгаж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.');
    }
  };
  on(root, 'click', e => {
    const m = $('#menu'); if (m && !e.target.closest('#menu')) m.classList.remove('open');
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return; // эдгээр change дээр ажиллана
    if (ro && !RO_OK.has(el.dataset.act)) return toast(RO_MSG);
    const f = ACT[el.dataset.act]; if (f) { f(el); }
  });
  on(root, 'change', e => {
    const el = e.target;
    if (el.id === 'eco') { ui.eco = el.checked; refreshPreview(); return; }
    if (el.id === 'zoom') { ui.pvZoom = +el.value; refreshPreview(); return; }
    if (el.dataset && el.dataset.act && (el.tagName === 'INPUT' || el.tagName === 'SELECT')) { if (ro && !RO_OK.has(el.dataset.act)) return; const f = ACT[el.dataset.act]; if (f) f(el); }
  });
  on(root, 'input', e => {
    if (ro) return;
    const el = e.target; const p = el.dataset && el.dataset.path; if (!p) return;
    let v = el.value;
    if (el.dataset.type === 'num') v = Number(v) || 0;
    if (el.dataset.type === 'lines') v = v.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    setPath(S, p, v);
    if (el.dataset.warn) { const L = $('#load'); if (L) { const wb = document.createElement('div'); wb.innerHTML = warnHtml(); L.replaceWith(wb.firstElementChild); } S.approved = false; }
    if (el.dataset.vdraw) drawVisionPreview();
    if (el.dataset.wheel) { $('#wheel').outerHTML = wheelSvg(); el.nextElementSibling.textContent = v || '·'; }
    changed();
  });

  /* Самбар, хуудасны зураг дээрх монгол үсгийн фонтыг урьдчилж ачаална. */
  Promise.all(['400', '700'].map(w => document.fonts.load(w + ' 20px "Golos Text"', 'Өү'))).catch(() => {});
  render();
  return {
    setState(next, images) { S = next; if (images) IMG = images; ui.cur = null; render(); },
    setReadOnly(v) { if (ro === v) return; ro = v; if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur(); render(); },
    setStatus,
    toast,
    destroy() { off.abort(); clearTimeout(vTimer); printBox.remove(); root.innerHTML = ''; }
  };
}

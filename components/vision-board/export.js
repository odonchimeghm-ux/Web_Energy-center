/* Алхам: хэвлэх хуудас (A4), файлын нэр, Word бэлтгэл */
import AL from './core.js';
import cover from './assets/cover.webp';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLOSING = 'Амьдралын нөхцөл, хэрэгцээ тань өөрчлөгдөхөд төлөвлөгөөгөө ч мөн тохируулан шинэчилж болно. Өөрийн хэмнэлээр урагшлаарай.';
  const LEAF = '<svg class="leaf" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15z" fill="#A8842C"/><path d="M5 19L14 10" stroke="#fff" stroke-width="1.4" fill="none"/></svg>';
  const closing = () => `<p class="closing">${LEAF} ${esc(CLOSING)}</p>`;
  const lines = n => `<div class="lines" style="--n:${n}"></div>`;
  const pad2 = n => String(n).padStart(2, '0');
  const isoDate = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const dotDate = (d) => isoDate(d).replace(/-/g, '.');

  const SECTIONS = [
    { key: 'cover', title: 'Нүүр хуудас' },
    { key: 'wishes', title: 'Миний 100 хүсэл', private: true },
    { key: 'cats', title: 'Миний хүсэл мөрөөдөл' },
    { key: 'important', title: 'Миний мастер төлөвлөгөө ' + AL.YEAR },
    { key: 'board', title: 'Мөрөөдлийн самбар' },
    { key: 'vision', title: 'Хүслээ зургаар илэрхийлэх' },
    { key: 'goals', title: 'Гол зорилгууд' },
    { key: 'yearmap', title: '90 хоногийн зураглал' },
    { key: 'q1', title: 'Эхний 90 хоногийн төлөвлөгөө' },
    { key: 'first30', title: 'Эхний 30 хоног' },
    { key: 'review', title: 'Эргэн дүгнэх нь' }
  ];

  function fileNames(S, d) {
    const date = isoDate(d), y = S.year || AL.YEAR;
    return {
      workbookPdf: `Minii_${y}_Workbook_${date}.pdf`, workbookDocx: `Minii_${y}_Workbook_${date}.docx`,
      wishesPdf: 'Minii_100_husel.pdf', wishesDocx: 'Minii_100_husel.docx',
      catsPdf: 'Minii_Angilsan_huseluud.pdf', catsDocx: 'Minii_Angilsan_huseluud.docx',
      boardPng: `Minii_${y}_Muruudliin_sambar.png`, boardPhone: `Minii_${y}_Muruudliin_sambar_utas.png`, boardSocial: `Minii_${y}_Muruudliin_sambar_social.png`, boardPdf: `Minii_${y}_Muruudliin_sambar.pdf`,
      visionPng: `Minii_${y}_Zurgan_hudas.png`, visionPhone: `Minii_${y}_Zurgan_hudas_utas.png`, visionPdf: `Minii_${y}_Zurgan_hudas.pdf`,
      yearPdf: `Minii_${y}_90_honogiin_zuraglal.pdf`,
      q: ['I', 'II', 'III', 'IV'].map(r => `Minii_${y}_${r}_uliral.pdf`),
      first30Pdf: `Minii_${y}_Eheniih_30_honog.pdf`
    };
  }

  const fmtAct = a => esc(a).replace(/^([^:]{1,16} сар):/, '<b>$1:</b>').replace(' Яаж: ', '<br><span class="k">Яаж:</span> ').replace(' Шалгуур: ', '<br><span class="k">Шалгуур:</span> ');
  const catNames = ids => (ids || []).map(id => (AL.CAT_BY_ID[id] || {}).name).filter(Boolean).join(', ');
  const goalItem = (S, g) => AL.itemById(S, g.itemId) || { text: '(устсан хүсэл)', cats: [] };

  function sheets(S, opts) {
    opts = opts || {};
    const y = S.year || AL.YEAR, out = {};
    const name = S.name ? esc(S.name) : '';
    const d = dotDate(opts.date);
    const head = (t, sub) => `<header class="sh"><h2>${esc(t)}</h2>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</header>`;

    out.cover = `<section class="sheet cover" data-key="cover"><div class="cv"><div class="brand">ЭНЕРЖИ СЭТГЭЛ ЗҮЙН ТӨВ</div><h1>Өөрчлөлт ${y}</h1><h2>Хүслээс бодит алхам руу</h2><img class="cover-art" src="${cover.src}" alt="Утга учиртай жижиг алхам">
      <p class="who">${name ? 'Нэр: <b>' + name + '</b>' : 'Нэр: ____________________'}</p><p class="when">Огноо: ${d}</p></div></section>`;

    out.wishes = `<section class="sheet" data-key="wishes">${head('Миний 100 хүсэл', S.wishes.length + ' / 100')}<div class="wl">${S.wishes.map((w, i) => `<div class="wi"><b>${i + 1}.</b><span>${esc(w.text)}</span></div>`).join('') || '<p class="muted">Хүсэл нэмэгдээгүй байна.</p>'}</div></section>`;

    const grouped = AL.CATS.map(c => ({ c, list: S.wishes.filter(w => (w.cats || []).includes(c.id)) })).filter(x => x.list.length);
    const unc = S.wishes.filter(w => !(w.cats || []).length);
    const acc = (S.merges || []).filter(m => m.status === 'accepted');
    out.cats = `<section class="sheet" data-key="cats">${head('Миний хүсэл мөрөөдөл', 'Нэг хүсэл хэд хэдэн бүлэгт орж болно. Анхны хүслүүд өөрчлөгдөөгүй.')}
      ${acc.length ? `<div class="grp"><h3>Нэгтгэсэн хүслүүд</h3>${acc.map(m => `<div class="mg"><b>${esc(m.title)}</b><ul>${m.wishIds.map(id => { const w = S.wishes.find(x => x.id === id); return w ? `<li>${esc(w.text)}</li>` : ''; }).join('')}</ul></div>`).join('')}</div>` : ''}
      ${grouped.map(({ c, list }) => `<div class="grp"><h3 style="border-color:${c.color}">${esc(c.name)} <span class="cnt">${list.length}</span></h3><ul class="two">${list.map(w => `<li>${esc(w.text)}</li>`).join('')}</ul></div>`).join('')}
      ${unc.length ? `<div class="grp"><h3>Ангилаагүй</h3><ul class="two">${unc.map(w => `<li>${esc(w.text)}</li>`).join('')}</ul></div>` : ''}</section>`;

    const picks = (S.picks || []).map(id => AL.itemById(S, id)).filter(Boolean);
    out.important = `<section class="sheet" data-key="important">${head('Миний мастер төлөвлөгөө ' + y)}
      ${picks.map((it, i) => { const c = (S.boardCfg || {})[it.id] || {}; return `<div class="card"><h3>${i + 1}. ${esc(c.title || it.text)}</h3>
        <p><span class="k">Энэ миний өөрийн хүсэл мөн үү?</span> ${c.own === true ? 'Тийм' : c.own === false ? 'Эргэлзэж байна' : '...'}</p>
        <p><span class="k">Биелбэл миний амьдралд юу өөрчлөгдөх вэ?</span> ${esc(c.change || '...')}</p>
        <p><span class="k">Одоо үүнд зай гаргахыг хүсэж байна уу?</span> ${c.room === true ? 'Тийм' : c.room === false ? 'Одоохондоо биш' : '...'}</p></div>`; }).join('')}</section>`;

    out.board = `<section class="sheet boardpg" data-key="board">${opts.boardImg ? `<img class="bimg" src="${opts.boardImg}" alt="Мөрөөдлийн самбар">` : '<p class="muted">Самбар бэлэн болоогүй байна (3 дугаар алхамд зураг нэмнэ үү).</p>'}</section>`;


    const V = S.vision || AL.blankVision();
    const g5 = (V.goals5 || []);
    out.vision = `<section class="sheet vis" data-key="vision">${head(y + ' оны алсын хараа ба 5 гол зорилго', (V.slots || []).some(s => s.img) ? '' : 'Зураг наа, зур, наалт болон үг нэм')}
      <div class="vg">${(V.slots || []).map((s, i) => `<div class="vs s${i + 1}${s.img ? ' has' : ''}">${s.img ? `<img src="${s.img}" alt="">` : '<i class="plus"></i>'}${s.label ? `<b class="vl">${esc(s.label)}</b>` : ''}</div>`).join('')}</div>
      <div class="vrow"><span class="k">${y} онд намайг чиглүүлэх үг</span><div class="vline">${esc(V.word || '')}</div></div>
      <div class="vrow"><span class="k">${y} онд би ... хүн</span><div class="vline two">${esc(V.who || '')}</div></div>
      <div class="vrow"><span class="k">Миний 5 гол зорилго</span><ol class="vgoals">${[0, 1, 2, 3, 4].map(i => `<li>${esc(g5[i] || '')}</li>`).join('')}</ol></div></section>`;

    const gs = S.goals || [];
    out.goals = `<section class="sheet" data-key="goals">${head(y + ' оны гол зорилгууд', gs.length + ' зорилго')}
      ${gs.map((g, i) => { const it = goalItem(S, g); return `<div class="card"><h3>${i + 1}. ${esc(it.text)}</h3>
        <p><span class="k">Яагаад чухал вэ?</span> ${esc(g.why || '')}</p><p><span class="k">Одоогийн байдал:</span> ${esc(g.current || '')}</p>
        <p><span class="k">Хүссэн бодит үр дүн:</span> ${esc(g.result || '')}</p><p><span class="k">Долоо хоногийн цаг:</span> ${AL.f1(g.hours)} цаг &nbsp; <span class="k">Сарын төсөв:</span> ${AL.money(g.budget)}₮</p>
        <p><span class="k">Тогтсон үүрэг:</span> ${esc(g.duties || '')}</p><p><span class="k">Саад:</span> ${esc(g.obstacles || '')}</p><p><span class="k">Дэмжлэг:</span> ${esc(g.support || '')}</p>
        ${g.plan ? `<p class="if">${esc(g.plan.ifThen)}</p>` : ''}</div>`; }).join('') || '<p class="muted">Зорилго сонгогдоогүй байна.</p>'}</section>`;

    const planned = gs.filter(g => g.plan);
    out.yearmap = `<section class="sheet" data-key="yearmap">${head(y + ' оны эхний 90 хоногийн зураглал')}
      ${planned.length ? `<table class="ym"><thead><tr><th>Зорилго</th><th>Сэдэв</th><th>90 хоногийн үр дүн</th><th>Цаг</th></tr></thead><tbody>
      ${planned.map(g => { const q = g.plan.quarters[0]; return `<tr><td><b>${esc(goalItem(S, g).text)}</b><br><small>${esc(g.plan.year.focus)}</small></td><td>${esc(q.theme)}</td><td>${esc(q.outcome)}</td><td>${AL.f1(q.hours)} цаг/долоо хоног</td></tr>`; }).join('')}</tbody></table>
      <p class="tot">Нийт: долоо хоногт ${AL.f1(AL.checkLoad(S).hours)} цаг, сард ${AL.money(AL.checkLoad(S).budget)}₮</p>` : '<p class="muted">Төлөвлөгөө үүсээгүй байна.</p>'}
      <h3>Миний тэмдэглэл</h3>${lines(4)}</section>`;

    out.q1 = `<section class="sheet" data-key="q1">${head(y + ' оны эхний 90 хоног', '1–3 дугаар сар')}
      ${planned.map(g => { const p = g.plan.quarters[0]; return `<div class="card"><h3>${esc(goalItem(S, g).text)} <span class="th">${esc(p.theme)}</span></h3><p><span class="k">90 хоногийн үр дүн:</span> ${esc(p.outcome)}</p>
        <ul class="chk">${p.actions.map(a => `<li>${fmtAct(a)}</li>`).join('')}</ul><p><small>${AL.f1(p.hours)} цаг/долоо хоног, сард ${AL.money(p.budget)}₮</small></p></div>`; }).join('') || '<p class="muted">Төлөвлөгөө үүсээгүй байна.</p>'}
      <h3>Миний тэмдэглэл</h3>${lines(5)}</section>`;

    out.first30 = `<section class="sheet" data-key="first30">${head('Эхний 30 хоногийн алхмууд')}
      ${planned.map(g => `<div class="card"><h3>${esc(goalItem(S, g).text)}</h3><p class="if">${esc(g.plan.ifThen)}</p>
        ${g.plan.month1.map(w => `<p><b>Долоо хоног ${w.n}: ${esc(w.focus)}</b></p><ul class="chk">${w.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`).join('')}
        <p class="busy"><b>5 минутын хувилбар.</b> ${esc(g.plan.busy)}</p>
        <p><b>Эхний долоо хоногийн өдөр бүр:</b></p><ol class="days">${g.plan.week1.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`).join('') || '<p class="muted">Төлөвлөгөө үүсээгүй байна.</p>'}
      <div class="tail"><h3>30 хоногийн хяналт</h3><div class="grid30">${Array.from({ length: 30 }, (_, i) => `<span><i></i>${i + 1}</span>`).join('')}</div>
      ${closing()}</div></section>`;

    out.review = `<section class="sheet" data-key="review">${head('Эргэн дүгнэх нь')}
      ${['Энэ сард юуг сайн хийсэн бэ?', 'Юу бэрхшээлтэй байсан бэ?', 'Юуг сайжруулах хэрэгтэй вэ?', 'Надад ямар дэмжлэг хэрэгтэй вэ?', 'Юунд талархаж байна вэ?'].map(q => `<h3>${q}</h3>${lines(3)}`).join('')}
      <p>Энэ сар миний хувьд: 1 &nbsp; 2 &nbsp; 3 &nbsp; 4 &nbsp; 5</p>${closing()}</section>`;
    return out;
  }

  /** Хэрэглэгчийн сонгосон хэсгүүдийг дараалалд нь нийлүүлнэ. Төлөвлөгөөгүй бол хоосон улирлыг алгасна. */
  function render(S, keys, opts) {
    const all = sheets(S, opts);
    return keys.map(k => all[k]).filter(Boolean).join('\n');
  }

  /* ---------- Word ---------- */
  function buildDocx(D, S, keys, opts) {
    keys = keys || SECTIONS.map(s => s.key).filter(k => k !== 'board' && k !== 'cover');
    const { Document, Paragraph, TextRun, HeadingLevel, PageBreak, Table, TableRow, TableCell, WidthType, ImageRun, AlignmentType } = D;
    const F = 'Arial';
    const y = S.year || AL.YEAR;
    const P = (t, o) => new Paragraph(Object.assign({ children: [new TextRun({ text: t, font: F, size: 23 })], spacing: { after: 80 } }, o || {}));
    const B = (t) => new Paragraph({ children: [new TextRun({ text: t, font: F, size: 23, bold: true })], spacing: { after: 80 } });
    const Hd = (t, lvl) => new Paragraph({ heading: lvl || HeadingLevel.HEADING_1, children: [new TextRun({ text: t, font: F, bold: true, color: '0B3D2E' })], spacing: { before: 200, after: 120 } });
    const Bl = t => new Paragraph({ children: [new TextRun({ text: t, font: F, size: 23 })], bullet: { level: 0 }, spacing: { after: 40 } });
    const KV = (k, v) => new Paragraph({ children: [new TextRun({ text: k + ' ', font: F, size: 23, bold: true }), new TextRun({ text: String(v || ''), font: F, size: 23 })], spacing: { after: 60 } });
    const PB = () => new Paragraph({ children: [new PageBreak()] });
    const body = [];
    const gs = (S.goals || []).filter(g => g.plan);
    const put = (arr) => { if (body.length) body.push(PB()); arr.forEach(x => body.push(x)); };
    if (keys.includes('cover')) put([Hd('Өөрчлөлт ' + y + ': Хүслээс бодит алхам руу'), P('Нэр: ' + (S.name || '____________')), P('Огноо: ' + dotDate(opts && opts.date)), P('Энержи төв, Өөрчлөлтийг эхлүүлэх 30 хоног')]);
    if (keys.includes('wishes')) put([Hd('Миний 100 хүсэл'), P(S.wishes.length + ' / 100'), ...S.wishes.map((w, i) => P((i + 1) + '. ' + w.text))]);
    if (keys.includes('cats')) {
      const a = [Hd('Миний хүсэл мөрөөдөл')];
      const acc = (S.merges || []).filter(m => m.status === 'accepted');
      if (acc.length) { a.push(Hd('Нэгтгэсэн хүслүүд', HeadingLevel.HEADING_2)); acc.forEach(m => { a.push(B(m.title)); m.wishIds.forEach(id => { const w = S.wishes.find(x => x.id === id); if (w) a.push(Bl(w.text)); }); }); }
      AL.CATS.forEach(c => { const l = S.wishes.filter(w => (w.cats || []).includes(c.id)); if (l.length) { a.push(Hd(c.name, HeadingLevel.HEADING_2)); l.forEach(w => a.push(Bl(w.text))); } });
      const u = S.wishes.filter(w => !(w.cats || []).length); if (u.length) { a.push(Hd('Ангилаагүй', HeadingLevel.HEADING_2)); u.forEach(w => a.push(Bl(w.text))); }
      put(a);
    }
    if (keys.includes('important')) {
      const a = [Hd('Миний мастер төлөвлөгөө ' + y)];
      (S.picks || []).map(id => AL.itemById(S, id)).filter(Boolean).forEach((it, i) => { const c = (S.boardCfg || {})[it.id] || {}; a.push(B((i + 1) + '. ' + (c.title || it.text)), KV('Өөрийн хүсэл мөн үү?', c.own === true ? 'Тийм' : c.own === false ? 'Эргэлзэж байна' : ''), KV('Биелбэл юу өөрчлөгдөх вэ?', c.change), KV('Одоо зай гаргах уу?', c.room === true ? 'Тийм' : c.room === false ? 'Одоохондоо биш' : '')); });
      put(a);
    }
    if (keys.includes('board') && opts && opts.boardPng) {
      put([Hd('Мөрөөдлийн самбар'), new Paragraph({ children: [new ImageRun({ data: opts.boardPng, transformation: { width: 520, height: 735 }, type: 'png' })], alignment: AlignmentType.CENTER })]);
    }
    if (keys.includes('vision')) {
      const V = S.vision || AL.blankVision(), a = [Hd(y + ' оны алсын хараа ба 5 гол зорилго')];
      if (opts && opts.visionPng) a.push(new Paragraph({ children: [new ImageRun({ data: opts.visionPng, transformation: { width: 520, height: 735 }, type: 'png' })], alignment: AlignmentType.CENTER }));
      else { (V.slots || []).forEach(s => a.push(Bl(s.label))); a.push(KV(y + ' онд намайг чиглүүлэх үг:', V.word), KV(y + ' онд би ... хүн:', V.who), B('Миний 5 гол зорилго'), ...[0, 1, 2, 3, 4].map(i => P((i + 1) + '. ' + ((V.goals5 || [])[i] || '')))); }
      put(a);
    }
    if (keys.includes('goals')) {
      const a = [Hd(y + ' оны гол зорилгууд')];
      (S.goals || []).forEach((g, i) => { const it = goalItem(S, g); a.push(Hd((i + 1) + '. ' + it.text, HeadingLevel.HEADING_2), KV('Яагаад чухал вэ?', g.why), KV('Одоогийн байдал:', g.current), KV('Хүссэн үр дүн:', g.result), KV('Долоо хоногийн цаг:', AL.f1(g.hours)), KV('Сарын төсөв:', AL.money(g.budget) + '₮'), KV('Тогтсон үүрэг:', g.duties), KV('Саад:', g.obstacles), KV('Дэмжлэг:', g.support)); });
      put(a);
    }
    if (keys.includes('yearmap') && gs.length) {
      const cell = t => new TableCell({ children: [P(t)], width: { size: 25, type: WidthType.PERCENTAGE } });
      const rows = [new TableRow({ children: ['Зорилго', 'Сэдэв', '90 хоногийн үр дүн', 'Цаг/долоо хоног'].map(cell) }), ...gs.filter(g => g.plan).map(g => { const q = g.plan.quarters[0]; return new TableRow({ children: [goalItem(S, g).text, q.theme, q.outcome, AL.f1(q.hours)].map(cell) }); })];
      put([Hd(y + ' оны эхний 90 хоногийн зураглал'), new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } })]);
    }
    if (keys.includes('q1') && gs.length) {
      const a = [Hd(y + ' оны эхний 90 хоног')];
      gs.filter(g => g.plan).forEach(g => { const p = g.plan.quarters[0]; a.push(Hd(goalItem(S, g).text + ' (' + p.theme + ')', HeadingLevel.HEADING_2), P(p.outcome), ...p.actions.map(Bl), P(AL.f1(p.hours) + ' цаг/долоо хоног, сард ' + AL.money(p.budget) + '₮')); });
      put(a);
    }
    if (keys.includes('first30') && gs.length) {
      const a = [Hd('Эхний 30 хоногийн алхмууд')];
      gs.forEach(g => { a.push(Hd(goalItem(S, g).text, HeadingLevel.HEADING_2), P(g.plan.ifThen)); g.plan.month1.forEach(w => { a.push(B('Долоо хоног ' + w.n + ': ' + w.focus)); w.steps.forEach(s => a.push(Bl(s))); }); a.push(B('5 минутын хувилбар'), P(g.plan.busy), B('Эхний долоо хоногийн өдөр бүр'), ...g.plan.week1.map((s, i) => P((i + 1) + '. ' + s))); });
      put(a);
    }
    if (keys.includes('review')) put([Hd('Эргэн дүгнэх нь'), ...['Энэ сард юуг сайн хийсэн бэ?', 'Юу бэрхшээлтэй байсан бэ?', 'Юуг сайжруулах хэрэгтэй вэ?', 'Надад ямар дэмжлэг хэрэгтэй вэ?', 'Юунд талархаж байна вэ?'].flatMap(q => [B(q), new Paragraph({ children: [new TextRun({ text: '________________________________________________', color: 'D5DCD7', font: F, size: 22 })] }), new Paragraph({ children: [new TextRun({ text: '________________________________________________', color: 'D5DCD7', font: F, size: 22 })] })])]);
    body.push(P(''), new Paragraph({ children: [new TextRun({ text: CLOSING, font: F, size: 22, italics: true, color: 'A8842C' })] }));
    return new Document({ creator: 'Өөрчлөлт ' + y, title: 'Өөрчлөлт ' + y, sections: [{ children: body }] });
  }

  export default { esc, SECTIONS, sheets, render, fileNames, buildDocx, isoDate, dotDate, CLOSING, closing, catNames };

/* Алхам: зургийн сан (өөрсдийн зурсан SVG) ба мөрөөдлийн самбарын canvas зураг */
import AL from './core.js';

  const imgCache = {};
  function loadImg(src) {
    return new Promise(res => {
      if (imgCache[src]) return res(imgCache[src]);
      const im = new Image();
      im.onload = () => { imgCache[src] = im; res(im); };
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  function coverDraw(ctx, im, x, y, w, h) {
    const r = Math.max(w / im.width, h / im.height), sw = w / r, sh = h / r;
    ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h);
  }
  function wrap(ctx, text, maxW, maxLines) {
    const words = String(text).split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width <= maxW) cur = t;
      else { if (cur) lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      let l = lines[maxLines - 1];
      while (l.length > 1 && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1);
      lines[maxLines - 1] = l + '…';
    }
    return lines;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  const FONT = '"Golos Text","Noto Sans","DejaVu Sans",Arial,sans-serif';

  /** Зургаар илэрхийлэх хуудас: 6 талбар, миний үг, 2027 онд би хэн болох, 5 зорилго */
  const VGRID = [[1, 1], [1, 1, 1]];
  async function drawVision(canvas, v, W, H, opts) {
    opts = opts || {};
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const u = Math.min(W, H) / 1000, eco = !!opts.eco, pad = 48 * u;
    ctx.fillStyle = eco ? '#ffffff' : '#FBF8EF'; ctx.fillRect(0, 0, W, H);
    try { await document.fonts.load('700 20px "Golos Text"'); await document.fonts.load('400 20px "Golos Text"'); } catch (e) {}
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const ink = '#0B3D2E', soft = '#5A6B62', line = eco ? '#bbb' : '#dbe1dd';
    let y = pad + 40 * u;
    const ttl = AL.YEAR + ' оны алсын хараа ба 5 гол зорилго';
    let tf = 50 * u; ctx.font = `700 ${tf}px ${FONT}`;
    while (ctx.measureText(ttl).width > W - 2 * pad && tf > 10) { tf -= 2; ctx.font = `700 ${tf}px ${FONT}`; }
    ctx.fillStyle = ink; ctx.fillText(ttl, pad, y);
    ctx.fillStyle = eco ? '#444' : '#1F6B4F'; ctx.fillRect(pad, y + 14 * u, 150 * u, 5 * u);
    y += 56 * u;
    ctx.font = `700 ${22 * u}px ${FONT}`; ctx.fillStyle = ink; ctx.fillText(AL.YEAR + ' оны мөрөөдлийн самбар', pad, y);
    ctx.font = `400 italic ${20 * u}px ${FONT}`; ctx.fillStyle = soft; ctx.textAlign = 'right';
    ctx.fillText(((v && v.slots) || []).some(s => s.img) ? '' : 'Зураг наа, зур, наалт болон үг нэм', W - pad, y); ctx.textAlign = 'left';
    y += 18 * u;
    const gh = (H - y - pad) * 0.56, gap = 14 * u, rowH = (gh - gap) / 2, gw = W - 2 * pad;
    const slots = (v && v.slots) || [];
    let si = 0;
    for (let r = 0; r < 2; r++) {
      const sum = VGRID[r].reduce((p, q) => p + q, 0), unit = (gw - gap * (VGRID[r].length - 1)) / sum;
      let x = pad;
      for (let c = 0; c < VGRID[r].length; c++) {
        const w = unit * VGRID[r][c], top = y + r * (rowH + gap), s = slots[si++] || {};
        const lf = 20 * u; ctx.font = `700 ${lf}px ${FONT}`;
        const lab = wrap(ctx, s.label || '', w - 28 * u, 2);
        const lh = lab.length * lf * 1.2 + 14 * u;
        ctx.save(); rr(ctx, x, top, w, rowH, 16 * u);
        if (s.img) {
          ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
          const im = await loadImg(s.img); if (im) coverDraw(ctx, im, x, top, w, rowH);
          ctx.fillStyle = 'rgba(255,255,255,0.88)'; if (lab.length) ctx.fillRect(x, top + rowH - lh, w, lh);
        } else {
          ctx.fillStyle = eco ? '#fff' : '#FBF8EF'; ctx.fill();
          ctx.setLineDash([10 * u, 8 * u]); ctx.strokeStyle = line; ctx.lineWidth = 2 * u; ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = eco ? '#999' : '#b7c2bb'; ctx.lineWidth = 3 * u;
          const cx = x + w / 2, cy = top + rowH / 2 - 10 * u, k = 18 * u;
          ctx.beginPath(); ctx.moveTo(cx - k, cy); ctx.lineTo(cx + k, cy); ctx.moveTo(cx, cy - k); ctx.lineTo(cx, cy + k); ctx.stroke();
        }
        ctx.restore();
        // Шошго
        ctx.font = `700 ${lf}px ${FONT}`; ctx.fillStyle = ink; ctx.textAlign = 'left';
        lab.forEach((l, i) => ctx.fillText(l, x + 14 * u, top + rowH - lh + 8 * u + lf * (1 + i * 1.2)));
        x += w + gap;
      }
    }
    y += gh + 40 * u;
    const lineRow = (label, text, maxLines) => {
      ctx.font = `700 ${22 * u}px ${FONT}`; ctx.fillStyle = ink; ctx.fillText(label, pad, y);
      y += 14 * u;
      ctx.font = `400 ${26 * u}px ${FONT}`; ctx.fillStyle = '#222';
      const ls = text ? wrap(ctx, text, W - 2 * pad - 20 * u, maxLines) : [];
      for (let i = 0; i < maxLines; i++) {
        y += 40 * u;
        if (ls[i]) ctx.fillText(ls[i], pad + 10 * u, y - 8 * u);
        ctx.strokeStyle = line; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      }
      y += 34 * u;
    };
    lineRow(AL.YEAR + ' онд намайг чиглүүлэх үг', (v && v.word) || '', 1);
    lineRow(AL.YEAR + ' онд би ... хүн', (v && v.who) || '', 2);
    ctx.font = `700 ${22 * u}px ${FONT}`; ctx.fillStyle = ink; ctx.fillText('Миний 5 гол зорилго', pad, y);
    const g5 = (v && v.goals5) || [];
    const rem = H - pad - y - 20 * u, step = Math.min(44 * u, rem / 5);
    for (let i = 0; i < 5; i++) {
      y += step;
      ctx.font = `700 ${22 * u}px ${FONT}`; ctx.fillStyle = soft; ctx.fillText((i + 1) + '.', pad, y - 6 * u);
      ctx.font = `400 ${24 * u}px ${FONT}`; ctx.fillStyle = '#222';
      let t = g5[i] || ''; while (t.length > 1 && ctx.measureText(t).width > W - 2 * pad - 50 * u) t = t.slice(0, -1);
      if (t) ctx.fillText(t, pad + 40 * u, y - 6 * u);
      ctx.strokeStyle = line; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(pad + 34 * u, y); ctx.lineTo(W - pad, y); ctx.stroke();
    }
    return canvas;
  }

  export default { drawVision, loadImg };

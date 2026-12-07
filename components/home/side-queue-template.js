/* eslint-disable */
// «Side Queue» (rf-stories-02) — давталттай зургийн хөдөлгөөн: зүүн талын бүдэг шилэн баганад босоо
// жижиг зургууд, ард нь том зураг ээлжлэн солигдоно. Загварын хөдөлгүүрийн кодыг өөрчлөлтгүй
// (тоо, тогтмол, зурах дараалал хэвээр) хуулсан. Хост давталт: components/home/HeroSlides.tsx.
// TEMPLATE.render({ ctx, t, width, height, params, images, background }) нэг бүтэн кадр зурна.

// ── Loop engine — declarations this template reaches, in bundle order (src/lib/motion-loops/motion-loops.mjs)

// src/core.js
var clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;

function cubicBezier(x1, y1, x2, y2) {
  const bx = (s) => 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s;
  const by = (s) => 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s;
  const dx = (s) => 3 * (1 - s) * (1 - s) * x1 + 6 * (1 - s) * s * (x2 - x1) + 3 * s * s * (1 - x2);
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 12; i++) {
      const d = dx(s);
      if (Math.abs(d) < 1e-7) break;
      s = clamp01(s - (bx(s) - x) / d);
    }
    return by(s);
  };
}

var EASES = {
  linear: (x) => x,
  smooth: (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  natural: cubicBezier(0.4, 0, 0.2, 1),
  slowdown: cubicBezier(0, 0, 0.35, 1),
  accelerate: cubicBezier(0.55, 0, 0.85, 0.3),
  snappy: (x) => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)
};

function easeFrom(params, fallbackBezier) {
  const name = params.easing;
  if (name && name !== "custom" && EASES[name]) return EASES[name];
  const src = typeof params.easeBezier === "string" && params.easeBezier ? params.easeBezier : fallbackBezier;
  const v = String(src || "").split(",").map(Number);
  if (v.length === 4 && v.every(Number.isFinite)) return cubicBezier(v[0], v[1], v[2], v[3]);
  return EASES.smooth;
}

function makeCanvas(w, h) {
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  if (r <= 0) ctx.rect(x, y, w, h);
  else if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

function mediaSize(m) {
  if (!m) return { w: 0, h: 0 };
  if (typeof m.videoWidth === "number" && m.videoWidth > 0) return { w: m.videoWidth, h: m.videoHeight };
  if (typeof m.naturalWidth === "number" && m.naturalWidth > 0) return { w: m.naturalWidth, h: m.naturalHeight };
  return { w: m.width || 0, h: m.height || 0 };
}

var aspectOf = (m) => {
  const s = mediaSize(m);
  return s.w > 0 && s.h > 0 ? s.w / s.h : 1;
};

var cropCache = /* @__PURE__ */ new WeakMap();

function croppedToAspect(img, aspect) {
  const { w, h } = mediaSize(img);
  if (!(w > 0 && h > 0) || !(aspect > 0) || Math.abs(w / h - aspect) < 1e-3) return img;
  if (typeof img.videoWidth === "number") return img;
  let per = cropCache.get(img);
  if (!per) {
    per = /* @__PURE__ */ new Map();
    cropCache.set(img, per);
  }
  const key = aspect.toFixed(4);
  let c = per.get(key);
  if (!c) {
    const sw = w / h > aspect ? h * aspect : w, sh = w / h > aspect ? h : w / aspect;
    c = makeCanvas(sw, sh);
    c.getContext("2d").drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    per.set(key, c);
  }
  return c;
}

function fittedToAspect(img, aspect) {
  const { w, h } = mediaSize(img);
  if (!(w > 0 && h > 0) || !(aspect > 0) || Math.abs(w / h - aspect) < 1e-3) return img;
  let per = cropCache.get(img);
  if (!per) {
    per = /* @__PURE__ */ new Map();
    cropCache.set(img, per);
  }
  const key = "fit" + aspect.toFixed(4);
  let c = per.get(key);
  if (!c) {
    const ow = w / h > aspect ? w : h * aspect, oh = w / h > aspect ? w / aspect : h;
    c = makeCanvas(ow, oh);
    c.getContext("2d").drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    per.set(key, c);
  }
  return c;
}

function parseAspect(s, fallback = 1) {
  if (typeof s !== "string" || !s.includes(":")) return fallback;
  const [a, b] = s.split(":").map(Number);
  return a > 0 && b > 0 ? a / b : fallback;
}

var median = (arr) => {
  const v = arr.filter((x) => x > 0).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

var GRADIENT_PRESETS = {
  dusk: { angle: 135, stops: [[0, "#2b1055"], [1, "#7597de"]] },
  ember: { angle: 135, stops: [[0, "#f12711"], [1, "#f5af19"]] },
  slate: { angle: 135, stops: [[0, "#232526"], [1, "#414345"]] },
  grape: { angle: 135, stops: [[0, "#41295a"], [1, "#2f0743"]] },
  mint: { angle: 135, stops: [[0, "#0f2027"], [0.5, "#203a43"], [1, "#2c5364"]] },
  peach: { angle: 135, stops: [[0, "#ee9ca7"], [1, "#ffdde1"]] },
  halo: { angle: 0, radial: true, stops: [[0, "#3a3a5a"], [1, "#0d0d14"]] }
};

function paintGradient(ctx, w, h, g) {
  let grad;
  if (g.radial) grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
  else {
    const a = (g.angle ?? 135) * Math.PI / 180, half = (Math.abs(Math.cos(a)) * w + Math.abs(Math.sin(a)) * h) / 2;
    grad = ctx.createLinearGradient(w / 2 - Math.cos(a) * half, h / 2 - Math.sin(a) * half, w / 2 + Math.cos(a) * half, h / 2 + Math.sin(a) * half);
  }
  for (const s of g.stops) grad.addColorStop(Array.isArray(s) ? s[0] : s.at, Array.isArray(s) ? s[1] : s.color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function beginFrame(rc) {
  const { ctx, width: W, height: H, params: P } = rc;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.globalCompositeOperation = "source-over";
  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";
  } catch {
  }
  ctx.fillStyle = typeof P.background === "string" ? P.background : "#101014";
  ctx.fillRect(0, 0, W, H);
  const type = P.backgroundType || "color";
  if (type === "gradient") {
    let g = GRADIENT_PRESETS[P.backgroundGradient];
    if (P.backgroundGradient === "custom") {
      try {
        g = JSON.parse(P.backgroundGradientCustom);
      } catch {
      }
    }
    if (g && Array.isArray(g.stops) && g.stops.length >= 2) paintGradient(ctx, W, H, g);
  } else if ((type === "image" || type === "preset") && rc.background) {
    const { w, h } = mediaSize(rc.background);
    if (w > 0 && h > 0) {
      const s = Math.max(W / w, H / h);
      ctx.drawImage(rc.background, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s);
    }
  }
  const px = Math.min(W, H) / 1080;
  return { W, H, px, cx: W / 2, cy: H / 2 };
}

var str = (P, id, def) => typeof P[id] === "string" ? P[id] : def;

var MEDIA_PARAMS = [
  {
    type: "select",
    id: "mediaFit",
    label: "Media",
    default: "natural",
    group: "media",
    options: [{ value: "natural", label: "Natural (original ratio)" }, { value: "crop", label: "Crop" }]
  },
  {
    type: "select",
    id: "cropAspect",
    label: "Crop ratio",
    default: "1:1",
    group: "media",
    visibleIf: { id: "mediaFit", values: ["crop"] },
    options: ["1:1", "4:5", "3:4", "2:3", "9:16", "4:3", "3:2", "16:9", "21:9"].map((v) => ({ value: v, label: v }))
  }
];

function defineTemplate({ id, name, description, category, slotCount, slotRange, defaultDuration, params, render, bezier }) {
  const tplParams = [...params, ...MEDIA_PARAMS];
  if (bezier) {
    tplParams.push({
      type: "select",
      id: "easing",
      label: "Easing",
      default: "custom",
      group: "animation",
      options: ["custom", "smooth", "natural", "slowdown", "snappy", "accelerate", "linear"].map((v) => ({ value: v, label: v }))
    });
    tplParams.push({ type: "text", id: "easeBezier", label: "Custom curve", default: bezier, group: "animation", visibleIf: { id: "easing", values: ["custom"] } });
  }
  return { id, name, description, category, slotCount, slotRange, defaultDuration, params: tplParams, render };
}

// src/series/stories.js
var SAMPLE_X = [0.05, 0.12, 0.2, 0.28, 0.36, 0.44, 0.5, 0.56, 0.64, 0.72, 0.8, 0.88, 0.95];

var KNOWN_CURVES = [[0.86, 0.14, 0.14, 0.86], [0.4, 0, 0.2, 1], [0, 0, 0.35, 1], [0.55, 0, 0.85, 0.3]];

var pivotCache = /* @__PURE__ */ new Map();

function bezierPivot(x1, y1, x2, y2) {
  let best = 0, at = 0.5, varies = false;
  for (let i = 1; i < 200; i++) {
    const s = i / 200, r = 1 - s;
    const dx = 3 * r * r * x1 + 6 * r * s * (x2 - x1) + 3 * s * s * (1 - x2);
    const dy = 3 * r * r * y1 + 6 * r * s * (y2 - y1) + 3 * s * s * (1 - y2);
    if (dx < 1e-6) continue;
    const slope = dy / dx;
    if (best > 0 && Math.abs(slope - best) > 0.01) varies = true;
    if (slope > best + 0.01) {
      best = slope;
      at = 3 * r * r * s * x1 + 3 * r * s * s * x2 + s * s * s;
    } else if (best === 0) best = slope;
  }
  return varies ? clamp(at, 0.05, 0.95) : 0.5;
}

function bezierMisfit(p, ys) {
  const f = cubicBezier(clamp01(p[0]), p[1], clamp01(p[2]), p[3]);
  let e = 0;
  for (let i = 0; i < SAMPLE_X.length; i++) {
    const d = f(SAMPLE_X[i]) - ys[i];
    e += d * d;
  }
  return e;
}

function fitBezier(ys) {
  let simplex = [[0.5, 0.5, 0.5, 0.5]];
  for (const c of KNOWN_CURVES) simplex.push(c.slice());
  let vals = simplex.map((p) => bezierMisfit(p, ys));
  for (let it = 0; it < 600; it++) {
    const order = vals.map((v, i2) => i2).sort((a, b) => vals[a] - vals[b]);
    simplex = order.map((i2) => simplex[i2]);
    vals = order.map((i2) => vals[i2]);
    if (vals[0] < 1e-14) break;
    const worst = simplex[4];
    const mid = [0, 1, 2, 3].map((d) => (simplex[0][d] + simplex[1][d] + simplex[2][d] + simplex[3][d]) / 4);
    const along = (k) => mid.map((m, d) => m + k * (worst[d] - m));
    const refl = along(-1), fr = bezierMisfit(refl, ys);
    if (fr < vals[0]) {
      const exp = along(-2), fe = bezierMisfit(exp, ys);
      if (fe < fr) {
        simplex[4] = exp;
        vals[4] = fe;
      } else {
        simplex[4] = refl;
        vals[4] = fr;
      }
    } else if (fr < vals[3]) {
      simplex[4] = refl;
      vals[4] = fr;
    } else {
      const con = along(0.5), fc = bezierMisfit(con, ys);
      if (fc < vals[4]) {
        simplex[4] = con;
        vals[4] = fc;
      } else for (let i2 = 1; i2 < 5; i2++) {
        simplex[i2] = simplex[i2].map((v, d) => simplex[0][d] + 0.5 * (v - simplex[0][d]));
        vals[i2] = bezierMisfit(simplex[i2], ys);
      }
    }
  }
  const i = vals.indexOf(Math.min(...vals));
  return { p: simplex[i], err: vals[i] };
}

function easePivot(ease) {
  const ys = SAMPLE_X.map((x) => ease(x));
  const key = ys.map((y) => y.toFixed(6)).join(",");
  let pivot = pivotCache.get(key);
  if (pivot === void 0) {
    const known = KNOWN_CURVES.find((c) => bezierMisfit(c, ys) < 1e-12);
    const fit = known ? { p: known, err: 0 } : fitBezier(ys);
    pivot = fit.err < 1e-8 ? bezierPivot(clamp01(fit.p[0]), fit.p[1], clamp01(fit.p[2]), fit.p[3]) : numericPivot(ease);
    if (pivotCache.size > 64) pivotCache.clear();
    pivotCache.set(key, pivot);
  }
  return pivot;
}

function numericPivot(ease) {
  const N = 400;
  let prev = ease(0), best = -Infinity, bestK = 0, lo = Infinity;
  const slopes = new Array(N);
  for (let k = 0; k < N; k++) {
    const y = ease((k + 1) / N);
    const s = (y - prev) * N;
    slopes[k] = s;
    prev = y;
    if (s > best + 1e-9) {
      best = s;
      bestK = k;
    }
    if (s < lo) lo = s;
  }
  if (!(best - lo > 0.01)) return 0.5;
  let x = (bestK + 0.5) / N;
  if (bestK > 0 && bestK < N - 1) {
    const a = slopes[bestK - 1], b = slopes[bestK], c = slopes[bestK + 1];
    const den = a - 2 * b + c;
    if (Math.abs(den) > 1e-12) x += clamp(0.5 * (a - c) / den, -0.5, 0.5) / N;
  }
  return clamp(x, 0.05, 0.95);
}

function splitEase(phase, riseEnd, holdEnd, pivot, curve) {
  const atPivot = curve(pivot);
  if (phase < riseEnd) {
    const k2 = riseEnd > 0 ? phase / riseEnd : 0;
    return 0.5 * clamp01((curve(pivot + (1 - pivot) * k2) - atPivot) / Math.max(1e-3, 1 - atPivot));
  }
  if (phase < holdEnd) return 0.5;
  const k = (phase - holdEnd) / Math.max(1e-3, 1 - holdEnd);
  return 0.5 + 0.5 * clamp01(curve(k * pivot) / Math.max(1e-3, atPivot));
}

function coverSize(img, W, H) {
  const { w, h } = mediaSize(img);
  if (!(w > 0 && h > 0)) return null;
  const a = w / h;
  return a > W / H ? { w: H * a, h: H } : { w: W, h: W / a };
}

function blurBackdrop(ctx, x, y, w, h, radius, blur) {
  const m = ctx.getTransform();
  const sx = Math.hypot(m.a, m.b) || 1, sy = Math.hypot(m.c, m.d) || 1;
  const canvas = ctx.canvas;
  if (!canvas) return;
  const pad = Math.ceil(2 * blur);
  const W = (canvas.width - m.e) / sx, H = (canvas.height - m.f) / sy;
  const left = Math.max(0, x - pad), top = Math.max(0, y - pad);
  const cw = Math.min(W, x + w + pad) - left, ch = Math.min(H, y + h + pad) - top;
  if (!(cw > 0 && ch > 0)) return;
  const dx = left * sx + m.e, dy = top * sy + m.f, dw = cw * sx, dh = ch * sy;
  const copy = document.createElement("canvas");
  copy.width = dw;
  copy.height = dh;
  copy.getContext("2d").drawImage(canvas, dx, dy, dw, dh, 0, 0, dw, dh);
  ctx.save();
  roundRect(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.filter = `blur(${blur * sx}px)`;
  ctx.drawImage(copy, dx, dy);
  ctx.filter = "none";
  ctx.restore();
}

var stories = {
  period(P) {
    return Math.max(0.5, P.duration ?? 13.3) * (P.cycles ?? 1);
  },
  draw(ctx, S) {
    const { P, media, n, W, H, ease } = S;
    if (!n) return;
    const slots = clamp(Math.round(P.count || 8), 3, 12);
    const cycle = Math.max(0.5, P.duration || 13.3);
    const step = cycle / slots;
    const hold = Math.min(0.95 * step, Math.max(0, P.delay ?? 0.33));
    const move = step - hold;
    const local = ((S.time + move) / cycle % 1 + 1) % 1 * cycle;
    const active = Math.min(slots - 1, Math.floor(local / step));
    const inStep = local - active * step;
    const moveK = move > 0 ? clamp01(inStep / move) : 1;
    const holding = inStep >= move;
    const eased = holding ? 1 : ease(moveK);
    const prevSlot = (active - 1 + slots) % slots;
    const base = Math.max(20, P.thumbSize ?? 85);
    const aspect = P.thumbAspect ?? "1:1";
    const thumbW = aspect === "4:3" ? 4 / 3 * base : base;
    const thumbH = aspect === "3:4" ? 4 / 3 * base : base;
    const radius = Math.max(0, P.cornerRadius ?? 6);
    const panelAlpha = clamp01((P.containerOpacity ?? 40) / 100);
    const selPad = Math.max(0, P.selectorPad ?? 5);
    const stroke = Math.max(0, P.selectorStroke ?? 2);
    const dim = clamp01((P.dimAmount ?? 20) / 100);
    const offX = (P.offsetX ?? 0) * W / 100;
    const offY = (P.offsetY ?? 0) * H / 100;
    const dir = P.direction || "right";
    const vertical = dir === "down" || dir === "up";
    const reversed = dir === "left" || dir === "up";
    const sign = reversed ? -1 : 1;
    const inset = 10 / 85 * base;
    const gap = 14 / 85 * base;
    const alongSize = vertical ? thumbH : thumbW;
    const panelLen = 2 * inset + slots * alongSize + (slots - 1) * gap;
    const panelThick = 2 * inset + (vertical ? thumbW : thumbH);
    const panelW = vertical ? panelThick : panelLen;
    const panelH = vertical ? panelLen : panelThick;
    const panelR = radius + 2;
    const pivot = easePivot(ease);
    const afterPivot = holding || moveK >= pivot;
    const bigImg = media[(afterPivot ? active : prevSlot) % n];
    const big = bigImg && coverSize(bigImg, W, H);
    if (big) {
      const zoom = Math.max(0.5, (P.bigScale ?? 115) / 100);
      const drift = Math.max(0, P.bigDrift ?? 40);
      const pivotTime = pivot * move;
      const sinceChange = afterPivot ? inStep - pivotTime : step - pivotTime + inStep;
      const phase = clamp01(step > 0 ? sinceChange / step : 0);
      const riseEnd = step > 0 ? (1 - pivot) * move / step : 0.4;
      const holdEnd = step > 0 ? riseEnd + hold / step : 0.6;
      const k = splitEase(phase, riseEnd, holdEnd, pivot, ease);
      const shift = (k - 0.5) * drift * sign;
      const bw = big.w * zoom, bh = big.h * zoom;
      ctx.drawImage(bigImg, (W - bw) / 2 + (vertical ? 0 : shift), (H - bh) / 2 + (vertical ? shift : 0), bw, bh);
    }
    const pcx = W / 2 + offX, pcy = H / 2 + offY;
    const px0 = pcx - panelW / 2, py0 = pcy - panelH / 2;
    const blur = Math.max(0, P.containerBlur ?? 60);
    if (blur > 0) blurBackdrop(ctx, px0, py0, panelW, panelH, panelR, blur);
    ctx.fillStyle = `rgba(53, 53, 53, ${panelAlpha})`;
    roundRect(ctx, px0, py0, panelW, panelH, panelR);
    ctx.fill();
    const pitch = alongSize + gap;
    const first = (vertical ? py0 : px0) + inset + alongSize / 2;
    const slotCenter = (i) => {
      const along = first + (reversed ? slots - 1 - i : i) * pitch;
      return vertical ? { x: pcx, y: along } : { x: along, y: pcy };
    };
    const thumbR = Math.min(radius, thumbW / 2, thumbH / 2);
    const thumbAspect = thumbW / thumbH;
    for (let i = 0; i < slots; i++) {
      const img = media[i % n];
      const { w: iw, h: ih } = mediaSize(img);
      if (!(iw > 0 && ih > 0)) continue;
      const c = slotCenter(i);
      const x = c.x - thumbW / 2, y = c.y - thumbH / 2;
      let sw = iw, sh = ih;
      if (iw / ih > thumbAspect) sw = ih * thumbAspect;
      else sh = iw / thumbAspect;
      ctx.save();
      roundRect(ctx, x, y, thumbW, thumbH, thumbR);
      ctx.clip();
      ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, thumbW, thumbH);
      ctx.restore();
      const shade = i === active ? dim * (1 - eased) : i === prevSlot ? dim * eased : dim;
      if (shade > 0) {
        ctx.fillStyle = `rgba(0, 0, 0, ${shade})`;
        roundRect(ctx, x, y, thumbW, thumbH, thumbR);
        ctx.fill();
      }
    }
    if (stroke <= 0) return;
    const selW = thumbW + 2 * selPad, selH = thumbH + 2 * selPad;
    const selR = Math.min(panelR, selW / 2, selH / 2);
    const frameAt = (x, y) => {
      roundRect(ctx, x - selW / 2, y - selH / 2, selW, selH, selR);
      ctx.stroke();
    };
    ctx.save();
    roundRect(ctx, px0, py0, panelW, panelH, panelR);
    ctx.clip();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = stroke;
    if (active !== 0 || holding) {
      const a = slotCenter(prevSlot), b = slotCenter(active);
      frameAt(a.x + eased * (b.x - a.x), a.y + eased * (b.y - a.y));
    } else {
      const firstC = slotCenter(0), lastC = slotCenter(slots - 1);
      const travel = (vertical ? selH : selW) + 2 * inset;
      const key = vertical ? "y" : "x";
      const outPos = lastC[key] + eased * travel * sign;
      const inPos = firstC[key] - travel * sign + eased * travel * sign;
      if (vertical) {
        frameAt(firstC.x, outPos);
        frameAt(firstC.x, inPos);
      } else {
        frameAt(outPos, firstC.y);
        frameAt(inPos, firstC.y);
      }
    }
    ctx.restore();
  }
};

// src/series/series.js
var DEFAULT_BEZIER2 = "0.86,0.14,0.14,0.86";

var POPULATION_MODES = /* @__PURE__ */ new Set(["rfParallax", "rfProximity", "rfProximity6"]);

var TILE_MODES = /* @__PURE__ */ new Set(["rfGrid", "rfTrackColumns", "rfTrackBento", "rfFrames", "rfPages"]);

var NARROWEST = 9 / 16;

var WIDEST = 21 / 9;

function prepareMedia(images, P, preset) {
  const list = images.filter(Boolean);
  if (P.mediaFit === "crop") {
    const a = parseAspect(P.cropAspect, 1);
    return list.map((m) => croppedToAspect(m, a));
  }
  const med = median(list.map(aspectOf));
  if (med === null) return list;
  if (preset.naturalLimited && (med < NARROWEST || med > WIDEST)) {
    const a = parseAspect(P.cropAspect, 1);
    return list.map((m) => fittedToAspect(m, a));
  }
  if (TILE_MODES.has(preset.mode)) return list.map((m) => croppedToAspect(m, med));
  return list;
}

function backgroundHex(P) {
  if (P.backgroundType === "gradient") {
    try {
      const g = P.backgroundGradient === "custom" ? JSON.parse(P.backgroundGradientCustom) : null;
      const c = g?.stops?.[0];
      if (c) return Array.isArray(c) ? c[1] : c.color;
    } catch {
    }
  }
  return typeof P.background === "string" && /^#([0-9a-f]{3}){1,2}$/i.test(P.background) ? P.background : "#101014";
}

function makeSeriesTemplate(preset) {
  const renderer = RENDERERS[preset.mode];
  const visibleIds = new Set(preset.params.map((p) => p.id));
  const params = preset.params.map((p) => ({ ...p }));
  const tpl = defineTemplate({
    id: `rf-${preset.id}`,
    name: preset.name,
    description: preset.description,
    category: preset.category,
    slotCount: Math.min(preset.slotRange.max, Math.max(preset.slotRange.min, 8)),
    slotRange: preset.slotRange,
    defaultDuration: preset.defaultDuration,
    params,
    bezier: DEFAULT_BEZIER2,
    render(rc) {
      const f = beginFrame(rc);
      const { ctx } = rc;
      const input = rc.params || {};
      const P = { ...preset.hidden };
      for (const id of visibleIds) if (input[id] !== void 0) P[id] = input[id];
      P.mediaFit = str(input, "mediaFit", preset.mediaFit || "natural");
      P.cropAspect = str(input, "cropAspect", preset.cropAspect || "1:1");
      P.backgroundType = input.backgroundType;
      P.background = input.background;
      P.backgroundGradient = input.backgroundGradient;
      P.backgroundGradientCustom = input.backgroundGradientCustom;
      const media = prepareMedia((rc.images || []).slice(0, preset.slotRange.max), P, preset);
      if (!POPULATION_MODES.has(preset.mode) && media.length > 0) P.count = media.length;
      const W = f.W / f.px, H = f.H / f.px;
      const S = {
        W,
        H,
        cx: W / 2,
        cy: H / 2,
        P,
        media,
        n: media.length,
        ease: easeFrom(input, DEFAULT_BEZIER2),
        fadeColor: backgroundHex(input),
        solo: !!preset.perMode?.solo,
        depthFade: preset.perMode?.depthFade ?? 0,
        dirSign: preset.perMode?.direction ?? 1,
        waypoints: preset.waypoints || null,
        time: 0
      };
      const period = renderer.period(P, S);
      S.period = period > 0 ? period : 1;
      S.time = (rc.t || 0) * S.period;
      if (!media.length) return;
      ctx.save();
      ctx.scale(f.px, f.px);
      renderer.draw(ctx, S);
      ctx.restore();
    }
  });
  tpl.params = tpl.params.map((p) => p.id === "mediaFit" && preset.mediaFit ? { ...p, default: preset.mediaFit } : p.id === "cropAspect" && preset.cropAspect ? { ...p, default: preset.cropAspect } : p);
  return tpl;
}

// ── This template: its table entry (verbatim) through its factory

const PRESET = { "id": "stories-02", "name": "Side Queue", "category": "Stories", "mode": "rfStories", "description": "A frosted side column of portrait thumbnails steps through the images behind it.", "defaultDuration": 13, "slotRange": { "min": 2, "max": 12 }, "hidden": { "count": 8, "bigScale": 115, "bigDrift": 40, "cornerRadius": 6, "thumbSize": 100, "containerOpacity": 40, "containerBlur": 60, "selectorPad": 5, "selectorStroke": 2, "dimAmount": 38, "offsetX": -35, "offsetY": 0, "cycles": 1, "duration": 13.3, "delay": 0.33, "direction": "down", "thumbAspect": "3:4" }, "params": [{ "type": "number", "id": "cornerRadius", "label": "Border Radius", "default": 6, "min": 0, "max": 30, "step": 0.5, "group": "appearance" }, { "type": "select", "id": "thumbAspect", "label": "Thumb Aspect", "default": "3:4", "options": [{ "value": "1:1", "label": "1:1" }, { "value": "3:4", "label": "3:4" }, { "value": "4:3", "label": "4:3" }], "group": "media" }, { "type": "number", "id": "bigScale", "label": "Big Scale", "default": 115, "min": 100, "max": 200, "step": 1, "group": "template" }, { "type": "number", "id": "bigDrift", "label": "Big Drift", "default": 40, "min": 0, "max": 200, "step": 1, "group": "template" }, { "type": "number", "id": "thumbSize", "label": "Thumb Size", "default": 100, "min": 40, "max": 200, "step": 1, "group": "template" }, { "type": "number", "id": "containerOpacity", "label": "Container Opacity", "default": 40, "min": 0, "max": 100, "step": 1, "group": "template" }, { "type": "number", "id": "containerBlur", "label": "Container Blur", "default": 60, "min": 0, "max": 100, "step": 1, "group": "template" }, { "type": "number", "id": "selectorPad", "label": "Selector Pad", "default": 5, "min": 0, "max": 20, "step": 0.5, "group": "template" }, { "type": "number", "id": "selectorStroke", "label": "Selector Stroke", "default": 2, "min": 0, "max": 3, "step": 0.5, "group": "template" }, { "type": "number", "id": "dimAmount", "label": "Dim Amount", "default": 38, "min": 0, "max": 100, "step": 1, "group": "template" }, { "type": "number", "id": "offsetX", "label": "Offset X", "default": -35, "min": -100, "max": 100, "step": 0.5, "group": "template" }, { "type": "number", "id": "offsetY", "label": "Offset Y", "default": 0, "min": -100, "max": 100, "step": 0.5, "group": "template" }, { "type": "number", "id": "cycles", "label": "Cycles", "default": 1, "min": 0.25, "max": 8, "step": 0.25, "group": "animation" }, { "type": "number", "id": "delay", "label": "Delay", "default": 0.33, "min": 0, "max": 2, "step": 0.05, "unit": "s", "group": "animation" }, { "type": "select", "id": "direction", "label": "Direction", "default": "down", "options": [{ "value": "right", "label": "Right" }, { "value": "left", "label": "Left" }, { "value": "down", "label": "Down" }, { "value": "up", "label": "Up" }], "group": "animation" }], "mediaFit": "natural", "cropAspect": "1:1", "naturalLimited": false };

var RENDERERS = { rfStories: stories };

export const TEMPLATE = makeSeriesTemplate(PRESET);

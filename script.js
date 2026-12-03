// Нүүр хуудас: хөдөлгөөн ба харилцан үйлдэл.
// <head> доторх скрипт `js` болон (хөдөлгөөн зөвшөөрсөн үед) `reveal-on` классыг нэмдэг.
// JS ажиллахгүй эсвэл prefers-reduced-motion: reduce үед бүх агуулга шууд харагдана.
(function () {
  'use strict';

  var root = document.documentElement;
  var revealOn = root.classList.contains('reveal-on');
  var motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }

  /* Нэг scroll/resize давталт: бүртгэгдсэн функцуудыг rAF-аар дуудна */
  var scrollTasks = [];
  var resizeTasks = [];
  var ticking = false;
  function runScroll() {
    ticking = false;
    for (var i = 0; i < scrollTasks.length; i++) scrollTasks[i]();
  }
  function requestScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(runScroll); }
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', function () {
    for (var i = 0; i < resizeTasks.length; i++) resizeTasks[i]();
    requestScroll();
  });

  function onceVisible(el, cb, options) {
    if (!hasIO) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { io.disconnect(); cb(); }
      });
    }, options || { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
  }

  /* ---------- 1. Хэсгүүд аажмаар тодорно ---------- */
  if (revealOn) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          sectionObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll(
      '.about, .services, .values, .quote, .results, .faq, .formats, .cta'
    ).forEach(function (el) { sectionObserver.observe(el); });
  }

  /* ---------- 2. Гарчиг үг үгээр гарч ирнэ ---------- */
  // Харагдах хуулбар нь aria-hidden, бүтэн текст нь .sr-only хуулбараар уншигдана.
  function splitHeading(h) {
    var visual = document.createElement('span');
    visual.className = 'split';
    visual.setAttribute('aria-hidden', 'true');
    var words = [];

    (function walk(node, target) {
      Array.prototype.forEach.call(node.childNodes, function (child) {
        if (child.nodeType === 3) {
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { target.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            w.style.setProperty('--i', words.length);
            w.textContent = part;
            words.push(part);
            target.appendChild(w);
          });
        } else if (child.nodeName === 'BR') {
          target.appendChild(document.createElement('br'));
        } else if (child.nodeType === 1) {
          var clone = child.cloneNode(false);
          clone.removeAttribute('id');
          target.appendChild(clone);
          walk(child, clone);
        }
      });
    })(h, visual);

    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = words.join(' ');

    h.textContent = '';
    h.appendChild(sr);
    h.appendChild(visual);
  }

  if (revealOn) {
    document.querySelectorAll('main h1, main h2').forEach(function (h) {
      splitHeading(h);
      onceVisible(h, function () { h.classList.add('is-split-in'); }, { threshold: 0.1 });
    });
  }

  /* ---------- 3. Тоон үзүүлэлт 0-ээс бодит утга хүртэл өснө ---------- */
  var resultsGrid = document.querySelector('.results-grid');
  if (resultsGrid && revealOn) {
    var nums = Array.prototype.map.call(
      resultsGrid.querySelectorAll('.result-big, .result-row strong'),
      function (el) {
        var text = el.textContent.trim();
        var m = text.match(/^([\d.]+)(.*)$/);
        if (!m) return null;
        var decimals = (m[1].split('.')[1] || '').length;
        var item = { el: el, text: text, value: parseFloat(m[1]), decimals: decimals, suffix: m[2] };
        el.textContent = (0).toFixed(decimals) + m[2];
        return item;
      }
    ).filter(Boolean);

    onceVisible(resultsGrid, function () {
      resultsGrid.classList.add('is-counted');
      var start = performance.now();
      var duration = 700;
      (function frame(now) {
        var t = clamp((now - start) / duration, 0, 1);
        var e = 1 - Math.pow(1 - t, 3);
        nums.forEach(function (n) {
          n.el.textContent = t < 1 ? (n.value * e).toFixed(n.decimals) + n.suffix : n.text;
        });
        if (t < 1) requestAnimationFrame(frame);
      })(start);
    }, { threshold: 0.35 });
  }

  /* ---------- 4. Үнэ цэн: scroll дагасан босоо шугам ---------- */
  var valuesGrid = document.querySelector('.values-grid');
  var rail = valuesGrid && valuesGrid.querySelector('.values-rail');
  if (rail) {
    var valueItems = valuesGrid.querySelectorAll('.value');
    if (!motionOK) {
      valueItems.forEach(function (v) { v.classList.add('is-reached'); });
    } else {
      var railActive = false;
      var updateRail = function () {
        if (!railActive) return;
        var r = rail.getBoundingClientRect();
        var reach = innerHeight * 0.6 - r.top;
        rail.style.setProperty('--rail', clamp(reach / r.height, 0, 1).toFixed(4));
        valueItems.forEach(function (v) {
          var y = v.getBoundingClientRect().top + 39 - r.top;
          v.classList.toggle('is-reached', reach >= y);
        });
      };
      rail.style.setProperty('--rail', 0);
      scrollTasks.push(updateRail);
      if (hasIO) {
        new IntersectionObserver(function (entries) {
          railActive = entries[0].isIntersecting;
          updateRail();
        }).observe(valuesGrid);
      } else {
        railActive = true;
      }
    }
  }

  /* ---------- 5. Контур шугамын дэвсгэр (marching squares) ---------- */
  // Ирмэг: 0 дээд, 1 баруун, 2 доод, 3 зүүн. Булан: tl=8, tr=4, br=2, bl=1.
  var SEGMENTS = [
    [], [3, 2], [2, 1], [3, 1], [0, 1], [3, 0, 2, 1], [0, 2], [3, 0],
    [3, 0], [0, 2], [0, 1, 3, 2], [0, 1], [3, 1], [2, 1], [3, 2], []
  ];
  var LEVELS = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72];
  var CELL = 16;
  var FRAME_MS = 1000 / 30;

  function Contour(host, seed, isCovered) {
    var canvas = document.createElement('canvas');
    canvas.className = 'contour';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, cols = 0, rows = 0, field = null, color = '';
    var visible = false, rafId = 0, last = 0;
    var t0 = performance.now();

    function value(x, y, t) {
      var u = x / 260, v = y / 260;
      return (
        Math.sin(u * 1.3 + t * 0.6 + seed) * Math.cos(v * 1.1 - t * 0.4) +
        0.6 * Math.sin((u + v) * 1.9 - t * 0.5 + seed * 2) +
        0.4 * Math.cos(u * 2.7 - v * 2.3 + t * 0.3) +
        0.25 * Math.sin(v * 3.4 + u * 0.7 - t * 0.7 + seed)
      ) / 2.25;
    }

    function resize() {
      var rect = host.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
      color = getComputedStyle(canvas).color;
      draw(performance.now());
    }

    function point(edge, x0, y0, a, b, c, d, l, out) {
      switch (edge) {
        case 0: out[0] = x0 + CELL * (l - a) / (b - a); out[1] = y0; break;
        case 1: out[0] = x0 + CELL; out[1] = y0 + CELL * (l - b) / (c - b); break;
        case 2: out[0] = x0 + CELL * (l - d) / (c - d); out[1] = y0 + CELL; break;
        default: out[0] = x0; out[1] = y0 + CELL * (l - a) / (d - a);
      }
    }

    var p1 = [0, 0], p2 = [0, 0];
    function draw(now) {
      var t = (now - t0) / 1000 * 0.08 + seed * 10;
      var i, j, k;
      for (j = 0; j < rows; j++) {
        for (i = 0; i < cols; i++) field[j * cols + i] = value(i * CELL, j * CELL, t);
      }
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (k = 0; k < LEVELS.length; k++) {
        var l = LEVELS[k];
        for (j = 0; j < rows - 1; j++) {
          for (i = 0; i < cols - 1; i++) {
            var a = field[j * cols + i];
            var b = field[j * cols + i + 1];
            var c = field[(j + 1) * cols + i + 1];
            var d = field[(j + 1) * cols + i];
            var idx = (a > l ? 8 : 0) | (b > l ? 4 : 0) | (c > l ? 2 : 0) | (d > l ? 1 : 0);
            var seg = SEGMENTS[idx];
            for (var s = 0; s < seg.length; s += 2) {
              point(seg[s], i * CELL, j * CELL, a, b, c, d, l, p1);
              point(seg[s + 1], i * CELL, j * CELL, a, b, c, d, l, p2);
              ctx.moveTo(p1[0], p1[1]);
              ctx.lineTo(p2[0], p2[1]);
            }
          }
        }
      }
      ctx.stroke();
    }

    function loop(now) {
      rafId = 0;
      if (!visible || document.hidden || (isCovered && isCovered())) return;
      if (now - last >= FRAME_MS) { last = now; draw(now); }
      rafId = requestAnimationFrame(loop);
    }

    this.wake = function () {
      if (motionOK && visible && !rafId) rafId = requestAnimationFrame(loop);
    };
    var self = this;

    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
    else resizeTasks.push(resize);

    if (hasIO) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        self.wake();
      }).observe(host);
    } else {
      visible = true;
    }
    document.addEventListener('visibilitychange', function () { self.wake(); });
  }

  /* ---------- 6. Давхарлан наалдах хэсгүүд (≥1024px) ---------- */
  // .stack-layer бүр наалдаж, дараагийн ах дүү элемент нь дээгүүр нь гулсаж гарна:
  // hero → facts → (танилцуулга … ишлэл) → (үр дүн, FAQ) → (уулзах хэлбэр, CTA).
  var layers = Array.prototype.slice.call(document.querySelectorAll('.stack-layer')).filter(function (l) {
    return l.nextElementSibling;
  });
  var stackMQ = matchMedia('(min-width: 1024px)');
  var stackOn = false;
  var contours = [];

  function measureStack() {
    stackOn = !!(motionOK && stackMQ.matches && layers.length);
    root.classList.toggle('stack-on', stackOn);
    layers.forEach(function (layer) {
      if (stackOn) {
        // Дэлгэцээс өндөр давхарга доод ирмэгээрээ наалдана: агуулга бүтэн харагдана.
        layer.style.setProperty('--stick-top', Math.min(0, innerHeight - layer.offsetHeight) + 'px');
      } else {
        layer.style.removeProperty('--stick-top');
        layer.style.removeProperty('--p');
        layer.stackCovered = false;
      }
    });
    updateStack();
  }

  // Дараагийн аль нэг хэсэг дэлгэцийг бүтэн бүрхсэн үү (тэгвэл контурыг зогсооно).
  function fullyCovered(layer, vh) {
    for (var n = layer.nextElementSibling; n; n = n.nextElementSibling) {
      var r = n.getBoundingClientRect();
      if (r.top <= 0 && r.bottom >= vh) return true;
    }
    return false;
  }

  function updateStack() {
    if (!stackOn) return;
    var vh = innerHeight;
    layers.forEach(function (layer) {
      // Явц нь давхарга наалдсаны дараа дараагийн хэсэг түүнийг хэр бүрхсэнээр тооцогдоно.
      var h = layer.offsetHeight;
      var stuckBottom = Math.min(0, vh - h) + h;
      var span = Math.min(h, vh);
      var p = clamp((stuckBottom - layer.nextElementSibling.getBoundingClientRect().top) / span, 0, 1);
      layer.style.setProperty('--p', p.toFixed(3));
      var covered = fullyCovered(layer, vh);
      if (covered !== !!layer.stackCovered) {
        layer.stackCovered = covered;
        if (!covered) contours.forEach(function (c) { c.wake(); });
      }
    });
  }

  if (layers.length) {
    scrollTasks.push(updateStack);
    resizeTasks.push(measureStack);
    if (stackMQ.addEventListener) stackMQ.addEventListener('change', measureStack);
    window.addEventListener('load', measureStack);
    // FAQ, accordion нээгдэхэд өндөр өөрчлөгдөнө
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { requestAnimationFrame(measureStack); });
      layers.forEach(function (l) { ro.observe(l); });
    }
    measureStack();
  }

  // Контурууд: hero, үнэ цэн, CTA, footer. Давхарга нь бүрхэгдсэн үед зогсоно.
  [['.stack-hero', 0.3], ['.values', 1.7], ['.cta', 2.9], ['.site-footer', 4.1]].forEach(function (pair) {
    var host = document.querySelector(pair[0]);
    if (!host) return;
    var layer = host.closest('.stack-layer');
    contours.push(new Contour(host, pair[1], function () { return stackOn && layer && layer.stackCovered; }));
  });

  /* ---------- 8. Хулганы заагчийг дагах гэрэлтэлт ---------- */
  // Зөвхөн хулганатай төхөөрөмж дээр. Холбоос, товч дээр гэрэл томорч тодорно.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);

    var gx = -9999, gy = -9999, tx = gx, ty = gy, glowRaf = 0;
    var follow = motionOK ? 0.2 : 1; // хөдөлгөөн багасгах үед шууд дагана

    var moveGlow = function () {
      gx += (tx - gx) * follow;
      gy += (ty - gy) * follow;
      glow.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
      glowRaf = (Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3) ? requestAnimationFrame(moveGlow) : 0;
    };

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!glow.classList.contains('is-on')) { gx = tx; gy = ty; glow.classList.add('is-on'); }
      glow.classList.toggle('is-active', !!(e.target.closest && e.target.closest('a, button, summary, input, select, label')));
      if (!glowRaf) glowRaf = requestAnimationFrame(moveGlow);
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', function () { glow.classList.remove('is-on'); });
    window.addEventListener('blur', function () { glow.classList.remove('is-on'); });
  }

  /* ---------- 7. Mobile бүтэн дэлгэцийн цэс (<1100px) ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('site-menu');
  var header = document.querySelector('.site-header');
  if (toggle && panel && header) {
    var menuMQ = matchMedia('(max-width: 1100px)');
    var outside = [document.querySelector('.skip-link'), document.querySelector('main'), document.querySelector('body > footer')];
    var isOpen = false;

    var focusables = function () {
      return Array.prototype.filter.call(
        header.querySelectorAll('a[href], button:not([disabled])'),
        function (el) { return el.offsetParent !== null || el === toggle; }
      );
    };

    var setOpen = function (open, restoreFocus) {
      if (open === isOpen) return;
      isOpen = open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Цэс хаах' : 'Цэс нээх');
      root.classList.toggle('menu-open', open);
      outside.forEach(function (el) { if (el) el.inert = open; });
      if (!open && restoreFocus) toggle.focus();
    };

    toggle.addEventListener('click', function () { setOpen(!isOpen, false); });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false, false);
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false, true);
      } else if (e.key === 'Tab') {
        // Фокус цэсэн дотор эргэлдэнэ
        var items = focusables();
        var first = items[0];
        var lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      }
    });

    var onMenuMQ = function () { if (!menuMQ.matches) setOpen(false, false); };
    if (menuMQ.addEventListener) menuMQ.addEventListener('change', onMenuMQ);
  }
})();

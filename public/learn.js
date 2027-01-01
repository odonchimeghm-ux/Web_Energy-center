// "Миний хичээл" хэсгийн хуудсууд: nevtreh.html, minii-hicheel.html, hicheel.html
// <body data-page="auth|courses|lesson">-оор аль хуудас болохыг тодорхойлно.
//
// 3-р шат: сургалт, хичээл, эрх, явц, хариулт бүгд Supabase-аас (RLS хамгаална).
// Видеог /api/lesson-video сервер эрх шалгаад богино хугацааны Bunny Stream холбоосоор өгнө.
// Хөтөч дээрх "эрхтэй эсэх" нь зөвхөн дэлгэцийн төлөв — жинхэнэ хамгаалалт сервер, RLS-д.
//
// learn-config.js, vendor/supabase-*.js-ийн дараа, site.js-ээс ӨМНӨ ачаална.
(function () {
  'use strict';

  var page = document.body.getAttribute('data-page');
  if (!page) return;

  var CFG = window.LEARN_CONFIG || {};
  var sb = window.supabase && CFG.supabaseUrl
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true }
      })
    : null;
  var user = null; // нэвтэрсэн хэрэглэгч (Supabase)

  // Сагс (cart.js) захиалгыг нэвтэрсэн бүртгэлтэй холбоход ашиглана
  window.learnAccessToken = function () {
    if (!sb) return Promise.resolve('');
    return sb.auth.getSession().then(function (r) { return r.data.session ? r.data.session.access_token : ''; }, function () { return ''; });
  };

  // Vision Board 2027 апп: 1 сарын эрхтэй, /my-courses/vision-board хаягаар нээгдэнэ
  var VISION = { slug: 'vision-board-2027', url: '/my-courses/vision-board', image: 'assets/training/vision-board-2027.webp' };

  // Сургалт → сагсны бараа (cart-catalog.js). 4-р шатанд төлбөр сургалттай шууд холбогдоно.
  var CART_IDS = { 'amisgalyn-huch': 'training' };

  // 1–2-р шатны жишээ төлөв хөтчид үлдсэн бол цэвэрлэнэ
  try { localStorage.removeItem('energy-learn-demo-v1'); } catch (e) { /* хувийн горим */ }

  /* ---------- Туслах ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString('en-US') + '₮'; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  // Догол мөр бүрийг <p> болгоно (текстийг escape хийнэ)
  function paragraphs(text, cls) {
    return String(text).split(/\n{2,}/).map(function (p) {
      return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  var ICON = {
    check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
    left: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8H3m4-4L3 8l4 4"/></svg>',
    right: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    chev: '<svg class="l-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',
    file: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  /* ---------- Өгөгдөл (Supabase) ---------- */
  var DB = { courses: [], admin: false, owned: {}, progress: {}, vision: null };

  function q(builder) {
    return builder.then(function (r) { if (r.error) throw r.error; return r.data; });
  }

  function loadAll() {
    var jobs = [
      q(sb.from('courses').select('id,slug,title,subtitle,meta,price,image_url').eq('published', true).eq('kind', 'course').order('sort').order('created_at')),
      q(sb.from('modules').select('id,course_id,position,label,title,summary,points').order('position')),
      q(sb.from('lessons').select('id,course_id,module_id,position,kind,title,duration_min,is_preview').eq('published', true).order('position'))
    ];
    if (user) {
      jobs.push(
        q(sb.from('enrollments').select('course_id').eq('user_id', user.id)),
        q(sb.from('admins').select('user_id').eq('user_id', user.id)),
        q(sb.from('progress').select('lesson_id,completed_at,last_seen_at').eq('user_id', user.id)),
        // Эрх, хугацааг сервер тооцно. Алдаа гарвал сургалтууд хэвийн харагдсаар байна
        q(sb.rpc('app_access', { p_slug: VISION.slug })).catch(function () { return null; })
      );
    }
    return Promise.all(jobs).then(function (r) {
      var byCourse = {};
      var byModule = {};
      DB.courses = r[0].map(function (c) {
        var course = {
          id: c.id, slug: c.slug, title: c.title, subtitle: c.subtitle, meta: c.meta, price: c.price,
          image: c.image_url || 'assets/training/hero-lake.jpg',
          cartId: CART_IDS[c.slug] || '',
          modules: []
        };
        byCourse[c.id] = course;
        return course;
      });
      r[1].forEach(function (m) {
        var course = byCourse[m.course_id];
        if (!course) return;
        var mod = { id: m.id, num: m.position, label: m.label, title: m.title, summary: m.summary, points: m.points || [], lessons: [] };
        byModule[m.id] = mod;
        course.modules.push(mod);
      });
      r[2].forEach(function (l) {
        var mod = byModule[l.module_id];
        if (!mod) return;
        mod.lessons.push({ id: l.id, type: l.kind, title: l.title, duration: l.duration_min, preview: l.is_preview });
      });
      DB.courses.forEach(function (c) {
        c.modules = c.modules.filter(function (m) { return m.lessons.length; });
      });
      if (user) {
        r[3].forEach(function (e) { DB.owned[e.course_id] = true; });
        DB.admin = r[4].length > 0;
        DB.vision = r[6];
        r[5].forEach(function (p) {
          DB.progress[p.lesson_id] = { done: !!p.completed_at, seen: Date.parse(p.last_seen_at) || 0 };
        });
      }
    });
  }

  // Явцыг хадгалах: зөвхөн өгсөн баганууд шинэчлэгдэнэ (бусад нь хэвээр)
  function saveProgress(lessonId, fields) {
    return q(sb.from('progress').upsert(
      Object.assign({ user_id: user.id, lesson_id: lessonId }, fields),
      { onConflict: 'user_id,lesson_id' }
    ));
  }

  /* ---------- Сургалтын бүтэц ---------- */
  function flatten(course) {
    var list = [];
    course.modules.forEach(function (m) {
      m.lessons.forEach(function (l) { list.push({ lesson: l, module: m }); });
    });
    return list;
  }
  function isDone(lessonId) { return !!(DB.progress[lessonId] && DB.progress[lessonId].done); }
  function progressOf(course) {
    var videos = flatten(course).filter(function (x) { return x.lesson.type === 'video'; });
    var done = videos.filter(function (x) { return isDone(x.lesson.id); }).length;
    return { done: done, total: videos.length, pct: videos.length ? Math.round(done / videos.length * 100) : 0 };
  }
  // Зогссон хичээл: сүүлд нээсэн, эс бөгөөс эхний үзээгүй хичээл
  function resumeLesson(course) {
    var all = flatten(course);
    var last = null;
    var lastSeen = 0;
    all.forEach(function (x) {
      var p = DB.progress[x.lesson.id];
      if (p && p.seen > lastSeen) { lastSeen = p.seen; last = x; }
    });
    if (last) return last;
    for (var j = 0; j < all.length; j++) if (!isDone(all[j].lesson.id)) return all[j];
    return all[0];
  }
  function owns(course) { return !!user && (DB.admin || !!DB.owned[course.id]); }
  function lessonUrl(course, lessonId) {
    return 'hicheel.html?c=' + encodeURIComponent(course.slug) + '&l=' + encodeURIComponent(lessonId);
  }
  function minutes(l) { return l.duration ? l.duration + ' мин' : ''; }
  // Нэвтэрсний дараа буцах хуудас: зөвхөн энэ сайтын хуудас (гадагш үсрүүлэхгүй)
  function safeNext(value) {
    return /^([a-z-]+\.html|admin)(\?[\w=&%.:-]*)?$|^my-courses\/vision-board$/i.test(value || '') ? value : 'minii-hicheel.html';
  }
  function loginUrl() {
    return 'nevtreh.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
  }
  // Худалдаж авах товч: сагстай холбогдсон бол сагсанд нэмнэ, үгүй бол сургалтын хуудас руу
  function buyButton(course, cls, label) {
    if (!course.cartId) return '<a class="' + cls + '" href="surgalt.html">' + label + '</a>';
    return '<button class="' + cls + '" type="button" data-cart-add="' + esc(course.cartId) + '" data-cart-open>' + label + '</button>';
  }
  // «2027.02.01 18:30» — Улаанбаатарын цагаар (UTC+8)
  function ubTime(iso) {
    var d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
    return d.getUTCFullYear() + '.' + pad(d.getUTCMonth() + 1) + '.' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  }
  function visionCard() {
    var a = DB.vision;
    if (!user || !a || (a.state !== 'active' && a.state !== 'expired')) return '';
    var expired = a.state === 'expired';
    return '<article class="l-course l-course-app">' +
      '<div class="l-course-media"><img src="' + VISION.image + '" alt="" width="900" height="1599" loading="lazy"></div>' +
      '<div class="l-course-body">' +
        '<div>' +
          '<p class="l-eyebrow">Апп · 1 сарын эрх</p>' +
          '<h3 class="l-h3 l-course-title">Vision Board 2027</h3>' +
          '<p class="l-course-sub">Хүслээ бичиж, мөрөөдлийн самбар, зорилгоо бүтээнэ.</p>' +
        '</div>' +
        '<p class="l-course-next">' + (expired ? '<strong class="l-expired">Эрх дууссан</strong> · ' : a.expires_at ? 'Эрх дуусах: ' : '') +
          (a.expires_at ? '<strong>' + ubTime(a.expires_at) + '</strong>' : a.admin ? 'Админ эрх' : '') + '</p>' +
        '<div class="l-course-actions">' +
          (expired
            ? '<button class="btn btn-primary" type="button" data-cart-add="' + VISION.slug + '" data-cart-open>Эрх сунгах</button>' +
              '<a class="l-link" href="' + VISION.url + '">Самбараа харах, татах</a>'
            : '<a class="btn btn-primary" href="' + VISION.url + '">Апп нээх ' + ICON.right + '</a>') +
        '</div>' +
      '</div>' +
    '</article>';
  }
  function loadError(box) {
    box.innerHTML =
      '<div class="l-empty" role="alert">' +
        '<p class="l-h3">Мэдээлэл ачаалахад алдаа гарлаа.</p>' +
        '<p class="l-muted">Интернэтээ шалгаад хуудсаа дахин ачаална уу.</p>' +
        '<p class="l-empty-actions"><button class="btn btn-primary" type="button" data-reload>Дахин ачаалах</button></p>' +
      '</div>';
    $('[data-reload]', box).addEventListener('click', function () { location.reload(); });
  }

  /* =========================================================
     1. Нэвтрэх / бүртгүүлэх / нууц үг сэргээх
     ========================================================= */
  function initAuth() {
    var params = new URLSearchParams(location.search);
    var next = safeNext(params.get('next'));
    var ROUTES = { '': 'login', '#nevtreh': 'login', '#burtguuleh': 'signup', '#sergeeh': 'forgot', '#shine-nuuts-ug': 'reset' };
    var views = $$('[data-auth-view]');

    function show(name, focus) {
      views.forEach(function (v) { v.hidden = v.getAttribute('data-auth-view') !== name; });
      var current = $('[data-auth-view="' + name + '"]');
      $$('.l-msg', current).forEach(function (m) { m.hidden = true; });
      if (focus) {
        var h = $('h1', current);
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
    }
    function route(focus) { show(ROUTES[location.hash] || 'login', focus); }
    window.addEventListener('hashchange', function () { route(true); });
    route(false);

    // Нууц үг харуулах/нуух
    $$('.l-pass-toggle').forEach(function (btn) {
      btn.innerHTML = ICON.eye;
      btn.addEventListener('click', function () {
        var input = btn.parentNode.querySelector('input');
        var on = input.type === 'password';
        input.type = on ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(on));
        btn.setAttribute('aria-label', on ? 'Нууц үгийг нуух' : 'Нууц үгийг харуулах');
      });
    });

    function fail(form, text, field) {
      var box = $('.l-msg-error', form);
      box.textContent = text;
      box.hidden = false;
      $$('[aria-invalid]', form).forEach(function (i) { i.removeAttribute('aria-invalid'); });
      if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
    }
    function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

    function sent(text) {
      $('[data-sent-text]').textContent = text;
      show('sent', true);
    }
    function info(text, kind) {
      var box = $('[data-auth-notice]');
      box.className = 'l-msg ' + (kind === 'error' ? 'l-msg-error' : 'l-msg-ok');
      box.textContent = text;
      box.hidden = !text;
    }

    // Имэйлийн холбоос буцаж ирэх хаяг: энэ хуудас (Supabase-ийн Redirect URLs жагсаалтад байх ёстой)
    var returnUrl = location.origin + location.pathname;

    // Supabase-ийн алдааг монгол хэлээр
    function authError(err) {
      var code = (err && (err.code || err.error_code)) || '';
      var msg = String((err && err.message) || '');
      if (code === 'invalid_credentials' || /invalid login/i.test(msg)) return 'Имэйл эсвэл нууц үг буруу байна.';
      if (code === 'email_not_confirmed' || /not confirmed/i.test(msg)) return 'Имэйл хаягаа баталгаажуулаагүй байна. Бид таны имэйл рүү илгээсэн холбоос дээр дарна уу.';
      if (/rate limit|over_.*rate/i.test(code + msg)) return 'Хэт олон удаа оролдлоо. Хэсэг хүлээгээд дахин оролдоно уу.';
      if (code === 'weak_password' || /password should/i.test(msg)) return 'Нууц үг хэт сул байна. Илүү урт, үсэг тоо холилдсон нууц үг сонгоно уу.';
      if (code === 'same_password') return 'Шинэ нууц үг өмнөхөөсөө өөр байх ёстой.';
      if (code === 'user_already_exists') return 'Энэ имэйлээр бүртгэл үүссэн байна. Нэвтэрнэ үү.';
      if (code === 'email_address_invalid') return 'Энэ имэйл хаяг хүчингүй байна. Өөр хаяг оруулна уу.';
      if (code === 'email_address_not_authorized') return 'Одоогоор энэ хаяг руу имэйл илгээх боломжгүй байна. Бидэнтэй утсаар холбогдоно уу.';
      if (code === 'signup_disabled') return 'Шинэ бүртгэл түр хаалттай байна.';
      if (code === 'otp_expired' || /token|link|otp/i.test(msg) && /expired|invalid/i.test(msg)) return 'Холбоосны хугацаа дууссан эсвэл хүчингүй байна. Дахин илгээнэ үү.';
      if (/fetch|network/i.test(msg)) return 'Сүлжээний алдаа гарлаа. Интернэтээ шалгаад дахин оролдоно уу.';
      return 'Алдаа гарлаа. Дахин оролдоно уу.';
    }

    if (!sb) {
      info('Нэвтрэх систем ачаалагдсангүй. Хуудсаа дахин ачаалж үзнэ үү.', 'error');
      return;
    }

    // --- Имэйлийн холбоосоор буцаж ирэх ---
    // a) Манай загвар: ?token_hash=...&type=email|recovery (өөр төхөөрөмж дээр ч ажиллана)
    // b) Supabase-ийн өгөгдмөл загвар: #access_token=...&type=recovery (supabase-js өөрөө уншина)
    // c) Алдаа: #error=...&error_code=otp_expired
    var tokenHash = params.get('token_hash');
    var linkType = params.get('type');
    var hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
    var recovering = linkType === 'recovery' || hashParams.get('type') === 'recovery';

    sb.auth.onAuthStateChange(function (event) {
      if (event === 'PASSWORD_RECOVERY') { recovering = true; location.hash = '#shine-nuuts-ug'; }
    });

    if (hashParams.get('error')) {
      var desc = hashParams.get('error_code') === 'otp_expired' ? { code: 'otp_expired' } : { message: hashParams.get('error_description') || '' };
      history.replaceState(null, '', location.pathname + location.search);
      route(false);
      info(authError(desc), 'error');
    }

    if (tokenHash && (linkType === 'email' || linkType === 'signup' || linkType === 'recovery')) {
      info('Шалгаж байна…');
      sb.auth.verifyOtp({ token_hash: tokenHash, type: linkType === 'signup' ? 'email' : linkType }).then(function (r) {
        history.replaceState(null, '', location.pathname + (linkType === 'recovery' ? '#shine-nuuts-ug' : ''));
        if (r.error) {
          location.hash = linkType === 'recovery' ? '#sergeeh' : '#nevtreh';
          route(false);
          return info(authError(r.error), 'error');
        }
        info('');
        if (linkType === 'recovery') { route(true); return; }
        // Бүртгэл баталгаажлаа: шууд нэвтэрсэн байна
        location.replace('minii-hicheel.html');
      });
    } else if (!recovering) {
      // Аль хэдийн нэвтэрсэн бол нэвтрэх хуудас хэрэггүй
      sb.auth.getSession().then(function (r) {
        if (r.data.session && !recovering && (ROUTES[location.hash] || 'login') !== 'reset') location.replace(next);
      });
    }

    function busy(form, on) {
      var btn = $('button[type="submit"]', form);
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.disabled = on;
      btn.textContent = on ? 'Түр хүлээнэ үү…' : btn.dataset.label;
    }

    $$('form[data-auth-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var kind = form.getAttribute('data-auth-form');
        var f = form.elements;
        var email = f.email ? f.email.value.trim() : '';

        if (f.email && !emailOk(email)) return fail(form, 'Имэйл хаягаа зөв бичнэ үү.', f.email);
        if (kind === 'signup' && !f.name.value.trim()) return fail(form, 'Нэрээ бичнэ үү.', f.name);
        if (f.password && !f.password.value) return fail(form, 'Нууц үгээ бичнэ үү.', f.password);
        if ((kind === 'signup' || kind === 'reset') && f.password.value.length < 8) {
          return fail(form, 'Нууц үг дор хаяж 8 тэмдэгттэй байна.', f.password);
        }
        if (kind === 'reset' && f.password.value !== f.password2.value) {
          return fail(form, 'Хоёр нууц үг таарахгүй байна.', f.password2);
        }
        $('.l-msg-error', form).hidden = true;
        info('');
        busy(form, true);

        var req;
        if (kind === 'login') {
          req = sb.auth.signInWithPassword({ email: email, password: f.password.value });
        } else if (kind === 'signup') {
          req = sb.auth.signUp({
            email: email,
            password: f.password.value,
            options: { data: { name: f.name.value.trim().slice(0, 60) }, emailRedirectTo: returnUrl }
          });
        } else if (kind === 'forgot') {
          req = sb.auth.resetPasswordForEmail(email, { redirectTo: returnUrl });
        } else {
          req = sb.auth.updateUser({ password: f.password.value });
        }

        req.then(function (r) {
          busy(form, false);
          if (r.error) {
            if (kind === 'reset' && /session/i.test(String(r.error.message))) {
              return fail(form, 'Холбоосны хугацаа дууссан байна. Нууц үг сэргээх холбоосыг дахин авна уу.');
            }
            return fail(form, authError(r.error));
          }
          if (kind === 'login') {
            location.href = next;
          } else if (kind === 'signup') {
            // Имэйл баталгаажуулалт унтраалттай бол шууд session ирнэ
            if (r.data.session) { location.href = next; return; }
            sent('Бүртгэлээ баталгаажуулах холбоосыг ' + email + ' хаяг руу илгээлээ. Имэйлээ нээж, холбоос дээр дарна уу.');
          } else if (kind === 'forgot') {
            // Бүртгэлтэй эсэхийг задруулахгүйн тулд үргэлж ижил хариу
            sent('Хэрэв ' + email + ' хаягаар бүртгэл байгаа бол нууц үг шинэчлэх холбоос илгээгдлээ.');
          } else {
            $('.l-msg-ok', form).hidden = false;
            setTimeout(function () { location.replace('minii-hicheel.html'); }, 1400);
          }
        }, function (err) {
          busy(form, false);
          fail(form, authError(err));
        });
      });
    });
  }

  /* =========================================================
     2. Миний хичээл
     ========================================================= */
  function initCourses() {
    var account = $('[data-account]');
    if (user) {
      account.hidden = false;
      $('[data-account-mail]').textContent = user.email;
      $('[data-logout]').addEventListener('click', function () {
        var btn = this;
        btn.disabled = true;
        sb.auth.signOut().then(function () { location.reload(); }, function () { location.reload(); });
      });
    }

    var owned = DB.courses.filter(owns);
    var others = DB.courses.filter(function (c) { return !owns(c); });

    var ownedBox = $('[data-owned]');
    var vision = visionCard();
    $('[data-owned-count]').textContent = owned.length ? owned.length + ' сургалт' : '';
    if (!user) {
      ownedBox.innerHTML =
        '<div class="l-empty">' +
          '<p class="l-h3">Худалдаж авсан сургалтаа үзэхийн тулд нэвтэрнэ үү.</p>' +
          '<p class="l-muted">Сургалт худалдаж авсан имэйл хаягаараа нэвтэрнэ.</p>' +
          '<p class="l-empty-actions">' +
            '<a class="btn btn-primary" href="nevtreh.html">Нэвтрэх</a>' +
            '<a class="btn btn-outline l-btn-line" href="nevtreh.html#burtguuleh">Бүртгүүлэх</a>' +
          '</p>' +
        '</div>';
    } else if (!owned.length && !vision) {
      ownedBox.innerHTML =
        '<div class="l-empty">' +
          '<p class="l-h3">Танд худалдаж авсан сургалт одоогоор алга.</p>' +
          '<p class="l-muted">Доорх сургалтуудаас сонгоод худалдаж авснаар энд харагдана.</p>' +
        '</div>';
    } else {
      ownedBox.innerHTML = vision + owned.map(function (c) {
        var p = progressOf(c);
        var next = c.modules.length ? resumeLesson(c) : null;
        return '<article class="l-course">' +
          '<div class="l-course-media"><img src="' + esc(c.image) + '" alt="" width="1672" height="941" loading="lazy"></div>' +
          '<div class="l-course-body">' +
            '<div>' +
              '<p class="l-eyebrow">' + esc(c.meta) + '</p>' +
              '<h3 class="l-h3 l-course-title">' + esc(c.title) + '</h3>' +
              '<p class="l-course-sub">' + esc(c.subtitle) + '</p>' +
            '</div>' +
            '<div class="l-progress">' +
              '<p class="l-progress-text"><span>' + p.done + ' / ' + p.total + ' хичээл үзсэн</span><strong>' + p.pct + '%</strong></p>' +
              '<div class="l-bar" role="progressbar" aria-label="' + esc(c.title) + ': явц" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p.pct + '" style="--pct:' + p.pct + '"><span></span></div>' +
            '</div>' +
            (next
              ? '<p class="l-course-next">' + (p.done ? 'Үргэлжлүүлэх: ' : 'Эхлэх: ') +
                  '<strong>' + next.module.num + '-р өдөр · ' + esc(next.lesson.title) + '</strong></p>'
              : '<p class="l-course-next">Хичээлүүд удахгүй нэмэгдэнэ.</p>') +
            '<div class="l-course-actions">' +
              (next ? '<a class="btn btn-primary" href="' + lessonUrl(c, next.lesson.id) + '">Үзэх ' + ICON.right + '</a>' : '') +
              '<a class="l-link" href="surgalt.html">Сургалтын тухай</a>' +
            '</div>' +
          '</div>' +
        '</article>';
      }).join('');
    }

    var otherBox = $('[data-others]');
    if (!others.length) {
      otherBox.innerHTML =
        '<div class="l-empty">' +
          '<p class="l-h3">Одоогоор өөр сургалт алга.</p>' +
          '<p class="l-muted">Шинэ сургалт нэмэгдэхэд энд харагдана.</p>' +
        '</div>';
    } else {
      otherBox.innerHTML = others.map(function (c) {
        // Нэвтрээгүй бол эхлээд нэвтэрнэ (эрх нь бүртгэлд холбогдоно)
        var buy = !user
          ? '<a class="btn btn-primary" href="nevtreh.html?next=minii-hicheel.html">Худалдаж авах</a>'
          : buyButton(c, 'btn btn-primary', 'Худалдаж авах');
        return '<article class="l-offer">' +
          '<div class="l-offer-img"><img src="' + esc(c.image) + '" alt="" width="1672" height="941" loading="lazy"></div>' +
          '<div>' +
            '<h3 class="l-h3">' + esc(c.title) + '</h3>' +
            '<p class="l-offer-meta">' + esc(c.subtitle) + ' · ' + esc(c.meta) + '</p>' +
            '<a class="l-link" href="surgalt.html">Дэлгэрэнгүй</a>' +
          '</div>' +
          '<div class="l-offer-side">' +
            '<p class="l-price">' + money(c.price) + '</p>' + buy +
          '</div>' +
        '</article>';
      }).join('');
    }
  }

  /* =========================================================
     3. Хичээл үзэх
     ========================================================= */
  function initLesson() {
    var params = new URLSearchParams(location.search);
    var stage = $('[data-stage]');
    var course = DB.courses.filter(function (c) { return c.slug === params.get('c'); })[0] || DB.courses[0];
    if (!course || !course.modules.length) {
      stage.innerHTML =
        '<div class="l-empty">' +
          '<p class="l-h3">Хичээл олдсонгүй.</p>' +
          '<p class="l-muted"><a class="l-link" href="minii-hicheel.html">Миний хичээл</a> хуудас руу буцна уу.</p>' +
        '</div>';
      return;
    }
    var all = flatten(course);
    function find(id) {
      for (var i = 0; i < all.length; i++) if (all[i].lesson.id === id) return i;
      return -1;
    }
    var index = find(params.get('l'));
    if (index === -1) {
      index = find(resumeLesson(course).lesson.id);
      history.replaceState(null, '', lessonUrl(course, all[index].lesson.id));
    }
    var cur = all[index];
    var lesson = cur.lesson;
    var mod = cur.module;
    function canView(l) { return owns(course) || (!!user && l.preview); }
    var locked = !canView(lesson);

    // Сүүлд нээсэн хичээлийг тэмдэглэнэ (дараа нь эндээс үргэлжилнэ)
    if (!locked) {
      var now = Date.now();
      DB.progress[lesson.id] = Object.assign({ done: false }, DB.progress[lesson.id], { seen: now });
      saveProgress(lesson.id, { last_seen_at: new Date(now).toISOString() }).catch(function () { /* дараагийн удаа */ });
    }
    document.title = lesson.title + ' · ' + course.title + ' · Энержи сэтгэл зүйн төв';

    $('[data-crumb-course]').textContent = course.title;
    $('[data-crumb-course]').href = 'surgalt.html';

    /* --- Гарчиг ба видео/дадлага --- */
    var kicker = mod.num + '-р өдөр' + (lesson.duration ? ' · ' + minutes(lesson) : '');
    var poster = '<img src="' + esc(course.image) + '" alt="" width="1672" height="941">';
    var html =
      '<p class="l-eyebrow">' + esc(kicker) + '</p>' +
      '<h1 class="l-title">' + esc(lesson.title) + '</h1>';

    if (locked) {
      html +=
        '<div class="l-video is-locked">' + poster +
          '<div class="l-video-center">' +
            '<span class="l-video-lock">' + ICON.lock + '</span>' +
            '<p class="l-video-title">' + (!user ? 'Хичээл үзэхийн тулд нэвтэрнэ үү' : 'Энэ хичээл түгжээтэй байна') + '</p>' +
            '<p class="l-video-note">' + (!user
              ? 'Сургалт худалдаж авсан имэйл хаягаараа нэвтэрнэ.'
              : 'Сургалтыг худалдаж авснаар бүх хичээл нээгдэнэ.') + '</p>' +
            (!user
              ? '<a class="btn btn-light" href="' + esc(loginUrl()) + '">Нэвтрэх</a>'
              : buyButton(course, 'btn btn-light', 'Худалдаж авах · ' + money(course.price))) +
          '</div>' +
        '</div>';
    } else if (lesson.type === 'video') {
      html += '<div class="l-video" data-video>' + poster + '</div>';
    }
    if (!locked) html += '<div class="l-extra" data-extra></div>';

    var prev = all[index - 1];
    var next = all[index + 1];
    html +=
      '<div class="l-actions' + (locked ? ' is-locked' : '') + '">' +
        navBtn(prev, 'Өмнөх', ICON.left, true) +
        (locked ? '' :
          '<button class="btn btn-primary l-done-btn" type="button" data-done></button>') +
        navBtn(next, 'Дараах', ICON.right, false) +
      '</div>' +
      '<p class="l-msg l-msg-error" data-done-error role="alert" hidden></p>';
    stage.innerHTML = html;

    function navBtn(target, label, icon, before) {
      var inner = before ? icon + label : label + icon;
      if (!target) return '<a class="btn btn-outline l-btn-line l-nav-btn" aria-disabled="true">' + inner + '</a>';
      return '<a class="btn btn-outline l-btn-line l-nav-btn" href="' + lessonUrl(course, target.lesson.id) + '" ' +
        'aria-label="' + label + ': ' + esc(target.lesson.title) + '">' + inner + '</a>';
    }

    /* --- Видео: сервер эрх шалгаад хугацаатай холбоос өгнө --- */
    function videoMessage(text, action) {
      var box = $('[data-video]');
      box.classList.remove('is-playing');
      box.innerHTML = poster +
        '<div class="l-video-center">' +
          '<span class="l-play">' + ICON.play + '</span>' +
          '<p class="l-video-note" role="status">' + text + '</p>' + (action || '') +
        '</div>';
    }
    function loadVideo() {
      videoMessage('Видео ачаалж байна…');
      sb.auth.getSession().then(function (r) {
        var token = r.data.session && r.data.session.access_token;
        if (!token) return { status: 401, body: {} };
        return fetch('/api/lesson-video?lesson=' + encodeURIComponent(lesson.id), {
          headers: { Authorization: 'Bearer ' + token },
          cache: 'no-store'
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            return { status: res.status, body: body || {} };
          });
        });
      }).then(function (r) {
        var url = r.body.url;
        if (r.status === 200 && /^https:\/\/player\.mediadelivery\.net\/embed\//.test(url || '')) {
          var box = $('[data-video]');
          box.classList.add('is-playing');
          box.innerHTML = '<iframe src="' + esc(url) + '" title="' + esc('Видео: ' + lesson.title) + '" ' +
            'allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        } else if (r.status === 404) {
          videoMessage('Энэ хичээлийн видео удахгүй нэмэгдэнэ.');
        } else if (r.status === 503) {
          videoMessage('Видео тоглуулагч одоогоор тохируулагдаагүй байна.');
        } else if (r.status === 401) {
          videoMessage('Нэвтрэх хугацаа дууссан байна.', '<a class="btn btn-light" href="' + esc(loginUrl()) + '">Дахин нэвтрэх</a>');
        } else if (r.status === 403) {
          videoMessage('Энэ хичээлийг үзэх эрх алга.');
        } else {
          throw new Error('video ' + r.status);
        }
      }).catch(function () {
        videoMessage('Видео ачаалахад алдаа гарлаа.', '<button class="btn btn-light" type="button" data-video-retry>Дахин оролдох</button>');
        $('[data-video-retry]').addEventListener('click', loadVideo);
      });
    }
    if (!locked && lesson.type === 'video') loadVideo();

    /* --- Үзэж дууслаа --- */
    var doneBtn = $('[data-done]');
    var doneError = $('[data-done-error]');
    function paintDone() {
      if (!doneBtn) return;
      var d = isDone(lesson.id);
      doneBtn.classList.toggle('is-done', d);
      doneBtn.setAttribute('aria-pressed', String(d));
      doneBtn.innerHTML = d ? ICON.check + 'Үзсэн' : 'Үзэж дууслаа';
    }
    if (doneBtn) {
      paintDone();
      doneBtn.addEventListener('click', function () {
        var d = !isDone(lesson.id);
        doneBtn.disabled = true;
        doneError.hidden = true;
        saveProgress(lesson.id, { completed_at: d ? new Date().toISOString() : null }).then(function () {
          DB.progress[lesson.id] = Object.assign({ seen: Date.now() }, DB.progress[lesson.id], { done: d });
          paintDone();
          renderSide();
        }, function () {
          doneError.textContent = 'Хадгалж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.';
          doneError.hidden = false;
        }).then(function () { doneBtn.disabled = false; });
      });
    }

    /* --- Хажуугийн цэс --- */
    function renderSide() {
      var p = progressOf(course);
      var side = $('[data-side]');
      var openNums = $$('.l-mod[open]', side).map(function (d) { return d.getAttribute('data-mod'); });
      var first = !side.childElementCount;

      side.innerHTML =
        '<div class="l-side-head">' +
          '<p class="l-side-title">' + esc(course.title) + '</p>' +
          '<div class="l-progress">' +
            '<p class="l-progress-text"><span>' + p.done + ' / ' + p.total + ' хичээл</span><strong>' + p.pct + '%</strong></p>' +
            '<div class="l-bar" role="progressbar" aria-label="Сургалтын явц" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p.pct + '" style="--pct:' + p.pct + '"><span></span></div>' +
          '</div>' +
        '</div>' +
        course.modules.map(function (m) {
          var doneCount = m.lessons.filter(function (l) { return isDone(l.id); }).length;
          var isOpen = first ? m === mod : openNums.indexOf(String(m.num)) !== -1;
          return '<details class="l-mod' + (doneCount === m.lessons.length ? ' is-complete' : '') + '" data-mod="' + m.num + '"' + (isOpen ? ' open' : '') + '>' +
            '<summary>' +
              '<span class="l-mod-num" aria-hidden="true">' + pad(m.num) + '</span>' +
              '<span class="l-mod-name">' + m.num + '-р өдөр<small>' + esc(m.title) + '</small></span>' +
              '<span class="l-mod-count">' + doneCount + '/' + m.lessons.length + '</span>' +
              ICON.chev +
            '</summary>' +
            '<ol class="l-lessons">' +
              m.lessons.map(function (l) {
                var d = isDone(l.id);
                var lk = !canView(l);
                var status = lk ? 'түгжээтэй' : d ? 'үзсэн' : 'үзээгүй';
                var type = l.type === 'practice' ? 'Асуулт, тэмдэглэл' : minutes(l);
                return '<li><a class="l-lesson' + (d ? ' is-done' : '') + (lk ? ' is-locked' : '') + '" href="' + lessonUrl(course, l.id) + '"' +
                  (l === lesson ? ' aria-current="page"' : '') + '>' +
                  '<span class="l-tick" aria-hidden="true">' + (lk ? ICON.lock : d ? ICON.check : '') + '</span>' +
                  '<span>' + esc(l.title) +
                    (type ? '<span class="l-lesson-type">' + esc(type) + '</span>' : '') +
                    '<span class="sr-only"> (' + status + ')</span>' +
                  '</span>' +
                '</a></li>';
              }).join('') +
            '</ol>' +
          '</details>';
        }).join('');
    }
    renderSide();

    /* --- Тайлбар, өдрийн хичээлүүд, материал --- */
    // content: undefined = ачаалж байна, null = үзэх эрхгүй/алдаа
    function renderInfo(content) {
      var html = '';
      if (!locked) {
        html += '<section class="l-block" aria-labelledby="about-title">' +
          '<h2 class="l-h2" id="about-title">Хичээлийн тухай</h2>' +
          (content === undefined ? '<p class="l-muted">Ачаалж байна…</p>'
            : content && content.description ? '<div class="l-lead l-prose">' + paragraphs(content.description) + '</div>'
            : '<p class="l-lead l-placeholder">Хичээлийн тайлбар нэмэгдээгүй байна.</p>') +
        '</section>';
      }
      html += '<section class="l-block" aria-labelledby="day-title">' +
        '<h2 class="l-h2" id="day-title">' + mod.num + '-р өдөр: ' + esc(mod.title) + '</h2>' +
        '<div class="l-day">' +
          (mod.summary ? paragraphs(mod.summary) : '') +
          '<ul class="l-day-list">' + mod.lessons.map(function (l) {
            return '<li>' + esc(l.title) + (l.duration ? ' · ' + minutes(l) : '') + '</li>';
          }).join('') + '</ul>' +
        '</div>' +
      '</section>';
      if (!locked && content !== undefined) {
        var files = ((content && content.attachments) || []).filter(function (a) {
          return a && typeof a.title === 'string' && /^https:\/\//.test(a.url || '');
        });
        html += '<section class="l-block" aria-labelledby="files-title">' +
          '<h2 class="l-h2" id="files-title">Татах материал</h2>' +
          (files.length
            ? '<div class="l-files">' + files.map(function (a) {
                return '<a class="l-file" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + ICON.file + '<span>' + esc(a.title) + '</span></a>';
              }).join('') + '</div>'
            : '<div class="l-empty"><p class="l-muted">Энэ хичээлд татах материал нэмэгдээгүй байна.</p></div>') +
        '</section>';
      }
      $('[data-info]').innerHTML = html;
    }
    renderInfo(locked ? null : undefined);
    if (locked) return;

    /* --- Агуулга, асуулт, хариулт (RLS: зөвхөн эрхтэй хүн уншина) --- */
    var extra = $('[data-extra]');
    Promise.all([
      q(sb.from('lesson_content').select('description,questions,attachments').eq('lesson_id', lesson.id).maybeSingle()),
      q(sb.from('answers').select('data').eq('lesson_id', lesson.id).eq('user_id', user.id).maybeSingle())
    ]).then(function (r) {
      var content = r[0] || { description: '', questions: [], attachments: [] };
      renderInfo(content);
      renderQuestions(extra, content.questions, (r[1] && r[1].data) || {});
    }, function () {
      renderInfo(null);
      extra.innerHTML = '<p class="l-msg l-msg-error" role="alert">Хичээлийн агуулгыг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>';
    });

    function renderQuestions(box, questions, saved) {
      var qs = (Array.isArray(questions) ? questions : []).filter(function (x) {
        return x && /^[\w-]{1,40}$/.test(x.id || '') && typeof x.label === 'string' &&
          (x.type === 'text' || (x.type === 'choice' && Array.isArray(x.options)));
      });
      if (!qs.length) {
        box.innerHTML = lesson.type === 'practice'
          ? '<div class="l-practice"><p class="l-lead l-placeholder">Асуултуудыг удахгүй нэмнэ.</p></div>'
          : '';
        return;
      }
      var n = 0;
      box.innerHTML = '<form class="l-practice" data-practice>' +
        qs.map(function (x) {
          var num = x.id === 'note' ? 'ТЭМДЭГЛЭЛ' : 'АСУУЛТ ' + (++n);
          var name = 'a-' + x.id;
          if (x.type === 'choice') {
            return '<fieldset class="l-q"><legend class="l-q-num">' + num + '</legend>' +
              '<p class="l-q-text">' + esc(x.label) + '</p>' +
              '<div>' + x.options.map(function (o) {
                return '<label class="l-choice"><input type="radio" name="' + esc(name) + '" value="' + esc(o) + '"' +
                  (saved[x.id] === String(o) ? ' checked' : '') + '> ' + esc(o) + '</label>';
              }).join('') + '</div>' +
            '</fieldset>';
          }
          return '<label class="l-q l-field"><span class="l-q-num">' + num + '</span>' +
            '<span class="l-q-text">' + esc(x.label) + '</span>' +
            '<textarea class="l-textarea" name="' + esc(name) + '" rows="4" maxlength="4000">' + esc(saved[x.id]) + '</textarea></label>';
        }).join('') +
        '<div class="l-practice-foot">' +
          '<button class="btn btn-primary" type="submit">Хадгалах</button>' +
          '<span class="l-saved" data-saved aria-live="polite"></span>' +
        '</div>' +
      '</form>';

      var form = $('[data-practice]', box);
      var status = $('[data-saved]', form);
      var timer;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {};
        new FormData(form).forEach(function (v, k) {
          if (k.indexOf('a-') === 0) data[k.slice(2)] = String(v).slice(0, 4000);
        });
        var btn = $('button[type="submit"]', form);
        btn.disabled = true;
        clearTimeout(timer);
        status.classList.remove('is-error');
        status.textContent = 'Хадгалж байна…';
        q(sb.from('answers').upsert(
          { user_id: user.id, lesson_id: lesson.id, data: data },
          { onConflict: 'user_id,lesson_id' }
        )).then(function () {
          status.textContent = 'Хадгалагдлаа ✓';
          timer = setTimeout(function () { status.textContent = ''; }, 2500);
        }, function () {
          status.classList.add('is-error');
          status.textContent = 'Хадгалж чадсангүй. Дахин оролдоно уу.';
        }).then(function () { btn.disabled = false; });
      });
    }
  }

  if (page === 'auth') { initAuth(); return; }

  // Session-ийг (хөтчид хадгалагдсан) уншаад Supabase-аас өгөгдлөө авч хуудсыг зурна.
  function start(session) {
    user = session ? session.user : null;
    var box = page === 'courses' ? $('[data-owned]') : $('[data-stage]');
    function finish() { document.body.removeAttribute('aria-busy'); }
    if (!sb) { loadError(box); finish(); return; }
    loadAll().then(function () {
      if (page === 'courses') initCourses();
      else if (page === 'lesson') initLesson();
    }).catch(function (err) {
      console.error('learn', err);
      loadError(box);
    }).then(finish);
  }
  document.body.setAttribute('aria-busy', 'true');
  if (!sb) { start(null); return; }
  sb.auth.getSession().then(function (r) { start(r.data.session); }, function () { start(null); });

  // Өөр табаас гарсан бол хуудсыг шинэчилнэ
  sb.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT' && user) location.reload();
  });
})();

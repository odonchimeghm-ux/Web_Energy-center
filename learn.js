// "Миний хичээл" хэсгийн хуудсууд: nevtreh.html, minii-hicheel.html, hicheel.html
// <body data-page="auth|courses|lesson">-оор аль хуудас болохыг тодорхойлно.
//
// Хэрэглэгчийн төлөв (role):
//   guest  — нэвтрээгүй           (2-р шат: Supabase Auth-ийн жинхэнэ session)
//   buyer  — нэвтэрсэн, эрхгүй
//   owner  — сургалтын эрхтэй
// 2-р шат: нэвтрэлт жинхэнэ. Харин худалдаж авсан эсэх, явц, хариулт нь 3-р шат хүртэл
// ЖИШЭЭ (localStorage) — нэвтэрсэн үед "Дизайны жишээ" мөрөөр buyer/owner-ийг сэлгэнэ.
//
// learn-config.js, vendor/supabase-*.js-ийн дараа, site.js-ээс ӨМНӨ ачаална.
(function () {
  'use strict';

  var DATA = window.LEARN_DEMO;
  var page = document.body.getAttribute('data-page');
  if (!DATA || !page) return;

  var KEY = 'energy-learn-demo-v1';
  var CFG = window.LEARN_CONFIG || {};
  var sb = window.supabase && CFG.supabaseUrl
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true }
      })
    : null;
  var user = null; // нэвтэрсэн хэрэглэгч (Supabase)

  /* ---------- Төлөв (3-р шат хүртэл жишээ) ---------- */
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        demoOwned: s.demoOwned !== false,
        done: s.done && typeof s.done === 'object' ? s.done : {},
        last: typeof s.last === 'string' ? s.last : '',
        answers: s.answers && typeof s.answers === 'object' ? s.answers : {}
      };
    } catch (e) {
      return { demoOwned: true, done: {}, last: '', answers: {} };
    }
  }
  var state = load();
  state.role = 'guest';
  function save() {
    var copy = { demoOwned: state.demoOwned, done: state.done, last: state.last, answers: state.answers };
    try { localStorage.setItem(KEY, JSON.stringify(copy)); } catch (e) { /* хувийн горим */ }
  }

  /* ---------- Туслах ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return n.toLocaleString('en-US') + '₮'; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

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

  /* ---------- Сургалтын бүтэц ---------- */
  function flatten(course) {
    var list = [];
    course.modules.forEach(function (m) {
      m.lessons.forEach(function (l) { list.push({ lesson: l, module: m }); });
    });
    return list;
  }
  function progressOf(course) {
    var videos = flatten(course).filter(function (x) { return x.lesson.type === 'video'; });
    var done = videos.filter(function (x) { return state.done[course.id + ':' + x.lesson.id]; }).length;
    return { done: done, total: videos.length, pct: videos.length ? Math.round(done / videos.length * 100) : 0 };
  }
  function isDone(course, lessonId) { return !!state.done[course.id + ':' + lessonId]; }
  // Зогссон хичээл: сүүлд нээсэн, эс бөгөөс эхний үзээгүй хичээл
  function resumeLesson(course) {
    var all = flatten(course);
    for (var i = 0; i < all.length; i++) if (all[i].lesson.id === state.last) return all[i];
    for (var j = 0; j < all.length; j++) if (!isDone(course, all[j].lesson.id)) return all[j];
    return all[0];
  }
  function owns() { return state.role === 'owner'; }
  function lessonUrl(course, lessonId) {
    return 'hicheel.html?c=' + encodeURIComponent(course.id) + '&l=' + encodeURIComponent(lessonId);
  }
  // Нэвтэрсний дараа буцах хуудас: зөвхөн энэ сайтын хуудас (гадагш үсрүүлэхгүй)
  function safeNext(value) {
    return /^[a-z-]+\.html(\?[\w=&%.:-]*)?$/i.test(value || '') ? value : 'minii-hicheel.html';
  }
  function loginUrl() {
    return 'nevtreh.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
  }

  /* ---------- Дизайны жишээ: худалдаж авсан эсэх (3-р шатанд хасна) ---------- */
  function demoBar() {
    if (!user) return;
    var bar = document.createElement('div');
    bar.className = 'container l-demo';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Дизайны жишээ: сургалтын эрх');
    bar.innerHTML =
      '<span class="l-demo-label">Дизайны жишээ (3-р шат хүртэл):</span>' +
      '<span class="l-demo-opts">' +
        '<button type="button" data-owned="0">Худалдаж аваагүй</button>' +
        '<button type="button" data-owned="1">Худалдаж авсан</button>' +
      '</span>';
    $$('button', bar).forEach(function (b) {
      var v = b.getAttribute('data-owned') === '1';
      b.setAttribute('aria-pressed', String(v === state.demoOwned));
      b.addEventListener('click', function () {
        state.demoOwned = v;
        save();
        location.reload();
      });
    });
    var main = document.getElementById('main');
    main.insertBefore(bar, main.firstChild);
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

    var owned = DATA.courses.filter(function () { return owns(); });
    var others = DATA.courses.filter(function () { return !owns(); });

    var ownedBox = $('[data-owned]');
    $('[data-owned-count]').textContent = owned.length ? owned.length + ' сургалт' : '';
    if (state.role === 'guest') {
      ownedBox.innerHTML =
        '<div class="l-empty">' +
          '<p class="l-h3">Худалдаж авсан сургалтаа үзэхийн тулд нэвтэрнэ үү.</p>' +
          '<p class="l-muted">Сургалт худалдаж авсан имэйл хаягаараа нэвтэрнэ.</p>' +
          '<p class="l-empty-actions">' +
            '<a class="btn btn-primary" href="nevtreh.html">Нэвтрэх</a>' +
            '<a class="btn btn-outline l-btn-line" href="nevtreh.html#burtguuleh">Бүртгүүлэх</a>' +
          '</p>' +
        '</div>';
    } else if (!owned.length) {
      ownedBox.innerHTML =
        '<div class="l-empty">' +
          '<p class="l-h3">Танд худалдаж авсан сургалт одоогоор алга.</p>' +
          '<p class="l-muted">Доорх сургалтуудаас сонгоод худалдаж авснаар энд харагдана.</p>' +
        '</div>';
    } else {
      ownedBox.innerHTML = owned.map(function (c) {
        var p = progressOf(c);
        var next = resumeLesson(c);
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
            '<p class="l-course-next">' + (p.done ? 'Үргэлжлүүлэх: ' : 'Эхлэх: ') +
              '<strong>' + next.module.num + '-р өдөр · ' + esc(next.lesson.title) + '</strong></p>' +
            '<div class="l-course-actions">' +
              '<a class="btn btn-primary" href="' + lessonUrl(c, next.lesson.id) + '">Үзэх ' + ICON.right + '</a>' +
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
        var buy = state.role === 'guest'
          ? '<a class="btn btn-primary" href="nevtreh.html?next=minii-hicheel.html">Худалдаж авах</a>'
          : '<button class="btn btn-primary" type="button" data-cart-add="' + esc(c.cartId) + '" data-cart-open>Худалдаж авах</button>';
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
    var course = DATA.courses.filter(function (c) { return c.id === params.get('c'); })[0] || DATA.courses[0];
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
    var locked = !owns();

    if (!locked) { state.last = lesson.id; save(); }
    document.title = lesson.title + ' · ' + course.title + ' · Энержи сэтгэл зүйн төв';

    $('[data-crumb-course]').textContent = course.title;
    $('[data-crumb-course]').href = 'surgalt.html';

    /* --- Гарчиг ба видео/дадлага --- */
    var stage = $('[data-stage]');
    var kicker = mod.num + '-р өдөр · ' + mod.label;
    var html =
      '<p class="l-eyebrow">' + esc(kicker) + '</p>' +
      '<h1 class="l-title">' + esc(lesson.title) + '</h1>';

    if (locked) {
      var guest = state.role === 'guest';
      html +=
        '<div class="l-video is-locked">' +
          '<img src="' + esc(course.image) + '" alt="" width="1672" height="941">' +
          '<div class="l-video-center">' +
            '<span class="l-video-lock">' + ICON.lock + '</span>' +
            '<p class="l-video-title">' + (guest ? 'Хичээл үзэхийн тулд нэвтэрнэ үү' : 'Энэ хичээл түгжээтэй байна') + '</p>' +
            '<p class="l-video-note">' + (guest
              ? 'Сургалт худалдаж авсан имэйл хаягаараа нэвтэрнэ.'
              : 'Сургалтыг худалдаж авснаар бүх хичээл нээгдэнэ.') + '</p>' +
            (guest
              ? '<a class="btn btn-light" href="' + esc(loginUrl()) + '">Нэвтрэх</a>'
              : '<button class="btn btn-light" type="button" data-cart-add="' + esc(course.cartId) + '" data-cart-open>Худалдаж авах · ' + money(course.price) + '</button>') +
          '</div>' +
        '</div>';
    } else if (lesson.type === 'practice') {
      html += practiceForm(course, lesson);
    } else {
      html +=
        '<div class="l-video">' +
          '<img src="' + esc(course.image) + '" alt="" width="1672" height="941">' +
          '<div class="l-video-center">' +
            '<span class="l-play">' + ICON.play + '</span>' +
            '<p class="l-video-note">Видео энд тоглоно.<br>(3-р шатанд Bunny Stream / Vimeo-оос холбогдоно)</p>' +
          '</div>' +
        '</div>';
    }

    var prev = all[index - 1];
    var next = all[index + 1];
    html +=
      '<div class="l-actions' + (locked ? ' is-locked' : '') + '">' +
        navBtn(prev, 'Өмнөх', ICON.left, true) +
        (locked ? '' :
          '<button class="btn btn-primary l-done-btn" type="button" data-done></button>') +
        navBtn(next, 'Дараах', ICON.right, false) +
      '</div>';
    stage.innerHTML = html;

    function navBtn(target, label, icon, before) {
      var inner = before ? icon + label : label + icon;
      if (!target) return '<a class="btn btn-outline l-btn-line l-nav-btn" aria-disabled="true">' + inner + '</a>';
      return '<a class="btn btn-outline l-btn-line l-nav-btn" href="' + lessonUrl(course, target.lesson.id) + '" ' +
        'aria-label="' + label + ': ' + esc(target.lesson.title) + '">' + inner + '</a>';
    }

    var doneBtn = $('[data-done]');
    function paintDone() {
      if (!doneBtn) return;
      var d = isDone(course, lesson.id);
      doneBtn.classList.toggle('is-done', d);
      doneBtn.setAttribute('aria-pressed', String(d));
      doneBtn.innerHTML = d ? ICON.check + 'Үзсэн' : 'Үзэж дууслаа';
    }
    if (doneBtn) {
      paintDone();
      doneBtn.addEventListener('click', function () {
        var k = course.id + ':' + lesson.id;
        if (state.done[k]) delete state.done[k];
        else state.done[k] = Date.now();
        save();
        paintDone();
        renderSide();
      });
    }

    /* --- Дадлагын хариулт хадгалах --- */
    var pform = $('[data-practice]');
    if (pform) {
      pform.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {};
        new FormData(pform).forEach(function (v, k) { data[k] = String(v); });
        state.answers[course.id + ':' + lesson.id] = data;
        save();
        var s = $('[data-saved]', pform);
        s.textContent = 'Хадгалагдлаа ✓';
        setTimeout(function () { s.textContent = ''; }, 2500);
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
          var doneCount = m.lessons.filter(function (l) { return isDone(course, l.id); }).length;
          var isOpen = first ? m === mod : openNums.indexOf(String(m.num)) !== -1;
          return '<details class="l-mod' + (doneCount === m.lessons.length ? ' is-complete' : '') + '" data-mod="' + m.num + '"' + (isOpen ? ' open' : '') + '>' +
            '<summary>' +
              '<span class="l-mod-num" aria-hidden="true">' + pad(m.num) + '</span>' +
              '<span class="l-mod-name">' + m.num + '-р өдөр · ' + esc(m.label) + '<small>' + esc(m.title) + '</small></span>' +
              '<span class="l-mod-count">' + doneCount + '/' + m.lessons.length + '</span>' +
              ICON.chev +
            '</summary>' +
            '<ol class="l-lessons">' +
              m.lessons.map(function (l) {
                var d = isDone(course, l.id);
                var status = locked ? 'түгжээтэй' : d ? 'үзсэн' : 'үзээгүй';
                return '<li><a class="l-lesson' + (d ? ' is-done' : '') + (locked ? ' is-locked' : '') + '" href="' + lessonUrl(course, l.id) + '"' +
                  (l === lesson ? ' aria-current="page"' : '') + '>' +
                  '<span class="l-tick" aria-hidden="true">' + (locked ? ICON.lock : d ? ICON.check : '') + '</span>' +
                  '<span>' + esc(l.title) +
                    (l.type === 'practice' ? '<span class="l-lesson-type">Асуулт, тэмдэглэл</span>' : '') +
                    '<span class="sr-only"> (' + status + ')</span>' +
                  '</span>' +
                '</a></li>';
              }).join('') +
            '</ol>' +
          '</details>';
        }).join('');
    }
    renderSide();

    /* --- Тайлбар, өдрийн агуулга, материал --- */
    $('[data-info]').innerHTML =
      '<section class="l-block" aria-labelledby="about-title">' +
        '<h2 class="l-h2" id="about-title">Хичээлийн тухай</h2>' +
        '<p class="l-lead l-placeholder">Хичээлийн тайлбар нэмэгдээгүй байна.</p>' +
      '</section>' +
      '<section class="l-block" aria-labelledby="day-title">' +
        '<h2 class="l-h2" id="day-title">' + mod.num + '-р өдөр: ' + esc(mod.title) + '</h2>' +
        '<div class="l-day">' +
          '<p>' + esc(mod.text) + '</p>' +
          '<ul class="l-day-list">' + mod.list.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
      '</section>' +
      '<section class="l-block" aria-labelledby="files-title">' +
        '<h2 class="l-h2" id="files-title">Татах материал</h2>' +
        '<div class="l-empty"><p class="l-muted">Энэ хичээлд татах материал нэмэгдээгүй байна.</p></div>' +
      '</section>';
  }

  // Дадлагын маягт. Асуултын агуулга одоогоор алга — бүтцийг харуулах түр бичвэр.
  function practiceForm(course, lesson) {
    var saved = state.answers[course.id + ':' + lesson.id] || {};
    var name = 'q-' + lesson.id;
    function choice(v, label) {
      return '<label class="l-choice"><input type="radio" name="' + name + '-2" value="' + v + '"' +
        (saved[name + '-2'] === v ? ' checked' : '') + '> ' + label + '</label>';
    }
    return '<form class="l-practice" data-practice>' +
      '<p class="l-lead l-placeholder">Дадлагын заавар, асуултуудын агуулгыг дараа оруулна.</p>' +
      '<label class="l-q l-field"><span class="l-q-num">АСУУЛТ 1</span>' +
        '<span class="l-placeholder">Нээлттэй асуулт — агуулгыг дараа оруулна</span>' +
        '<textarea class="l-textarea" name="' + name + '-1" rows="3">' + esc(saved[name + '-1']) + '</textarea></label>' +
      '<fieldset class="l-q"><legend class="l-q-num">АСУУЛТ 2</legend>' +
        '<p class="l-placeholder">Сонголттой асуулт — агуулгыг дараа оруулна</p>' +
        '<div>' + choice('a', 'Хариулт А') + choice('b', 'Хариулт Б') + choice('c', 'Хариулт В') + '</div>' +
      '</fieldset>' +
      '<label class="l-q l-field"><span class="l-q-num">ТЭМДЭГЛЭЛ</span>' +
        '<span class="l-placeholder">Тэмдэглэлийн заавар — дараа оруулна</span>' +
        '<textarea class="l-textarea" name="' + name + '-note" rows="4">' + esc(saved[name + '-note']) + '</textarea></label>' +
      '<div class="l-practice-foot">' +
        '<button class="btn btn-primary" type="submit">Хадгалах</button>' +
        '<span class="l-saved" data-saved aria-live="polite"></span>' +
      '</div>' +
    '</form>';
  }

  if (page === 'auth') { initAuth(); return; }

  // Session-ийг (хөтчид хадгалагдсан) уншиж, дараа нь хуудсыг зурна.
  // Энэ нь зөвхөн дэлгэцийн төлөв: видео, хариулт зэрэг хамгаалагдсан өгөгдлийг
  // 3-р шатанд сервер болон RLS шалгана.
  function start(session) {
    user = session ? session.user : null;
    state.role = !user ? 'guest' : state.demoOwned ? 'owner' : 'buyer';
    if (page === 'courses') initCourses();
    else if (page === 'lesson') initLesson();
    demoBar();
    document.body.removeAttribute('aria-busy');
  }
  document.body.setAttribute('aria-busy', 'true');
  if (!sb) { start(null); return; }
  sb.auth.getSession().then(function (r) { start(r.data.session); }, function () { start(null); });

  // Өөр табаас гарсан/нэвтэрсэн бол хуудсыг шинэчилнэ
  sb.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT' && user) location.reload();
  });
})();

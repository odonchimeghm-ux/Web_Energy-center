// Нүүр хуудас: зөвхөн энэ хуудсанд хамаарах хөдөлгөөн.
// Header, гарчиг, тоолуур, контур, давхарлалт, гэрэл, цэс нь site.js-д.
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site) return;

  /* ---------- 1. Хэсгүүд аажмаар тодорно ---------- */
  if (Site.revealOn) {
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

  /* ---------- 2. Үнэ цэн: scroll дагасан босоо шугам ---------- */
  var valuesGrid = document.querySelector('.values-grid');
  var rail = valuesGrid && valuesGrid.querySelector('.values-rail');
  if (rail) {
    var valueItems = valuesGrid.querySelectorAll('.value');
    if (!Site.motionOK) {
      valueItems.forEach(function (v) { v.classList.add('is-reached'); });
    } else {
      var railActive = false;
      var updateRail = function () {
        if (!railActive) return;
        var r = rail.getBoundingClientRect();
        var reach = innerHeight * 0.6 - r.top;
        rail.style.setProperty('--rail', Site.clamp(reach / r.height, 0, 1).toFixed(4));
        valueItems.forEach(function (v) {
          var y = v.getBoundingClientRect().top + 39 - r.top;
          v.classList.toggle('is-reached', reach >= y);
        });
      };
      rail.style.setProperty('--rail', 0);
      Site.onScroll(updateRail);
      if (Site.hasIO) {
        new IntersectionObserver(function (entries) {
          railActive = entries[0].isIntersecting;
          updateRail();
        }).observe(valuesGrid);
      } else {
        railActive = true;
      }
    }
  }
})();

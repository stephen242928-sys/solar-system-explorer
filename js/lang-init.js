/* A classic script, so the language is known before the page is drawn.
   Order: ?lang=uz in the address, then the visitor's last choice, then the browser's language. */
(function () {
  var supported = ['en', 'uz', 'ru'];
  var asked = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try {
    if (supported.indexOf(asked) >= 0) localStorage.setItem('language', asked);
    saved = localStorage.getItem('language');
  } catch (error) { /* storage can be blocked; the choice then lasts for one page */ }

  var lang = [asked, saved].concat(navigator.languages || [])
    .map(function (l) { return String(l).slice(0, 2).toLowerCase(); })
    .filter(function (l) { return supported.indexOf(l) >= 0; })[0] || 'en';

  var root = document.documentElement;
  root.lang = lang;
  if (lang === 'en' || location.protocol === 'file:') return;

  // Keep the page hidden until it is translated, so English doesn't flash first
  root.classList.add('is-translating');
  setTimeout(function () { root.classList.remove('is-translating'); }, 4000);
  var preload = document.createElement('link');
  preload.rel = 'modulepreload';
  preload.href = 'js/locales/' + lang + '.js';
  document.head.append(preload);
})();

/**
 * i18n.js: languages.
 *
 * English is written in the HTML and JavaScript, and doubles as the key for
 * translations: t('Known moons') returns the Uzbek or Russian text, or the
 * English if there is none. Translations live in js/locales/.
 * lang-init.js picks the language before this runs.
 */

/** The current language: 'en', 'uz' or 'ru'. */
export let lang = document.documentElement.lang;

/** Planet and fact texts for the current language, or null in English. */
export let locale = null;

if (lang !== 'en') {
  try {
    locale = (await import(`./locales/${lang}.js`)).default;
  } catch (error) {
    console.warn('The translation could not be loaded, so the page is in English.', error);
    lang = 'en';
    document.documentElement.lang = 'en';
  }
}

/** English entries whose key is not the text itself. */
const ENGLISH = { '{n} Earths': '{n} × Earth' };

/** Translate a text and fill in its {placeholders}. */
export function t(key, values = {}) {
  const text = locale?.strings[key] ?? ENGLISH[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

/* Numbers and dates ------------------------------------------------------- */

// Uzbek writes numbers the same way as Russian (4 879 and 0,33), which browsers support more widely
const NUMBER_LOCALE = lang === 'en' ? 'en-US' : 'ru-RU';

export const formatNumber = (value, maxDigits = 1) =>
  new Intl.NumberFormat(NUMBER_LOCALE, { maximumFractionDigits: maxDigits }).format(value).replace('-', '−');

const PLURALS = locale?.plurals ?? {
  day: { one: 'day', other: 'days' },
  year: { one: 'year', other: 'years' },
  hour: { one: 'hour', other: 'hours' },
};

/** The right form of a counted word: 1 day, 2 days; 1 день, 2 дня, 5 дней. */
export function plural(number, word) {
  const forms = PLURALS[word];
  return forms?.[new Intl.PluralRules(lang === 'ru' ? 'ru' : 'en').select(number)] ?? forms?.other ?? '';
}

/** "17 December 2026", or "17 Dec 2026" when short. */
export function formatDate(date, short = false) {
  const d = new Date(date);
  if (lang === 'en') return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: short ? 'short' : 'long', year: 'numeric' }).format(d);
  const month = (short ? locale.monthsShort : locale.months)[d.getMonth()];
  if (lang === 'uz') return short ? `${d.getDate()}-${month} ${d.getFullYear()}` : `${d.getFullYear()}-yil ${d.getDate()}-${month}`;
  return `${d.getDate()} ${month} ${d.getFullYear()}${short ? '' : ' года'}`;
}

/* Text written in the HTML ------------------------------------------------- */

const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt', 'content'];

/**
 * Translate everything already on the page. Paragraphs and list items that
 * contain links are looked up whole; everything else is matched text by text.
 * A data-i18n attribute gives a different key when one English word needs two
 * translations.
 */
function translatePage() {
  const { strings } = locale;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('.prose p, .prose li')) {
    const key = el.innerHTML.trim();
    if (strings[key]) el.innerHTML = strings[key];
  }
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const key = node.data.trim();
    if (key && strings[key]) node.data = node.data.replace(key, () => strings[key]);
  }
  for (const name of ATTRIBUTES) {
    for (const el of document.querySelectorAll(`[${name}]`)) {
      const key = el.getAttribute(name);
      if (strings[key]) el.setAttribute(name, strings[key]);
    }
  }
}

if (locale) translatePage();
document.documentElement.classList.remove('is-translating');

/* Language menu -------------------------------------------------------------- */

export function setupLanguageMenu() {
  const select = document.querySelector('#language');
  if (!select) return;
  select.value = lang;
  document.querySelector('#language-code').textContent = lang.toUpperCase();
  select.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    try {
      localStorage.setItem('language', select.value);
    } catch {
      url.searchParams.set('lang', select.value); // storage is blocked, so use the address
    }
    if (url.href === location.href) location.reload();
    else location.replace(url);
  });
  // The browser may restore an older choice when going back
  window.addEventListener('pageshow', () => { select.value = lang; });
}

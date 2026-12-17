/**
 * search.js: global search over planets, categories and space facts.
 *
 * Opens from the header button, or with "/" or Ctrl/Cmd+K. Follows the ARIA
 * combobox pattern: focus stays in the input and the arrow keys move the
 * active option.
 */

import { PLANETS, CATEGORIES, categoryLabel, planetUrl, planetImage } from './planet-data.js';
import { FACTS, FACT_CATEGORIES, factUrl } from './facts-data.js';
import { t } from './i18n.js';
import { icon, escapeHtml, normalise, APOSTROPHES } from './ui.js';

const MAX_RESULTS = 8;

/** Flat index; each entry keeps separate fields so title matches can rank first. */
const INDEX = [
  ...PLANETS.map((p) => ({
    kind: 'Planet', title: p.name, text: p.short, url: planetUrl(p.id),
    visual: `<img src="${planetImage(p.id)}" alt="" width="44" height="44">`,
    haystack: [p.id, categoryLabel(p), p.subtitle, p.tagline, ...p.description, ...p.majorMoons.map((m) => m[0])].join(' '),
  })),
  ...Object.entries(CATEGORIES).map(([id, c]) => ({
    kind: 'Category', title: c.plural, url: `planets.html?category=${id}`,
    text: PLANETS.filter((p) => p.category === id).map((p) => p.name).join(', '),
    visual: icon('orbit'), haystack: c.label,
  })),
  ...FACTS.map((f) => ({
    kind: 'Fact', title: f.title, text: f.text, url: factUrl(f.id),
    visual: icon(f.icon), haystack: FACT_CATEGORIES[f.category],
  })),
].map((e) => ({ ...e, nTitle: normalise(e.title), nText: normalise(` ${e.text} ${e.haystack}`).replace(/[^\p{L}\p{N}]+/gu, ' ') }));

/** Every word must match somewhere. Title matches outrank body matches. */
export function search(query) {
  const words = normalise(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!words.length) return [];
  return INDEX.map((entry) => {
    let score = 0;
    for (const word of words) {
      if (entry.nTitle.startsWith(word)) score += 10;
      else if (entry.nTitle.includes(word)) score += 6;
      else if (entry.nText.includes(` ${word}`)) score += 1; // from the start of a word, so "ice" skips "twice"
      else return null;
    }
    if (entry.kind === 'Planet') score += 2;
    return { entry, score };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map((r) => r.entry);
}

/** Wrap the matched words of a title in <mark>. */
function highlight(text, query) {
  const words = query.split(/\s+/).filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(new RegExp(`[${APOSTROPHES}]`, 'g'), `[${APOSTROPHES}]`));
  if (!words.length) return escapeHtml(text);
  return text
    .split(new RegExp(`(${words.join('|')})`, 'gi'))
    .map((part, i) => (i % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join('');
}

function buildDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'search-dialog';
  dialog.setAttribute('aria-label', t('Search the site'));
  dialog.innerHTML = `
    <div class="search-bar">
      ${icon('search')}
      <input class="search-input" type="text" role="combobox" aria-expanded="false" aria-controls="search-results"
        aria-autocomplete="list" aria-label="${t('Search planets and space facts')}" placeholder="${t('Search planets and space facts')}"
        autocomplete="off" spellcheck="false" enterkeyhint="go">
      <button class="search-clear" type="button" hidden>${t('Clear')}</button>
      <button class="icon-btn" type="button" data-close aria-label="${t('Close search')}">${icon('x')}</button>
    </div>
    <ul class="search-results" id="search-results" role="listbox" aria-label="${t('Search results')}" hidden></ul>
    <p class="search-message" role="status"></p>
    <div class="search-hint" aria-hidden="true"><span>${t('↑ ↓ to move')}</span><span>${t('Enter to open')}</span><span>${t('Esc to close')}</span></div>`;
  document.body.append(dialog);
  return dialog;
}

export function setupSearch() {
  const dialog = buildDialog();
  const input = dialog.querySelector('.search-input');
  const list = dialog.querySelector('.search-results');
  const message = dialog.querySelector('.search-message');
  const clear = dialog.querySelector('.search-clear');
  let results = [];
  let active = -1;

  const setActive = (index) => {
    active = index;
    [...list.children].forEach((option, i) => option.setAttribute('aria-selected', String(i === index)));
    if (index >= 0) {
      input.setAttribute('aria-activedescendant', `search-option-${index}`);
      list.children[index].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const render = () => {
    const query = input.value.trim();
    results = search(query);
    clear.hidden = !input.value;
    list.hidden = !results.length;
    input.setAttribute('aria-expanded', String(results.length > 0));
    list.innerHTML = results.map((r, i) => `
      <li class="search-option" role="option" id="search-option-${i}" data-index="${i}" aria-selected="false">
        <span class="search-thumb">${r.visual}</span>
        <span><strong>${highlight(r.title, query)}</strong><small>${escapeHtml(r.text)}</small></span>
        <span class="search-kind">${t(r.kind)}</span>
      </li>`).join('');
    message.classList.toggle('visually-hidden', results.length > 0);
    if (!query) message.textContent = t('Try a planet, a moon, or a word such as “volcano”, “rings” or “ice”.');
    else if (!results.length) message.textContent = t('Nothing matches “{query}”. Check the spelling, or try a shorter word.', { query });
    else message.textContent = t(results.length === 1 ? '1 result' : '{n} results', { n: results.length });
    setActive(results.length ? 0 : -1);
  };

  const go = (index) => {
    if (!results[index]) return;
    dialog.close();
    window.location.href = results[index].url;
  };

  const open = () => {
    if (dialog.open) return;
    dialog.showModal();
    input.select();
    render();
  };

  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', open));

  document.addEventListener('keydown', (event) => {
    const typing = event.target.closest?.('input, textarea, select, [contenteditable]');
    const shortcut = (event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey));
    if (!shortcut) return;
    event.preventDefault();
    open();
  });

  input.addEventListener('input', render);
  input.addEventListener('keydown', (event) => {
    const n = results.length;
    if (event.key === 'ArrowDown' && n) setActive((active + 1) % n);
    else if (event.key === 'ArrowUp' && n) setActive((active - 1 + n) % n);
    else if (event.key === 'Enter') go(active);
    else return;
    event.preventDefault();
  });

  clear.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  });

  list.addEventListener('pointermove', (event) => {
    const option = event.target.closest('.search-option');
    if (option && Number(option.dataset.index) !== active) setActive(Number(option.dataset.index));
  });
  list.addEventListener('click', (event) => {
    const option = event.target.closest('.search-option');
    if (option) go(Number(option.dataset.index));
  });

  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close()); // backdrop
}

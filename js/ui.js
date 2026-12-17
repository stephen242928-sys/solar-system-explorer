/**
 * ui.js: small helpers shared by several pages.
 */

import { FACT_CATEGORIES } from './facts-data.js';
import { planetImage } from './planet-data.js';
import { t } from './i18n.js';

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => motionQuery.matches;

/** Markup for a Lucide icon from the local sprite. */
export const icon = (name, className = '') =>
  `<svg class="icon ${className}" aria-hidden="true"><use href="assets/icons/sprite.svg#${name}"></use></svg>`;

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Every kind of apostrophe, including the Uzbek ʻ and ʼ, which people type in many ways. */
export const APOSTROPHES = "'`‘’ʻʼ";

/** Lower-case and strip accents and apostrophes so searches are forgiving. */
export const normalise = (text) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(new RegExp(`[${APOSTROPHES}]`, 'g'), '');

/** One fact card, used on the home, planet and facts pages. */
export function factCard(fact, { heading = 'h3' } = {}) {
  const visual = fact.planets.length
    ? `<img src="${planetImage(fact.planets[0])}" alt="" width="52" height="52" loading="lazy">`
    : icon(fact.icon);
  return `
    <article class="fact-card" id="fact-${fact.id}">
      <div class="fact-top"><span>${FACT_CATEGORIES[fact.category]}</span>${visual}</div>
      <${heading}>${fact.title}</${heading}>
      <p>${fact.text}</p>
      <a class="fact-source" href="${fact.source.url}" target="_blank" rel="noopener">${t('Source: {source}', { source: fact.source.label })}<span class="visually-hidden"> ${t('(opens in a new tab)')}</span></a>
    </article>`;
}

/**
 * Wire up a group of filter chips (buttons with data-filter).
 * Returns a function that selects a chip from code.
 */
export function setupChips(container, onChange) {
  const chips = [...container.querySelectorAll('[data-filter]')];
  const select = (value, notify = true) => {
    chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === value)));
    if (notify) onChange(value);
  };
  chips.forEach((chip) => chip.addEventListener('click', () => select(chip.dataset.filter)));
  return select;
}

/* Scroll reveal ---------------------------------------------------------- */

let revealObserver = null;

/** Fade in .reveal elements as they enter the viewport. Safe to call again for new content. */
export function observeReveals(root = document) {
  const items = root.querySelectorAll('.reveal:not(.is-visible)');
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('has-motion');
  revealObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((el) => revealObserver.observe(el));
}

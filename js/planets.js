/**
 * planets.js: the planet directory, with category filters and instant search.
 */

import { PLANETS, CATEGORIES, categoryLabel, planetUrl, planetImage, formatKm } from './planet-data.js';
import { t } from './i18n.js';
import { icon, normalise, setupChips } from './ui.js';

const grid = document.querySelector('#planet-grid');
const searchInput = document.querySelector('#planet-search');
const count = document.querySelector('#result-count');
const empty = document.querySelector('#empty');

grid.innerHTML = PLANETS.map((p) => `
  <article class="planet-card card-${p.id}" data-id="${p.id}" style="--tint: ${p.color}">
    <div class="planet-card-image"><img src="${planetImage(p.id)}" alt="${p.name}" width="900" height="900"></div>
    <div class="planet-card-body">
      <h2>${p.name}</h2>
      <p class="planet-card-type">${categoryLabel(p)}</p>
      <p>${p.tagline}</p>
      <p class="planet-card-size"><span>${t('Diameter')}</span> ${formatKm(p.diameterKm)}</p>
      <a class="btn btn-ghost" href="${planetUrl(p.id)}" aria-label="${t('Explore planet {name}', { name: p.name })}">${t('EXPLORE PLANET')} ${icon('arrow-right', 'icon-go')}</a>
    </div>
  </article>`).join('');

const cards = [...grid.children].map((element, i) => {
  const p = PLANETS[i];
  return { element, category: p.category, text: normalise([p.id, p.name, categoryLabel(p), p.subtitle, p.tagline, p.short].join(' ')) };
});

let category = 'all';

function applyFilters() {
  const query = normalise(searchInput.value.trim());
  let shown = 0;
  for (const card of cards) {
    const match = (category === 'all' || card.category === category) && card.text.includes(query);
    card.element.hidden = !match;
    if (match) shown += 1;
  }
  count.textContent = t('Showing {n} of {total} planets', { n: shown, total: PLANETS.length });
  empty.hidden = shown > 0;
  grid.hidden = shown === 0;
}

const selectChip = setupChips(document.querySelector('#category-filter'), (value) => {
  category = value;
  const url = new URL(location.href);
  if (value === 'all') url.searchParams.delete('category');
  else url.searchParams.set('category', value);
  history.replaceState(null, '', url);
  applyFilters();
});

searchInput.addEventListener('input', applyFilters);
document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  selectChip('all');
  searchInput.focus();
});

const fromUrl = new URLSearchParams(location.search).get('category');
if (CATEGORIES[fromUrl]) selectChip(fromUrl);
else applyFilters();

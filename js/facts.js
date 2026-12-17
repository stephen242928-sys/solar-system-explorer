/**
 * facts.js: search, category filters and the random fact button.
 * A link such as facts.html?fact=halley opens with that fact in the spotlight.
 */

import { FACTS, FACT_CATEGORIES, getFact } from './facts-data.js';
import { planetImage, planetUrl, getPlanet } from './planet-data.js';
import { t } from './i18n.js';
import { factCard, icon, normalise, setupChips } from './ui.js';

const grid = document.querySelector('#fact-grid');
const filter = document.querySelector('#fact-filter');
const searchInput = document.querySelector('#fact-search');
const count = document.querySelector('#fact-count');
const empty = document.querySelector('#fact-empty');
const spotlight = document.querySelector('#spotlight');

filter.innerHTML = [['all', t('All topics')], ...Object.entries(FACT_CATEGORIES)]
  .map(([id, label]) => `<button class="chip" type="button" data-filter="${id}" aria-pressed="${id === 'all'}">${label}</button>`)
  .join('');
grid.innerHTML = FACTS.map((f) => factCard(f, { heading: 'h2' })).join('');

const cards = [...grid.children].map((element, i) => ({
  element,
  category: FACTS[i].category,
  text: normalise(`${FACTS[i].title} ${FACTS[i].text} ${FACT_CATEGORIES[FACTS[i].category]}`),
}));

let category = 'all';

function applyFilters() {
  const words = normalise(searchInput.value).split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const card of cards) {
    const match = (category === 'all' || card.category === category) && words.every((w) => card.text.includes(w));
    card.element.hidden = !match;
    if (match) shown += 1;
  }
  count.textContent = t('Showing {n} of {total} facts', { n: shown, total: FACTS.length });
  empty.hidden = shown > 0;
}

const selectChip = setupChips(filter, (value) => {
  category = value;
  applyFilters();
});
searchInput.addEventListener('input', applyFilters);
document.querySelector('#clear-facts').addEventListener('click', () => {
  searchInput.value = '';
  selectChip('all');
  searchInput.focus();
});

/* Spotlight ------------------------------------------------------------------ */

let current = null;

function showFact(fact) {
  current = fact.id;
  const planet = getPlanet(fact.planets[0]);
  spotlight.innerHTML = `
    <div class="spotlight-visual">${planet ? `<img src="${planetImage(planet.id)}" alt="${planet.name}" width="900" height="900">` : icon(fact.icon)}</div>
    <div>
      <p class="muted">${FACT_CATEGORIES[fact.category]}</p>
      <h2>${fact.title}</h2>
      <p class="lede">${fact.text}</p>
      <p class="spotlight-links">
        <a href="${fact.source.url}" target="_blank" rel="noopener">${t('Source: {source}', { source: fact.source.label })}<span class="visually-hidden"> ${t('(opens in a new tab)')}</span></a>
        ${planet ? `<a href="${planetUrl(planet.id)}">${t('More about {name}', { name: planet.name })}</a>` : ''}
      </p>
    </div>`;
  spotlight.hidden = false;
  cards.forEach((card, i) => card.element.classList.toggle('is-highlighted', FACTS[i].id === fact.id));
}

document.querySelector('#random-fact').addEventListener('click', () => {
  const others = FACTS.filter((f) => f.id !== current);
  showFact(others[Math.floor(Math.random() * others.length)]);
});

applyFilters();
const linked = getFact(new URLSearchParams(location.search).get('fact'));
if (linked) showFact(linked);

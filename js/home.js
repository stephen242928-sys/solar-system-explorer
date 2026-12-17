/**
 * home.js: fills in the data-driven parts of the homepage.
 */

import { PLANETS, getPlanet, planetUrl, planetImage, imageExtentKm, categoryLabel, formatNumber } from './planet-data.js';
import { FACTS } from './facts-data.js';
import { t } from './i18n.js';
import { factCard, icon } from './ui.js';

/* True-scale line-up. One CSS unit (--u) is 1,000 km. */
document.querySelector('#lineup').innerHTML = `
  <div class="lineup-sun" aria-hidden="true"></div>
  <ul class="lineup-planets">${PLANETS.map((p) => {
    const extent = imageExtentKm(p) / 1000;
    return `
    <li class="lineup-${p.id}" style="--extent: ${extent.toFixed(1)}; --diameter: ${(p.diameterKm / 1000).toFixed(1)}">
      <a href="${planetUrl(p.id)}">
        <span class="lineup-image"><img src="${planetImage(p.id)}" alt="" width="900" height="900"></span>
        <span class="lineup-name">${p.name}</span>
      </a>
    </li>`;
  }).join('')}</ul>`;

/* Featured planets */
const FEATURED = [
  ['saturn', 'Rings of ice, 293 known moons and a six-sided storm.'],
  ['mars', 'Dry rivers, rusty dust and the tallest volcano we know of.'],
  ['jupiter', 'A giant with no surface and a storm wider than Earth.'],
];
document.querySelector('#featured').innerHTML = FEATURED.map(([id, line]) => {
  const p = getPlanet(id);
  return `
    <a class="feature feature-${id}" href="${planetUrl(id)}">
      <img src="${planetImage(id)}" alt="${p.name}" width="900" height="900" loading="lazy">
      <span class="feature-text">
        <span class="feature-name">${p.name}</span>
        <span>${t(line)}</span>
        <span class="feature-meta">${t('{category}, {n} km wide', { category: categoryLabel(p), n: formatNumber(p.diameterKm) })} ${icon('arrow-right')}</span>
      </span>
    </a>`;
}).join('');

/* Three facts a day, stepping through the whole list before repeating */
const day = Math.floor(Date.now() / 86_400_000);
const STEP = 11; // spreads each day's picks across different categories
document.querySelector('#daily-facts').innerHTML = [0, 1, 2]
  .map((i) => factCard(FACTS[(day + i * STEP) % FACTS.length]))
  .join('');

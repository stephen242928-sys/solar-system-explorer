/**
 * planet-details.js: one template for all eight planets, chosen by the
 * "name" query parameter, e.g. planet.html?name=mars
 */

import {
  PLANETS, DATA_SOURCES, getPlanet, getNeighbours, categoryLabel, planetUrl, planetImage,
  formatNumber, formatKm, formatDistance, formatPeriod, formatRotation, formatTemp,
} from './planet-data.js';
import { factsForPlanet } from './facts-data.js';
import { t, formatDate } from './i18n.js';
import { factCard, icon, observeReveals, prefersReducedMotion } from './ui.js';
import { scenePosition, visualDistance } from './orbits.js';

const root = document.querySelector('#planet');
const planet = getPlanet(new URLSearchParams(location.search).get('name'));

/* Template pieces ----------------------------------------------------------- */

const definitionList = (rows, className) =>
  `<dl class="${className}">${rows.map(([k, v, note]) => `<div><dt>${k}</dt><dd>${v}${note ? `<small>${note}</small>` : ''}</dd></div>`).join('')}</dl>`;

function keyStats(p) {
  const level = p.category === 'terrestrial' ? t('At the surface') : t('At the 1-bar level');
  return definitionList([
    [t('Diameter'), formatKm(p.diameterKm), t('At the equator')],
    [t('Mass'), t('{n} × 10²⁴ kg', { n: formatNumber(p.mass, 3) }), p.id === 'earth' ? '' : t(p.mass < 5.97 ? '{n} × Earth' : '{n} Earths', { n: formatNumber(p.mass / 5.97, p.mass < 5.97 ? 3 : 1) })],
    [t('Gravity'), t('{n} m/s²', { n: formatNumber(p.gravity) }), level],
    [t('Average temperature'), formatTemp(p.temp.mean), p.temp.min !== null ? t('From about {min} to {max}', { min: formatTemp(p.temp.min), max: formatTemp(p.temp.max) }) : p.temp.note],
    [t('Day length'), formatRotation(p.dayHours), t('From one noon to the next')],
    [t('Year length'), formatPeriod(p.orbitalPeriod), t('One trip around the Sun')],
    [t('Distance from the Sun'), formatDistance(p.distance), t('Average')],
    [t('Known moons'), formatNumber(p.moons), t('As of {date}', { date: DATA_SOURCES.moons.date })],
  ], 'key-stats');
}

/** Gas composition as labelled bars. Only used where the proportions are known. */
function atmosphereChart({ gases }) {
  if (gases.some(([, share]) => share === null)) {
    return `<p class="small muted">${t('Detected: {gases}. The proportions vary and are not well known.', { gases: gases.map(([name]) => name.toLowerCase()).join(', ') })}</p>`;
  }
  return `
    <table class="gases">
      <caption>${t('Main gases by volume, approximate')}</caption>
      <tbody>${gases.map(([name, share]) => `
        <tr><th scope="row">${name}</th>
        <td aria-hidden="true"><span class="gas-track"><span style="width: ${Math.min(share, 100)}%"></span></span></td>
        <td>${formatNumber(share, 2)}%</td></tr>`).join('')}
      </tbody>
    </table>`;
}

/** A top-down map of the Solar System with today's positions. */
function orbitMap(p) {
  const now = Date.now();
  const size = visualDistance(31);
  const rings = PLANETS.map((other) => {
    const [x, , z] = scenePosition(other.id, now);
    const current = other.id === p.id;
    return `
      <circle class="${current ? 'is-current' : ''}" r="${visualDistance(other.distance / 149.6).toFixed(1)}"/>
      <circle class="map-planet" cx="${x.toFixed(1)}" cy="${z.toFixed(1)}" r="${current ? 3.6 : 1.5}" style="fill: ${current ? other.color : '#8a94a8'}"/>`;
  }).join('');
  return `
    <figure class="orbit-map">
      <svg viewBox="${-size} ${-size} ${size * 2} ${size * 2}" role="img" aria-label="${t('Map of the Solar System from above, with {name} highlighted', { name: p.name })}">
        ${rings}<circle class="map-sun" r="4"/>
      </svg>
      <figcaption class="small muted">${t('{name}’s position on {date}, seen from above. Distances are compressed, and orbits are simplified to circles.', { name: p.name, date: formatDate(now) })}</figcaption>
    </figure>`;
}

function moonList(p) {
  if (!p.majorMoons.length) return '';
  return `<ul class="moons">${p.majorMoons.map(([name, km, text]) => `
    <li><h3>${name}</h3><span class="moon-size">${t('{n} km wide', { n: formatNumber(km) })}</span><p>${text}</p></li>`).join('')}</ul>`;
}

function template(p) {
  const { previous, next } = getNeighbours(p.id);
  const facts = factsForPlanet(p.id);
  return `
    <header class="planet-hero planet-${p.id}" style="--tint: ${p.color}">
      <div class="wrap">
        <div class="planet-intro">
          <p class="crumb"><a href="planets.html">${t('Planets')}</a> <span aria-hidden="true">/</span> ${categoryLabel(p)}</p>
          <h1>${p.name}</h1>
          <p class="planet-subtitle">${p.subtitle}</p>
          ${p.description.map((text) => `<p>${text}</p>`).join('')}
          <div class="hero-actions">
            <a class="btn btn-primary" href="explore.html?planet=${p.id}">${t('SEE IT IN 3D')} ${icon('arrow-right', 'icon-go')}</a>
            <a class="btn btn-ghost" href="compare.html?a=${p.id}&b=${p.id === 'earth' ? 'mars' : 'earth'}">${t(p.id === 'earth' ? 'Compare with Mars' : 'Compare with Earth')}</a>
          </div>
        </div>
        <div class="planet-visual">
          <img src="${planetImage(p.id)}" alt="${t('{name}, rendered from space imagery', { name: p.name })}" width="900" height="900" fetchpriority="high">
          <canvas aria-hidden="true"></canvas>
        </div>
      </div>
    </header>

    <div class="wrap">
      <section aria-labelledby="stats-title" class="reveal">
        <h2 class="visually-hidden" id="stats-title">${t('Key statistics')}</h2>
        ${keyStats(p)}
      </section>

      <section class="split reveal" aria-labelledby="atmosphere-title">
        <h2 id="atmosphere-title">${t('Atmosphere')}</h2>
        <div>
          <p>${p.atmosphere.text}</p>
          <p class="inline-stat"><span>${t('Surface pressure')}</span> ${p.atmosphere.pressure}</p>
          ${atmosphereChart(p.atmosphere)}
        </div>
      </section>

      <section class="split reveal" aria-labelledby="surface-title">
        <h2 id="surface-title">${p.category === 'terrestrial' ? t('Surface') : t('Interior and rings')}</h2>
        <div>
          <p>${p.surface}</p>
          ${definitionList([
            [t('Average density'), t('{n} kg/m³', { n: formatNumber(p.density) })],
            [t('Escape velocity'), t('{n} km/s', { n: formatNumber(p.escapeVelocity) })],
            [t('Global magnetic field'), t(p.magneticField ? 'Yes' : 'No')],
            [t('Rings'), t(p.rings ? 'Yes' : 'No')],
          ], 'mini-stats')}
        </div>
      </section>

      <section class="split reveal" aria-labelledby="orbit-title">
        <h2 id="orbit-title">${t('Orbit and rotation')}</h2>
        <div class="orbit-grid">
          <div>
            <p>${p.orbitText}</p>
            ${definitionList([
              [t('Closest to the Sun'), formatDistance(p.perihelion)],
              [t('Farthest from the Sun'), formatDistance(p.aphelion)],
              [t('Average orbital speed'), t('{n} km/s', { n: formatNumber(p.orbitalVelocity) })],
              [t('Rotation period'), formatRotation(p.rotationHours)],
              [t('Axial tilt'), `${formatNumber(p.tilt, 1)}°`],
              [t('Orbital eccentricity'), formatNumber(p.eccentricity, 3)],
            ], 'mini-stats')}
          </div>
          ${orbitMap(p)}
        </div>
      </section>

      <section class="split reveal" aria-labelledby="moons-title">
        <h2 id="moons-title">${t('Moons')}</h2>
        <div><p>${p.moonText}</p>${moonList(p)}</div>
      </section>

      <section class="split reveal" aria-labelledby="discoveries-title">
        <h2 id="discoveries-title">${t('Discoveries')}</h2>
        <ol class="timeline">${p.discoveries.map(([year, text]) => `<li><span>${year}</span><p>${text}</p></li>`).join('')}</ol>
      </section>

      ${facts.length ? `
      <section class="related reveal" aria-labelledby="related-title">
        <div class="section-head">
          <h2 id="related-title">${t('Related space facts')}</h2>
          <a class="text-link" href="facts.html">${t('All space facts')} ${icon('arrow-right')}</a>
        </div>
        <div class="fact-grid">${facts.map((f) => factCard(f)).join('')}</div>
      </section>` : ''}

      <p class="sources small muted">${t('Sources: {a}, updated {dateA}. Moon count: {b}, checked {dateB}.', {
        a: `<a href="${DATA_SOURCES.physical.url}">${DATA_SOURCES.physical.label}</a>`,
        dateA: DATA_SOURCES.physical.date,
        b: `<a href="${DATA_SOURCES.moons.url}">${DATA_SOURCES.moons.label}</a>`,
        dateB: DATA_SOURCES.moons.date,
      })}</p>
    </div>

    <nav class="planet-nav" aria-label="${t('Other planets')}">
      <a href="${planetUrl(previous.id)}" rel="prev">
        <img src="${planetImage(previous.id)}" alt="" width="900" height="900" loading="lazy">
        <span><small>${icon('arrow-left')} ${t('Previous planet')}</small>${previous.name}</span>
      </a>
      <a href="${planetUrl(next.id)}" rel="next">
        <span><small>${t('Next planet')} ${icon('arrow-right')}</small>${next.name}</span>
        <img src="${planetImage(next.id)}" alt="" width="900" height="900" loading="lazy">
      </a>
    </nav>`;
}

/** Shown when the address has no planet name, or one we don't know. */
const notFound = () => `
  <div class="wrap page-head">
    <h1>${t('Choose a planet')}</h1>
    <p class="lede">${t('This address doesn’t match any of the eight planets. Pick one to continue.')}</p>
    <ul class="chips choose">${PLANETS.map((p) => `<li><a class="btn btn-ghost" href="${planetUrl(p.id)}">${p.name}</a></li>`).join('')}</ul>
  </div>`;

/** Swap the still image for a live globe once it is ready. */
async function upgradeToGlobe() {
  if (prefersReducedMotion()) return;
  try {
    const { startGlobe } = await import('./planet-globe.js');
    await startGlobe(root.querySelector('.planet-visual canvas'), planet);
    root.querySelector('.planet-visual').classList.add('is-live');
  } catch (error) {
    console.warn('Showing a still image because the 3D globe could not start.', error);
  }
}

root.innerHTML = planet ? template(planet) : notFound();
root.removeAttribute('aria-busy');

if (planet) {
  const title = `${planet.name}: ${planet.subtitle.toLowerCase()} | Solar System Explorer`;
  document.title = title;
  document.querySelector('meta[name="description"]').content = planet.short;
  document.querySelector('meta[property="og:title"]').content = title;
  document.querySelector('meta[property="og:description"]').content = planet.short;
  observeReveals(root);
  upgradeToGlobe();
}

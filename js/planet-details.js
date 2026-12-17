/**
 * planet-details.js: one template for all eight planets, chosen by the
 * "name" query parameter, e.g. planet.html?name=mars
 */

import {
  PLANETS, DATA_SOURCES, getPlanet, getNeighbours, categoryLabel, planetUrl, planetImage,
  formatNumber, formatDistance, formatPeriod, formatRotation, formatTemp,
} from './planet-data.js';
import { factsForPlanet } from './facts-data.js';
import { factCard, icon, observeReveals, prefersReducedMotion } from './ui.js';
import { scenePosition, visualDistance } from './orbits.js';

const root = document.querySelector('#planet');
const planet = getPlanet(new URLSearchParams(location.search).get('name'));

/* Template pieces ----------------------------------------------------------- */

const definitionList = (rows, className) =>
  `<dl class="${className}">${rows.map(([k, v, note]) => `<div><dt>${k}</dt><dd>${v}${note ? `<small>${note}</small>` : ''}</dd></div>`).join('')}</dl>`;

function keyStats(p) {
  const level = p.category === 'terrestrial' ? 'At the surface' : 'At the 1-bar level';
  return definitionList([
    ['Diameter', `${formatNumber(p.diameterKm)} km`, 'At the equator'],
    ['Mass', `${formatNumber(p.mass, 3)} × 10²⁴ kg`, p.id === 'earth' ? '' : `${formatNumber(p.mass / 5.97, p.mass < 5.97 ? 3 : 1)} × Earth`],
    ['Gravity', `${formatNumber(p.gravity)} m/s²`, level],
    ['Average temperature', formatTemp(p.temp.mean), p.temp.min !== null ? `From about ${formatTemp(p.temp.min)} to ${formatTemp(p.temp.max)}` : p.temp.note],
    ['Day length', formatRotation(p.dayHours), 'From one noon to the next'],
    ['Year length', formatPeriod(p.orbitalPeriod), 'One trip around the Sun'],
    ['Distance from the Sun', formatDistance(p.distance), 'Average'],
    ['Known moons', formatNumber(p.moons), `As of ${DATA_SOURCES.moons.date}`],
  ], 'key-stats');
}

/** Gas composition as labelled bars. Only used where the proportions are known. */
function atmosphereChart({ gases }) {
  if (gases.some(([, share]) => share === null)) {
    return `<p class="small muted">Detected: ${gases.map(([name]) => name.toLowerCase()).join(', ')}. The proportions vary and are not well known.</p>`;
  }
  return `
    <table class="gases">
      <caption>Main gases by volume, approximate</caption>
      <tbody>${gases.map(([name, share]) => `
        <tr><th scope="row">${name}</th>
        <td aria-hidden="true"><span class="gas-track"><span style="width: ${Math.min(share, 100)}%"></span></span></td>
        <td>${share}%</td></tr>`).join('')}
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
  const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  return `
    <figure class="orbit-map">
      <svg viewBox="${-size} ${-size} ${size * 2} ${size * 2}" role="img" aria-label="Map of the Solar System from above, with ${p.name} highlighted">
        ${rings}<circle class="map-sun" r="4"/>
      </svg>
      <figcaption class="small muted">${p.name}’s position on ${date}, seen from above. Distances are compressed, and orbits are simplified to circles.</figcaption>
    </figure>`;
}

function moonList(p) {
  if (!p.majorMoons.length) return '';
  return `<ul class="moons">${p.majorMoons.map(([name, km, text]) => `
    <li><h3>${name}</h3><span class="moon-size">${formatNumber(km)} km wide</span><p>${text}</p></li>`).join('')}</ul>`;
}

function template(p) {
  const { previous, next } = getNeighbours(p.id);
  const facts = factsForPlanet(p.id);
  return `
    <header class="planet-hero planet-${p.id}" style="--tint: ${p.color}">
      <div class="wrap">
        <div class="planet-intro">
          <p class="crumb"><a href="planets.html">Planets</a> <span aria-hidden="true">/</span> ${categoryLabel(p)}</p>
          <h1>${p.name}</h1>
          <p class="planet-subtitle">${p.subtitle}</p>
          ${p.description.map((text) => `<p>${text}</p>`).join('')}
          <div class="hero-actions">
            <a class="btn btn-primary" href="explore.html?planet=${p.id}">SEE IT IN 3D ${icon('arrow-right', 'icon-go')}</a>
            <a class="btn btn-ghost" href="compare.html?a=${p.id}&b=${p.id === 'earth' ? 'mars' : 'earth'}">Compare with ${p.id === 'earth' ? 'Mars' : 'Earth'}</a>
          </div>
        </div>
        <div class="planet-visual">
          <img src="${planetImage(p.id)}" alt="${p.name}, rendered from space imagery" width="900" height="900" fetchpriority="high">
          <canvas aria-hidden="true"></canvas>
        </div>
      </div>
    </header>

    <div class="wrap">
      <section aria-labelledby="stats-title" class="reveal">
        <h2 class="visually-hidden" id="stats-title">Key statistics</h2>
        ${keyStats(p)}
      </section>

      <section class="split reveal" aria-labelledby="atmosphere-title">
        <h2 id="atmosphere-title">Atmosphere</h2>
        <div>
          <p>${p.atmosphere.text}</p>
          <p class="inline-stat"><span>Surface pressure</span> ${p.atmosphere.pressure}</p>
          ${atmosphereChart(p.atmosphere)}
        </div>
      </section>

      <section class="split reveal" aria-labelledby="surface-title">
        <h2 id="surface-title">${p.category === 'terrestrial' ? 'Surface' : 'Interior and rings'}</h2>
        <div>
          <p>${p.surface}</p>
          ${definitionList([
            ['Average density', `${formatNumber(p.density)} kg/m³`],
            ['Escape velocity', `${formatNumber(p.escapeVelocity)} km/s`],
            ['Global magnetic field', p.magneticField ? 'Yes' : 'No'],
            ['Rings', p.rings ? 'Yes' : 'No'],
          ], 'mini-stats')}
        </div>
      </section>

      <section class="split reveal" aria-labelledby="orbit-title">
        <h2 id="orbit-title">Orbit and rotation</h2>
        <div class="orbit-grid">
          <div>
            <p>${p.orbitText}</p>
            ${definitionList([
              ['Closest to the Sun', formatDistance(p.perihelion)],
              ['Farthest from the Sun', formatDistance(p.aphelion)],
              ['Average orbital speed', `${formatNumber(p.orbitalVelocity)} km/s`],
              ['Rotation period', formatRotation(p.rotationHours)],
              ['Axial tilt', `${formatNumber(p.tilt, 1)}°`],
              ['Orbital eccentricity', formatNumber(p.eccentricity, 3)],
            ], 'mini-stats')}
          </div>
          ${orbitMap(p)}
        </div>
      </section>

      <section class="split reveal" aria-labelledby="moons-title">
        <h2 id="moons-title">Moons</h2>
        <div><p>${p.moonText}</p>${moonList(p)}</div>
      </section>

      <section class="split reveal" aria-labelledby="discoveries-title">
        <h2 id="discoveries-title">Discoveries</h2>
        <ol class="timeline">${p.discoveries.map(([year, text]) => `<li><span>${year}</span><p>${text}</p></li>`).join('')}</ol>
      </section>

      ${facts.length ? `
      <section class="related reveal" aria-labelledby="related-title">
        <div class="section-head">
          <h2 id="related-title">Related space facts</h2>
          <a class="text-link" href="facts.html">All space facts ${icon('arrow-right')}</a>
        </div>
        <div class="fact-grid">${facts.map((f) => factCard(f)).join('')}</div>
      </section>` : ''}

      <p class="sources small muted">Sources: <a href="${DATA_SOURCES.physical.url}">${DATA_SOURCES.physical.label}</a>, updated ${DATA_SOURCES.physical.date}. Moon count: <a href="${DATA_SOURCES.moons.url}">${DATA_SOURCES.moons.label}</a>, checked ${DATA_SOURCES.moons.date}.</p>
    </div>

    <nav class="planet-nav" aria-label="Other planets">
      <a href="${planetUrl(previous.id)}" rel="prev">
        <img src="${planetImage(previous.id)}" alt="" width="900" height="900" loading="lazy">
        <span><small>${icon('arrow-left')} Previous planet</small>${previous.name}</span>
      </a>
      <a href="${planetUrl(next.id)}" rel="next">
        <span><small>Next planet ${icon('arrow-right')}</small>${next.name}</span>
        <img src="${planetImage(next.id)}" alt="" width="900" height="900" loading="lazy">
      </a>
    </nav>`;
}

/** Shown when the address has no planet name, or one we don't know. */
const notFound = () => `
  <div class="wrap page-head">
    <h1>Choose a planet</h1>
    <p class="lede">This address doesn’t match any of the eight planets. Pick one to continue.</p>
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

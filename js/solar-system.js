/**
 * solar-system.js: controls for the explorer page.
 *
 * The planet list and information panel work without WebGL. The 3D scene is
 * loaded on demand, so if it fails the rest of the page carries on.
 */

import {
  PLANETS, getPlanet, categoryLabel, planetUrl, planetImage,
  formatNumber, formatKm, formatDistance, formatPeriod, formatRotation, formatTemp,
} from './planet-data.js';
import { t, plural, formatDate } from './i18n.js';
import { icon, prefersReducedMotion } from './ui.js';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const canvas = $('#scene');
const panel = $('#planet-panel');
const picker = $('#planet-picker');
const playButton = $('#play');
const speed = $('#speed');
const speedOutput = $('#speed-value');
const dateOutput = $('#sim-date');

let scene = null;
let selected = null; // the chosen planet's id, or null for the overview
let playing = !prefersReducedMotion();

/* Planet list and panel ------------------------------------------------------ */

picker.innerHTML = `
  <button type="button" data-planet="" aria-pressed="true"><span class="picker-sun" aria-hidden="true"></span>${t('Overview')}</button>
  ${PLANETS.map((p) => `
    <button type="button" data-planet="${p.id}" aria-pressed="false">
      <img src="${planetImage(p.id)}" alt="" width="28" height="28">${p.name}
    </button>`).join('')}`;

function showPanel(planet) {
  const rows = [
    ['Diameter', formatKm(planet.diameterKm)],
    ['Average distance from Sun', formatDistance(planet.distance)],
    ['Orbital period', formatPeriod(planet.orbitalPeriod)],
    ['Rotation period', formatRotation(planet.rotationHours)],
    ['Average temperature', formatTemp(planet.temp.mean)],
    ['Known moons', formatNumber(planet.moons)],
  ];
  panel.innerHTML = `
    <button class="icon-btn panel-close" type="button" aria-label="${t('Close panel and return to overview')}">${icon('x')}</button>
    <h2>${planet.name}</h2>
    <p class="panel-type">${categoryLabel(planet)}</p>
    <p class="panel-text">${planet.short}</p>
    <dl>${rows.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <a class="btn btn-primary" href="${planetUrl(planet.id)}">${t('VIEW PLANET DETAILS')} ${icon('arrow-right', 'icon-go')}</a>`;
  panel.hidden = false;
  panel.scrollTop = 0;
  panel.querySelector('.panel-close').addEventListener('click', () => {
    select(null);
    picker.querySelector('button').focus();
  });
}

/** Keep the focused planet clear of the panel: beside it on wide screens, above it on small ones. */
function updateViewShift() {
  if (!scene) return;
  if (!selected) scene.setViewShift(0, 0);
  else if (window.matchMedia('(max-width: 999px) and (min-height: 561px)').matches) scene.setViewShift(0, 0.21);
  else scene.setViewShift(0.07, 0);
}
window.addEventListener('resize', updateViewShift);

/** Select a planet, or null to return to the whole system. */
function select(id) {
  const planet = getPlanet(id);
  selected = planet?.id ?? null;
  picker.querySelectorAll('button').forEach((b) => {
    const isActive = b.dataset.planet === (planet?.id ?? '');
    b.setAttribute('aria-pressed', String(isActive));
    if (isActive) {
      // Scroll the strip sideways only; scrollIntoView would also move the page
      picker.scrollTo({ left: b.offsetLeft - (picker.clientWidth - b.offsetWidth) / 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  });
  stage.classList.toggle('has-panel', Boolean(planet));
  if (planet) {
    showPanel(planet);
    scene?.focus(planet.id);
  } else {
    panel.hidden = true;
    scene?.overview();
  }
  updateViewShift();
  const url = new URL(location.href);
  if (planet) url.searchParams.set('planet', planet.id);
  else url.searchParams.delete('planet');
  history.replaceState(null, '', url);
}

picker.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) select(button.dataset.planet || null);
});

/* Time controls --------------------------------------------------------------- */

/** The slider is logarithmic: 0 to 100 maps to 0.1 to 1,000 days per second. */
const sliderToDays = (value) => 10 ** (value / 25 - 1);

function applySpeed() {
  const days = sliderToDays(Number(speed.value));
  const digits = days < 10 ? 1 : 0;
  const text = t('{n} {days} per second', { n: formatNumber(days, digits), days: plural(Number(days.toFixed(digits)), 'day') });
  speedOutput.textContent = text;
  speed.setAttribute('aria-valuetext', text);
  if (scene) scene.daysPerSecond = days;
}

function setPlaying(value) {
  playing = value;
  if (scene) scene.playing = value;
  playButton.innerHTML = icon(value ? 'pause' : 'play');
  playButton.setAttribute('aria-label', t(value ? 'Pause the animation' : 'Play the animation'));
}

let shownDate = '';
function showDate(time) {
  const text = formatDate(time, true);
  if (text === shownDate) return;
  shownDate = text;
  dateOutput.textContent = text;
}

playButton.addEventListener('click', () => setPlaying(!playing));
speed.addEventListener('input', applySpeed);
$('#today').addEventListener('click', () => {
  if (scene) scene.time = Date.now();
});
$('#zoom-in').addEventListener('click', () => scene?.zoom(0.75));
$('#zoom-out').addEventListener('click', () => scene?.zoom(1.33));
$('#reset').addEventListener('click', () => select(null));

/* Fullscreen ---------------------------------------------------------------------- */

const fullscreenButton = $('#fullscreen');
if (!document.fullscreenEnabled) fullscreenButton.hidden = true; // e.g. Safari on iPhone
fullscreenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await stage.requestFullscreen();
  } catch (error) {
    console.warn('Fullscreen was refused by the browser.', error);
  }
});
document.addEventListener('fullscreenchange', () => {
  const on = Boolean(document.fullscreenElement);
  fullscreenButton.innerHTML = icon(on ? 'minimize' : 'maximize');
  fullscreenButton.setAttribute('aria-label', t(on ? 'Exit fullscreen' : 'Enter fullscreen'));
});

/* Keyboard ------------------------------------------------------------------------- */

canvas.addEventListener('keydown', (event) => {
  if (!scene) return;
  const actions = {
    ArrowLeft: () => scene.rotate(-0.12, 0),
    ArrowRight: () => scene.rotate(0.12, 0),
    ArrowUp: () => scene.rotate(0, -0.1),
    ArrowDown: () => scene.rotate(0, 0.1),
    '+': () => scene.zoom(0.85),
    '=': () => scene.zoom(0.85),
    '-': () => scene.zoom(1.18),
    0: () => select(null),
    ' ': () => setPlaying(!playing),
  };
  const digit = Number(event.key);
  const action = digit >= 1 && digit <= 8 ? () => select(PLANETS[digit - 1].id) : actions[event.key];
  if (!action || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  action();
});
stage.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.hidden && !document.fullscreenElement) {
    select(null);
    canvas.focus();
  }
});

/* Start-up --------------------------------------------------------------------------- */

function showFallback() {
  scene = null;
  stage.classList.add('no-webgl');
  $('#loader').hidden = true;
  $('#fallback').hidden = false;
  document.querySelectorAll('[data-needs-3d]').forEach((el) => { el.hidden = true; });
}

async function startScene() {
  const loader = $('#loader');
  const bar = $('#loader-bar');
  const percent = $('#loader-percent');
  try {
    const { SolarScene } = await import('./solar-scene.js');
    const created = new SolarScene(canvas, {
      labels: $('#labels'),
      reducedMotion: prefersReducedMotion(),
      onSelect: select,
      onFrame: showDate,
    });
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      created.renderer.setAnimationLoop(null);
      showFallback();
    });
    const { failed } = await created.load((fraction) => {
      bar.style.transform = `scaleX(${fraction})`;
      percent.textContent = `${Math.round(fraction * 100)}%`;
    });
    scene = created;
    scene.playing = playing;
    applySpeed();
    scene.start();
    if (failed) $('#texture-warning').hidden = false;
    loader.classList.add('is-done');
    setTimeout(() => { loader.hidden = true; }, prefersReducedMotion() ? 0 : 700);
    if (selected) scene.focus(selected);
    updateViewShift();

    // Free GPU memory when leaving for good, but not when the page is cached for "back"
    window.addEventListener('pagehide', (event) => {
      if (!event.persisted) created.dispose();
    });
  } catch (error) {
    console.warn('The 3D view could not start, so the simplified view is shown.', error);
    showFallback();
  }
}

const requested = getPlanet(new URLSearchParams(location.search).get('planet'));
setPlaying(playing);
applySpeed();
if (requested) select(requested.id);
startScene();

/**
 * comparison.js: compare two planets side by side.
 * The choice is kept in the address, e.g. compare.html?a=earth&b=mars
 */

import { PLANETS, METRICS, DATA_SOURCES, getPlanet, planetUrl, planetImage, imageExtentKm, formatNumber } from './planet-data.js';

const selects = [document.querySelector('#planet-a'), document.querySelector('#planet-b')];
const output = document.querySelector('#comparison');

for (const select of selects) {
  select.innerHTML = `<option value="">Choose a planet</option>${PLANETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}`;
  select.addEventListener('change', update);
}

/** Round to something easy to read: 11.2, 1.07, 318. */
const readable = (n) => formatNumber(n, n >= 100 ? 0 : n >= 1.1 ? 1 : 2);

/** Describe how the two values differ, in words that suit the metric. */
function difference(metric, a, b) {
  const [x, y] = [metric.value(a), metric.value(b)];
  if (x === y) return { winner: null, text: 'The same' };
  const winner = x > y ? a : b;
  const [high, low] = x > y ? [x, y] : [y, x];

  // Ratios make no sense for °C, or for counts where one side is zero
  if (metric.id === 'temperature') return { winner, text: `${winner.name} is ${formatNumber(high - low, 0)} °C warmer` };
  if (metric.id === 'moons') {
    const extra = high - low;
    return { winner, text: `${winner.name} has ${formatNumber(extra)} more` };
  }
  const word = { diameter: 'wider', mass: 'as massive', gravity: 'as strong', distance: 'as far', orbit: 'as long', rotation: 'as long' }[metric.id];
  const ratio = high / low;
  if (metric.id === 'diameter') return { winner, text: ratio < 1.1 ? `${winner.name} is ${formatNumber((ratio - 1) * 100, 1)}% wider` : `${winner.name} is ${readable(ratio)} times as wide` };
  return { winner, text: `${winner.name}: ${readable(ratio)} times ${word}` };
}

function valueCell(metric, planet, isHigher) {
  const suffix = metric.suffix?.(planet);
  return `<td class="${isHigher ? 'is-higher' : ''}">
    <span>${formatNumber(metric.value(planet), metric.digits)}</span>${metric.unit ? ` <small>${metric.unit}</small>` : ''}${suffix ? ` <small>(${suffix})</small>` : ''}</td>`;
}

/** Both images use the same km-per-pixel, so the planets appear at true relative size. */
function sizeView(a, b) {
  const widest = Math.max(imageExtentKm(a), imageExtentKm(b));
  const figure = (p) => `
    <a class="size-planet" href="${planetUrl(p.id)}">
      <span class="size-frame"><img src="${planetImage(p.id)}" alt="" width="900" height="900" style="width: ${((imageExtentKm(p) / widest) * 100).toFixed(2)}%"></span>
      <span class="size-name">${p.name}</span>
      <span class="muted">${formatNumber(p.diameterKm)} km wide</span>
    </a>`;
  return `<div class="size-view">${figure(a)}${figure(b)}</div>
    <p class="small muted size-caption">Shown at the same scale, by equatorial diameter.</p>`;
}

function table(a, b) {
  return `
    <div class="table-scroll" tabindex="0" role="region" aria-label="Comparison table">
      <table class="compare-table">
        <thead><tr><th scope="col">Measurement</th><th scope="col">${a.name}</th><th scope="col">${b.name}</th><th scope="col">Difference</th></tr></thead>
        <tbody>${METRICS.map((m) => {
          const { winner, text } = difference(m, a, b);
          return `<tr><th scope="row">${m.label}<small>${m.note}</small></th>${valueCell(m, a, winner === a)}${valueCell(m, b, winner === b)}<td class="difference">${text}</td></tr>`;
        }).join('')}</tbody>
      </table>
    </div>
    <p class="small muted">The higher value in each row is marked. Source: <a href="${DATA_SOURCES.physical.url}">${DATA_SOURCES.physical.label}</a>, updated ${DATA_SOURCES.physical.date}. Moons: <a href="${DATA_SOURCES.moons.url}">JPL</a>, ${DATA_SOURCES.moons.date}.</p>`;
}

function update() {
  const [a, b] = selects.map((s) => getPlanet(s.value));
  // A planet can't be compared with itself, so disable it in the other list
  selects.forEach((select, i) => {
    for (const option of select.options) option.disabled = option.value !== '' && option.value === selects[1 - i].value;
  });

  if (a && b) output.innerHTML = sizeView(a, b) + table(a, b);
  else output.innerHTML = `<div class="empty"><h2>${a || b ? 'Choose one more planet' : 'Choose two planets'}</h2><p>The comparison appears here as soon as both are selected.</p></div>`;

  const url = new URL(location.href);
  [['a', a], ['b', b]].forEach(([key, p]) => (p ? url.searchParams.set(key, p.id) : url.searchParams.delete(key)));
  history.replaceState(null, '', url);
}

document.querySelector('#clear-comparison').addEventListener('click', () => {
  selects.forEach((s) => { s.value = ''; });
  update();
  selects[0].focus();
});

const params = new URLSearchParams(location.search);
const first = getPlanet(params.get('a'));
const second = getPlanet(params.get('b'));
if (first || second) {
  selects[0].value = first?.id ?? '';
  selects[1].value = second && second !== first ? second.id : '';
} else {
  selects[0].value = 'earth';
  selects[1].value = 'jupiter';
}
update();

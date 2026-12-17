/**
 * charts.js: one measurement for all eight planets.
 *
 * Form follows the data. Diameter and gravity start at zero, so they are bars.
 * Mass, distance and orbital period span several powers of ten, so they are
 * dots on a logarithmic scale (a bar's length would be meaningless there).
 * Distance and temperature also show a minimum-to-maximum range.
 */

import { PLANETS, DATA_SOURCES, formatNumber } from './planet-data.js';
import { t } from './i18n.js';
import { setupChips } from './ui.js';

const CHARTS = [
  { id: 'diameter', label: 'Diameter', unit: 'km', title: 'Equatorial diameter, in kilometres', type: 'bar', domain: [0, 150000], ticks: [0, 50000, 100000, 150000], value: (p) => p.diameterKm },
  { id: 'mass', label: 'Mass', unit: '× 10²⁴ kg', title: 'Mass, in 10²⁴ kilograms', type: 'dot', log: true, domain: [0.1, 10000], ticks: [0.1, 1, 10, 100, 1000, 10000], value: (p) => p.mass, digits: 3 },
  { id: 'orbit', label: 'Orbital period', unit: 'Earth days', title: 'Orbital period, in Earth days', type: 'dot', log: true, domain: [10, 100000], ticks: [10, 100, 1000, 10000, 100000], value: (p) => p.orbitalPeriod },
  { id: 'distance', label: 'Distance from the Sun', unit: 'million km', title: 'Distance from the Sun, in millions of kilometres', type: 'dot', log: true, domain: [10, 10000], ticks: [10, 100, 1000, 10000], value: (p) => p.distance, range: (p) => [p.perihelion, p.aphelion], rangeLabel: 'closest to farthest' },
  { id: 'gravity', label: 'Gravity', unit: 'm/s²', title: 'Gravity, in metres per second squared', type: 'bar', domain: [0, 25], ticks: [0, 5, 10, 15, 20, 25], value: (p) => p.gravity, note: 'At the surface for rocky planets, and at the 1-bar pressure level for giants.' },
  { id: 'temperature', label: 'Temperature', unit: '°C', title: 'Average temperature, in degrees Celsius', type: 'dot', domain: [-250, 500], ticks: [-200, -100, 0, 100, 200, 300, 400, 500], value: (p) => p.temp.mean, range: (p) => (p.temp.min === null ? null : [p.temp.min, p.temp.max]), rangeLabel: 'approximate minimum to maximum', note: 'At the surface for rocky planets, and at the 1-bar pressure level for giants. Surface extremes are shown for Mercury, Earth and Mars. Venus is nearly the same temperature everywhere.' },
].map((c) => ({
  ...c,
  label: t(c.label),
  unit: t(c.unit),
  title: t(c.title),
  note: c.note && t(c.note),
  rangeLabel: c.rangeLabel && t(c.rangeLabel),
}));

const chartBox = document.querySelector('#chart');
const tableBox = document.querySelector('#chart-table');
const filter = document.querySelector('#metric-filter');
const toggle = document.querySelector('#toggle-table');

const sourceLine = t('Source: {a}, updated {dateA}.', {
  a: `<a href="${DATA_SOURCES.physical.url}">${DATA_SOURCES.physical.label}</a>`,
  dateA: DATA_SOURCES.physical.date,
});
const fromTo = ([a, b]) => t('{a} to {b}', { a: formatNumber(a), b: formatNumber(b) });
const position = ({ domain: [min, max], log }, v) =>
  100 * (log ? Math.log10(v / min) / Math.log10(max / min) : (v - min) / (max - min));

function drawChart(c) {
  const at = (v) => `${position(c, v).toFixed(2)}%`;
  const grid = c.ticks.map((t) => `<span class="gridline${t === 0 ? ' is-zero' : ''}" style="left: ${at(t)}"></span>`).join('');
  const rows = PLANETS.map((p) => {
    const v = c.value(p);
    const range = c.range?.(p);
    const mark = c.type === 'bar'
      ? `<span class="bar" style="width: ${at(v)}"></span>`
      : `${range ? `<span class="range" style="left: ${at(range[0])}; width: ${(position(c, range[1]) - position(c, range[0])).toFixed(2)}%"></span>` : ''}<span class="dot" style="left: ${at(v)}"></span>`;
    const value = `${formatNumber(v, c.digits ?? 1)} ${c.unit}`;
    const detail = [c.range ? t('Average {value}', { value }) : value];
    if (range) {
      const [a, b] = range.map((n) => formatNumber(n));
      detail.push(t(c.id === 'distance' ? 'Closest {a}, farthest {b}' : 'Minimum {a}, maximum {b}', { a, b }));
    }
    return `
      <li data-tip="${detail.join('|')}" data-name="${p.name}">
        <span class="row-name">${p.name}</span>
        <span class="track" aria-hidden="true">${grid}${mark}</span>
        <span class="row-value">${formatNumber(v, c.digits ?? 1)}${range ? `<span class="visually-hidden">, ${c.rangeLabel}: ${fromTo(range)}</span>` : ''}</span>
      </li>`;
  }).join('');
  chartBox.innerHTML = `
    <figure class="chart">
      <figcaption>
        <h3>${c.title}</h3>
        ${c.range ? `<p class="legend"><span><i class="key-dot"></i>${t('Average')}</span><span><i class="key-range"></i>${c.rangeLabel[0].toUpperCase() + c.rangeLabel.slice(1)}</span></p>` : ''}
      </figcaption>
      <ul class="rows">${rows}</ul>
      <div class="axis" aria-hidden="true"><span class="axis-track">${c.ticks.map((t) => `<span style="left: ${at(t)}">${formatNumber(t)}</span>`).join('')}</span></div>
      <p class="small muted">${c.log ? `${t('Logarithmic scale: each gridline is 10 times the one before.')} ` : ''}${c.note ? `${c.note} ` : ''}${sourceLine}</p>
      <div class="chart-tip" role="presentation" hidden></div>
    </figure>`;
}

/* Tooltip that follows the pointer along a row */
chartBox.addEventListener('pointermove', (event) => {
  const tip = chartBox.querySelector('.chart-tip');
  const row = event.target.closest('li[data-tip]');
  if (!tip) return;
  tip.hidden = !row;
  if (!row) return;
  const name = document.createElement('strong');
  name.textContent = row.dataset.name;
  tip.replaceChildren(name, ...row.dataset.tip.split('|').map((line) => Object.assign(document.createElement('span'), { textContent: line })));
  const box = chartBox.firstElementChild.getBoundingClientRect();
  const x = Math.min(event.clientX - box.left + 16, box.width - tip.offsetWidth - 8);
  tip.style.transform = `translate(${Math.max(x, 8)}px, ${event.clientY - box.top + 18}px)`;
});
chartBox.addEventListener('pointerleave', () => {
  const tip = chartBox.querySelector('.chart-tip');
  if (tip) tip.hidden = true;
});

/* The same data as a table */
const temperatureRange = (p) => (p.temp.min === null ? t('Not given') : fromTo([p.temp.min, p.temp.max]));
tableBox.innerHTML = `
  <div class="table-scroll" tabindex="0" role="region" aria-label="${t('All planet statistics')}">
    <table class="data-table">
      <thead><tr><th scope="col">${t('Planet')}</th>${CHARTS.map((c) => `<th scope="col">${c.range ? t('{label}, average', { label: c.label }) : c.label}<small>${c.unit}</small></th>${c.id === 'distance' ? `<th scope="col">${t('Closest to farthest')}<small>${t('million km')}</small></th>` : ''}`).join('')}<th scope="col">${t('Minimum to maximum')}<small>°C</small></th></tr></thead>
      <tbody>${PLANETS.map((p) => `<tr><th scope="row">${p.name}</th>${CHARTS.map((c) => `<td>${formatNumber(c.value(p), c.digits ?? 1)}</td>${c.id === 'distance' ? `<td>${fromTo([p.perihelion, p.aphelion])}</td>` : ''}`).join('')}<td>${temperatureRange(p)}</td></tr>`).join('')}</tbody>
    </table>
  </div>
  <p class="small muted">${CHARTS.at(-1).note} ${sourceLine}</p>`;

filter.innerHTML = CHARTS.map((c, i) => `<button class="chip" type="button" data-filter="${c.id}" aria-pressed="${i === 0}">${c.label}</button>`).join('');
setupChips(filter, (id) => drawChart(CHARTS.find((c) => c.id === id)));
drawChart(CHARTS[0]);

toggle.addEventListener('click', () => {
  const showTable = tableBox.hidden;
  tableBox.hidden = !showTable;
  chartBox.hidden = showTable;
  filter.hidden = showTable;
  toggle.setAttribute('aria-pressed', String(showTable));
  toggle.textContent = t(showTable ? 'Show as chart' : 'Show as table');
});

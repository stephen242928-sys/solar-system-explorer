/**
 * orbits.js: where each planet is on a given date, and how real distances
 * and sizes are compressed to fit on screen.
 *
 * Orbital elements and method: E. M. Standish, "Keplerian Elements for
 * Approximate Positions of the Major Planets", JPL, valid 1800 to 2050.
 * https://ssd.jpl.nasa.gov/planets/approx_pos.html
 */

const RAD = Math.PI / 180;
const J2000 = Date.UTC(2000, 0, 1, 12);
export const MS_PER_DAY = 86_400_000;
const DAYS_PER_CENTURY = 36525;

/**
 * [value at J2000, change per century] for:
 * a (au), e, inclination, mean longitude, longitude of perihelion,
 * longitude of ascending node (all angles in degrees)
 */
const ELEMENTS = {
  mercury: [[0.38709927, 0.00000037], [0.20563593, 0.00001906], [7.00497902, -0.00594749], [252.2503235, 149472.67411175], [77.45779628, 0.16047689], [48.33076593, -0.12534081]],
  venus: [[0.72333566, 0.0000039], [0.00677672, -0.00004107], [3.39467605, -0.0007889], [181.9790995, 58517.81538729], [131.60246718, 0.00268329], [76.67984255, -0.27769418]],
  earth: [[1.00000261, 0.00000562], [0.01671123, -0.00004392], [-0.00001531, -0.01294668], [100.46457166, 35999.37244981], [102.93768193, 0.32327364], [0, 0]],
  mars: [[1.52371034, 0.00001847], [0.0933941, 0.00007882], [1.84969142, -0.00813131], [-4.55343205, 19140.30268499], [-23.94362959, 0.44441088], [49.55953891, -0.29257343]],
  jupiter: [[5.202887, -0.00011607], [0.04838624, -0.00013253], [1.30439695, -0.00183714], [34.39644051, 3034.74612775], [14.72847983, 0.21252668], [100.47390909, 0.20469106]],
  saturn: [[9.53667594, -0.0012506], [0.05386179, -0.00050991], [2.48599187, 0.00193609], [49.95424423, 1222.49362201], [92.59887831, -0.41897216], [113.66242448, -0.28867794]],
  uranus: [[19.18916464, -0.00196176], [0.04725744, -0.00004397], [0.77263783, -0.00242939], [313.23810451, 428.48202785], [170.9542763, 0.40805281], [74.01692503, 0.04240589]],
  neptune: [[30.06992276, 0.00026291], [0.00859048, 0.00005105], [1.77004347, 0.00035372], [-55.12002969, 218.45945325], [44.96476227, -0.32241464], [131.78422574, -0.00508664]],
};

const daysSinceJ2000 = (time) => (time - J2000) / MS_PER_DAY;

function elementsAt(id, days) {
  const t = days / DAYS_PER_CENTURY;
  const [a, e, i, L, peri, node] = ELEMENTS[id].map(([value, rate]) => value + rate * t);
  return { a, e, i: i * RAD, node: node * RAD, argPeri: (peri - node) * RAD, meanAnomaly: ((L - peri) % 360) * RAD };
}

/** Solve Kepler's equation M = E − e·sin(E) by Newton's method. */
function eccentricAnomaly(M, e) {
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 8; k++) {
    const step = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= step;
    if (Math.abs(step) < 1e-9) break;
  }
  return E;
}

/** Position in au for a given eccentric anomaly, in Three.js axes (y is north of the ecliptic). */
function pointOnOrbit({ a, e, i, node, argPeri }, E) {
  const x = a * (Math.cos(E) - e);
  const y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const [cw, sw, cn, sn, ci, si] = [Math.cos(argPeri), Math.sin(argPeri), Math.cos(node), Math.sin(node), Math.cos(i), Math.sin(i)];
  const ex = (cw * cn - sw * sn * ci) * x + (-sw * cn - cw * sn * ci) * y;
  const ey = (cw * sn + sw * cn * ci) * x + (-sw * sn + cw * cn * ci) * y;
  const ez = sw * si * x + cw * si * y;
  return [ex, ez, -ey];
}

/* Visual scale -------------------------------------------------------------- */

/** Compressed distance: grows with the square root of the real one. Input in au. */
export const visualDistance = (au) => 8 + 20 * Math.sqrt(au);

/** Compressed radius: the square root of the real size, with Earth as 1. */
export const visualRadius = (diameterKm) => Math.sqrt(diameterKm / 12756);

/** Move a point in au along its own direction so that its distance is compressed. */
function compress([x, y, z]) {
  const r = Math.hypot(x, y, z);
  const k = visualDistance(r) / r;
  return [x * k, y * k, z * k];
}

/** Real heliocentric position in au. `time` is a timestamp in milliseconds. */
export function realPosition(id, time) {
  const el = elementsAt(id, daysSinceJ2000(time));
  return pointOnOrbit(el, eccentricAnomaly(el.meanAnomaly, el.e));
}

export const scenePosition = (id, time) => compress(realPosition(id, time));

/** Points along a planet's whole orbit, compressed for display. */
export function orbitPath(id, time, segments = 512) {
  const el = elementsAt(id, daysSinceJ2000(time));
  return Array.from({ length: segments }, (_, k) => compress(pointOnOrbit(el, (k / segments) * Math.PI * 2)));
}

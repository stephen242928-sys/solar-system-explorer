/**
 * planet-data.js: the single source of truth for planetary data.
 *
 * Every page (directory, detail, comparison, charts, search, 3D explorer)
 * reads from this file. Change a value here and it changes everywhere.
 *
 * Units
 *   diameterKm        equatorial diameter, km
 *   mass              10^24 kg
 *   gravity           m/s², at the surface (rocky planets) or the 1-bar level (giants)
 *   distance          semi-major axis (average distance from the Sun), million km
 *   perihelion        closest distance to the Sun, million km
 *   aphelion          farthest distance from the Sun, million km
 *   orbitalPeriod     Earth days
 *   rotationHours     one spin relative to the stars, hours; negative = retrograde
 *   dayHours          noon to noon (solar day), hours
 *   temp.mean         °C, at the surface (rocky planets) or the 1-bar level (giants)
 *   temp.min/max      °C, approximate surface extremes; null where there is no surface
 */

import { t, locale, plural, formatDate, formatNumber } from './i18n.js';

export { formatNumber };

export const DATA_SOURCES = {
  physical: {
    label: t('NASA NSSDC Planetary Fact Sheet'),
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
    date: formatDate('2026-11-13T12:00'),
  },
  moons: {
    label: t('JPL Planetary Satellite Discovery Circumstances'),
    url: 'https://ssd.jpl.nasa.gov/sats/discovery.html',
    date: formatDate('2026-12-17T12:00'),
  },
  orbits: {
    label: 'JPL Approximate Positions of the Planets',
    url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
  },
};

export const CATEGORIES = {
  terrestrial: { label: t('Terrestrial planet'), plural: t('Terrestrial planets') },
  'gas-giant': { label: t('Gas giant'), plural: t('Gas giants') },
  'ice-giant': { label: t('Ice giant'), plural: t('Ice giants') },
};

/** Ordered from the Sun outward. The English text here is replaced by js/locales/ in other languages. */
export const PLANETS = [
  {
    id: 'mercury',
    name: 'Mercury',
    category: 'terrestrial',
    color: '#A9A29B',
    subtitle: 'The swift, scorched world',
    tagline: 'The smallest planet, and the fastest around the Sun.',
    short: 'A cratered, almost airless world that swings between furnace heat by day and deep cold by night.',
    description: [
      'Mercury is the smallest planet in the Solar System, only about 40 percent wider than our Moon. It is also the closest to the Sun, completing an orbit every 88 Earth days at an average speed of 47 kilometres per second.',
      'With no real atmosphere to hold heat, Mercury has the widest temperature swing of any planet. Beneath its battered crust lies an oversized metallic core that takes up about 85 percent of the planet’s radius.',
    ],
    diameterKm: 4879, mass: 0.330, gravity: 3.7, density: 5429, escapeVelocity: 4.3,
    distance: 57.9, perihelion: 46.0, aphelion: 69.8,
    orbitalPeriod: 88.0, orbitalVelocity: 47.4, inclination: 7.0, eccentricity: 0.206,
    rotationHours: 1407.6, dayHours: 4222.6, tilt: 0.034,
    temp: { mean: 167, min: -180, max: 430 },
    moons: 0, rings: false, magneticField: true,
    majorMoons: [],
    moonText: 'Mercury has no moons. It sits so close to the Sun that a moon would struggle to keep a stable orbit against solar gravity.',
    atmosphere: {
      text: 'Mercury has only an exosphere, a trace of atoms knocked off the surface by the solar wind and small impacts. It is so thin that its atoms rarely collide with one another.',
      pressure: 'Effectively zero',
      gases: [['Oxygen', null], ['Sodium', null], ['Hydrogen', null], ['Helium', null], ['Potassium', null]],
    },
    surface: 'Grey-brown rock, saturated with impact craters and crossed by cliffs called lobate scarps, which formed as the planet cooled and shrank. The Caloris Basin, about 1,550 km across, is one of the largest impact features in the Solar System.',
    orbitText: 'Mercury follows the most elongated orbit of any planet, so its distance from the Sun varies by more than 23 million km. It spins exactly three times for every two orbits, which makes one sunrise-to-sunrise day last 176 Earth days.',
    discoveries: [
      ['1974–75', 'Mariner 10 makes the first flybys and discovers Mercury’s magnetic field.'],
      ['2011–15', 'MESSENGER becomes the first spacecraft to orbit Mercury and maps the whole planet.'],
      ['2012', 'MESSENGER data support water ice in permanently shadowed polar craters.'],
    ],
  },
  {
    id: 'venus',
    name: 'Venus',
    category: 'terrestrial',
    color: '#E3BE7F',
    subtitle: 'The veiled greenhouse',
    tagline: 'Nearly Earth’s size, and hot enough to melt lead.',
    short: 'A rocky planet wrapped in thick carbon dioxide, where a runaway greenhouse effect makes the hottest surface of any planet.',
    description: [
      'Venus is close to Earth in size and mass, but its surface is a different place entirely. A dense carbon dioxide atmosphere traps heat so effectively that Venus is hotter than Mercury, despite being almost twice as far from the Sun.',
      'Venus also spins backwards, and very slowly. One full turn takes longer than one trip around the Sun. Seen from the surface, the Sun would rise in the west and set in the east.',
    ],
    diameterKm: 12104, mass: 4.87, gravity: 8.9, density: 5243, escapeVelocity: 10.4,
    distance: 108.2, perihelion: 107.5, aphelion: 108.9,
    orbitalPeriod: 224.7, orbitalVelocity: 35.0, inclination: 3.4, eccentricity: 0.007,
    rotationHours: -5832.5, dayHours: 2802.0, tilt: 177.4,
    temp: { mean: 464, min: null, max: null, note: 'Nearly uniform across the planet, day and night' },
    moons: 0, rings: false, magneticField: false,
    majorMoons: [],
    moonText: 'Venus has no moons. Along with Mercury, it is one of only two planets without one.',
    atmosphere: {
      text: 'The densest atmosphere of any rocky planet. Clouds of sulfuric acid hide the surface completely, and upper-level winds circle the planet in about four Earth days.',
      pressure: '92 bars, about 92 times sea level on Earth',
      gases: [['Carbon dioxide', 96.5], ['Nitrogen', 3.5]],
    },
    surface: 'Volcanic plains cover most of the planet, with two large highland regions, Ishtar Terra and Aphrodite Terra. The tallest mountains, Maxwell Montes, rise about 11 km above the average surface.',
    orbitText: 'Venus has the most circular orbit of any planet. Its rotation is retrograde, meaning it turns in the opposite direction to most planets.',
    discoveries: [
      ['1962', 'Mariner 2 flies past Venus, the first successful visit to another planet.'],
      ['1970', 'Venera 7 makes the first soft landing on another planet and returns data from the surface.'],
      ['1990–94', 'Magellan maps about 98 percent of the surface by radar.'],
      ['2023', 'A new look at Magellan images finds a volcanic vent that changed shape in 1991, evidence of recent eruptions.'],
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    category: 'terrestrial',
    color: '#5C9DED',
    subtitle: 'The living world',
    tagline: 'The only place we know of where life exists.',
    short: 'Our home: an ocean-covered rocky planet with a nitrogen and oxygen atmosphere and one large moon.',
    description: [
      'Earth is the largest of the four rocky planets and the densest planet in the Solar System. It is the only world known to have stable liquid water on its surface, with oceans covering about 71 percent of it.',
      'Earth’s atmosphere, magnetic field and moderate distance from the Sun keep conditions suitable for life. Moving tectonic plates constantly recycle the crust, so most of the surface is young in geological terms.',
    ],
    diameterKm: 12756, mass: 5.97, gravity: 9.8, density: 5514, escapeVelocity: 11.2,
    distance: 149.6, perihelion: 147.1, aphelion: 152.1,
    orbitalPeriod: 365.2, orbitalVelocity: 29.8, inclination: 0.0, eccentricity: 0.017,
    rotationHours: 23.9, dayHours: 24.0, tilt: 23.4,
    temp: { mean: 15, min: -89, max: 57 },
    moons: 1, rings: false, magneticField: true,
    majorMoons: [['Moon', 3475, 'The fifth-largest moon in the Solar System, and the only other world people have walked on.']],
    moonText: 'Earth has one natural satellite. The Moon steadies Earth’s tilt and drives most of the ocean tides.',
    atmosphere: {
      text: 'Mostly nitrogen and oxygen, with a small but important share of greenhouse gases and water vapour. Nearly all of the oxygen was produced by living things.',
      pressure: '1 bar at sea level',
      gases: [['Nitrogen', 78.08], ['Oxygen', 20.95], ['Argon', 0.93]],
    },
    surface: 'Continents, ocean basins, ice sheets and volcanic mountain chains, all shaped by plate tectonics, water and life. The deepest point is the Challenger Deep, nearly 11 km below sea level.',
    orbitText: 'Earth’s average distance from the Sun defines the astronomical unit, about 149.6 million km. The 23.4° tilt of its axis, not its changing distance, causes the seasons.',
    discoveries: [
      ['1958', 'Explorer 1 leads to the discovery of the Van Allen radiation belts.'],
      ['1968', 'Apollo 8 astronauts photograph Earthrise from lunar orbit.'],
      ['1972', 'The first Landsat satellite begins a continuous record of Earth’s land surface.'],
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    category: 'terrestrial',
    color: '#D9734E',
    subtitle: 'The red frontier',
    tagline: 'A cold desert that once had rivers and lakes.',
    short: 'A dusty, cold desert world with the largest volcano in the Solar System and clear signs of ancient water.',
    description: [
      'Mars is about half the width of Earth, and its thin air and low temperatures make it a frozen desert. Its colour comes from iron minerals in the soil that have oxidised, or rusted.',
      'Dry river valleys, deltas and lakebeds show that Mars was once warmer and wetter. Finding out whether it ever supported microbial life is a central goal of the rovers exploring it.',
    ],
    diameterKm: 6792, mass: 0.642, gravity: 3.7, density: 3934, escapeVelocity: 5.0,
    distance: 228.0, perihelion: 206.7, aphelion: 249.3,
    orbitalPeriod: 687.0, orbitalVelocity: 24.1, inclination: 1.8, eccentricity: 0.094,
    rotationHours: 24.6, dayHours: 24.7, tilt: 25.2,
    temp: { mean: -65, min: -153, max: 20 },
    moons: 2, rings: false, magneticField: false,
    majorMoons: [
      ['Phobos', 22, 'Orbits three times a day and is slowly spiralling inward.'],
      ['Deimos', 12, 'The smaller, outer moon, with a smoother, dust-covered surface.'],
    ],
    moonText: 'Mars has two small, irregular moons, both discovered by Asaph Hall in August 1877.',
    atmosphere: {
      text: 'Thin and mostly carbon dioxide, with less than 1 percent of Earth’s surface pressure. It is still thick enough for clouds, dust devils and dust storms that can cover the planet.',
      pressure: 'About 0.006 bar',
      gases: [['Carbon dioxide', 95.1], ['Nitrogen', 2.59], ['Argon', 1.94], ['Oxygen', 0.16]],
    },
    surface: 'Olympus Mons, a shield volcano about 22 km high, is the tallest known volcano in the Solar System. Valles Marineris, a canyon system more than 4,000 km long, would stretch across the continental United States.',
    orbitText: 'A Martian day, or sol, is about 40 minutes longer than a day on Earth. Mars has a similar axial tilt, so it also has four seasons, each roughly twice as long as ours.',
    discoveries: [
      ['1971', 'Mariner 9 becomes the first spacecraft to orbit another planet and reveals Olympus Mons.'],
      ['2008', 'Phoenix confirms water ice just below the surface near the north pole.'],
      ['2012–', 'Curiosity finds that Gale Crater once held a lake with the chemistry needed for life.'],
      ['2021', 'Ingenuity makes the first powered, controlled flight on another planet.'],
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    category: 'gas-giant',
    color: '#D8A97C',
    subtitle: 'The giant of giants',
    tagline: 'More than twice as massive as all the other planets combined.',
    short: 'The largest planet: a banded ball of hydrogen and helium with a storm wider than Earth.',
    description: [
      'Jupiter is so large that about 11 Earths would fit side by side across its equator. It is made mostly of hydrogen and helium, the same ingredients as the Sun, and has no solid surface to stand on.',
      'Its stripes are cold, windy clouds of ammonia and water floating in the hydrogen and helium. The Great Red Spot, a storm wider than Earth, has been observed continuously since the 19th century.',
    ],
    diameterKm: 142984, mass: 1898, gravity: 23.1, density: 1326, escapeVelocity: 59.5,
    distance: 778.5, perihelion: 740.6, aphelion: 816.4,
    orbitalPeriod: 4331, orbitalVelocity: 13.1, inclination: 1.3, eccentricity: 0.049,
    rotationHours: 9.9, dayHours: 9.9, tilt: 3.1,
    temp: { mean: -110, min: null, max: null, note: 'Measured at the 1-bar pressure level' },
    moons: 115, rings: true, magneticField: true,
    majorMoons: [
      ['Io', 3643, 'The most volcanically active body in the Solar System.'],
      ['Europa', 3122, 'An icy shell that very likely covers a salty ocean.'],
      ['Ganymede', 5268, 'The largest moon of all, and the only one known to have its own magnetic field.'],
      ['Callisto', 4821, 'One of the most heavily cratered surfaces known.'],
    ],
    moonText: 'Jupiter has 115 known moons. The four largest were seen by Galileo in 1610, the first moons found orbiting another planet.',
    atmosphere: {
      text: 'Alternating bands of rising and sinking gas, driven by jet streams of up to about 540 km/h at the equator. Lightning and giant cyclones cluster near the poles.',
      pressure: 'No surface; pressure keeps rising with depth',
      gases: [['Hydrogen', 89.8], ['Helium', 10.2]],
    },
    surface: 'Jupiter has no solid surface. Deep inside, pressure squeezes hydrogen into a liquid that conducts electricity like a metal. Juno’s gravity measurements suggest a large, partly dissolved core.',
    orbitText: 'Jupiter takes almost 12 Earth years to circle the Sun, yet it spins once in just under 10 hours, the shortest day of any planet. That fast spin makes it bulge at the equator.',
    discoveries: [
      ['1610', 'Galileo Galilei discovers Io, Europa, Ganymede and Callisto.'],
      ['1979', 'Voyager 1 finds Jupiter’s faint rings and active volcanoes on Io.'],
      ['1995–2003', 'Galileo, the first spacecraft to orbit Jupiter, finds evidence of an ocean inside Europa.'],
      ['2016–', 'Juno orbits over the poles and reveals clusters of giant cyclones.'],
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    category: 'gas-giant',
    color: '#E4CB96',
    subtitle: 'The ringed jewel',
    tagline: 'A pale gold giant circled by rings of ice.',
    short: 'A gas giant with the brightest rings and the most known moons of any planet.',
    description: [
      'Saturn is the second-largest planet, and the least dense. On average it is lighter than water. Like Jupiter, it is mostly hydrogen and helium.',
      'Its main rings span about 280,000 km, yet are typically only about 10 metres thick. They are made of countless pieces of nearly pure water ice, from grains of dust to chunks as big as houses.',
    ],
    diameterKm: 120536, mass: 568, gravity: 9.0, density: 687, escapeVelocity: 35.5,
    distance: 1432.0, perihelion: 1357.6, aphelion: 1506.5,
    orbitalPeriod: 10747, orbitalVelocity: 9.7, inclination: 2.5, eccentricity: 0.052,
    rotationHours: 10.7, dayHours: 10.7, tilt: 26.7,
    temp: { mean: -140, min: null, max: null, note: 'Measured at the 1-bar pressure level' },
    moons: 293, rings: true, magneticField: true,
    majorMoons: [
      ['Titan', 5150, 'Larger than Mercury, with a thick nitrogen atmosphere and lakes of liquid methane.'],
      ['Rhea', 1528, 'Saturn’s second-largest moon, an ancient, icy, cratered world.'],
      ['Iapetus', 1469, 'One side is dark as coal, the other bright as snow.'],
      ['Dione', 1123, 'Bright ice cliffs run across its trailing side.'],
      ['Tethys', 1062, 'Almost entirely water ice, with a huge canyon and crater.'],
      ['Enceladus', 504, 'Sprays water from an underground ocean into space.'],
    ],
    moonText: 'Saturn has 293 known moons, more than all the other planets combined. Most are small, distant and captured from elsewhere.',
    atmosphere: {
      text: 'Softer-looking bands than Jupiter’s, under a layer of haze. Equatorial winds reach about 1,800 km/h, and a six-sided jet stream circles the north pole.',
      pressure: 'No surface; pressure keeps rising with depth',
      gases: [['Hydrogen', 96.3], ['Helium', 3.25]],
    },
    surface: 'Saturn has no solid surface. Its rings, however, are made of solid particles. Cassini data suggest they may be much younger than the planet, though their age is still debated.',
    orbitText: 'Saturn takes about 29 Earth years to go around the Sun. Because its axis is tilted 26.7°, we see the rings open and close over the years. They appear edge-on about every 15 years.',
    discoveries: [
      ['1655–59', 'Christiaan Huygens discovers Titan and explains that Saturn is surrounded by a ring.'],
      ['1980–81', 'The two Voyagers reveal thousands of fine ringlets.'],
      ['2005', 'Huygens lands on Titan, the most distant landing ever made. Cassini finds icy plumes at Enceladus.'],
      ['2017', 'Cassini ends its 13 years at Saturn by diving into the atmosphere.'],
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    category: 'ice-giant',
    color: '#A5DDE2',
    subtitle: 'The sideways planet',
    tagline: 'An ice giant that orbits the Sun tipped on its side.',
    short: 'A pale cyan ice giant tilted 98 degrees, so its poles take turns facing the Sun for decades.',
    description: [
      'Uranus is tilted so far that it practically rolls around the Sun on its side. The leading explanation is a collision with an Earth-sized object long ago.',
      'It is called an ice giant because most of its mass is thought to be a hot, dense fluid of water, methane and ammonia above a small rocky core. Methane gas in the upper atmosphere absorbs red light and gives Uranus its cyan colour.',
    ],
    diameterKm: 51118, mass: 86.8, gravity: 8.7, density: 1270, escapeVelocity: 21.3,
    distance: 2867.0, perihelion: 2732.7, aphelion: 3001.4,
    orbitalPeriod: 30589, orbitalVelocity: 6.8, inclination: 0.8, eccentricity: 0.047,
    rotationHours: -17.2, dayHours: 17.2, tilt: 97.8,
    temp: { mean: -195, min: null, max: null, note: 'Measured at the 1-bar pressure level' },
    moons: 29, rings: true, magneticField: true,
    majorMoons: [
      ['Titania', 1578, 'The largest moon of Uranus, cut by long canyons.'],
      ['Oberon', 1523, 'The outermost major moon, old and heavily cratered.'],
      ['Umbriel', 1169, 'The darkest of the five major moons.'],
      ['Ariel', 1158, 'The brightest, with possibly the youngest surface.'],
      ['Miranda', 472, 'A patchwork of terrain with cliffs many kilometres high.'],
    ],
    moonText: 'Uranus has 29 known moons. The named ones are called after characters from William Shakespeare and Alexander Pope.',
    atmosphere: {
      text: 'Hydrogen and helium with a little methane. The lowest temperature recorded in its upper atmosphere, −224 °C, is the coldest measured on any planet.',
      pressure: 'No surface; pressure keeps rising with depth',
      gases: [['Hydrogen', 82.5], ['Helium', 15.2], ['Methane', 2.3]],
    },
    surface: 'Uranus has no solid surface. It has 13 known rings. The inner ones are narrow and dark, and the two outermost are broad and faintly coloured.',
    orbitText: 'One orbit takes about 84 Earth years. Because of the extreme tilt, each pole gets roughly 42 years of continuous sunlight followed by 42 years of darkness.',
    discoveries: [
      ['1781', 'William Herschel discovers Uranus, the first planet found with a telescope.'],
      ['1977', 'Astronomers discover the rings when Uranus passes in front of a star.'],
      ['1986', 'Voyager 2 makes the only visit so far, finding new moons, rings and a lopsided magnetic field.'],
      ['2025', 'The James Webb Space Telescope reveals another small moon, S/2025 U 1.'],
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    category: 'ice-giant',
    color: '#5B86E5',
    subtitle: 'The distant wind-world',
    tagline: 'Dark, cold and whipped by supersonic winds.',
    short: 'The most distant planet: a blue ice giant with the fastest winds measured in the Solar System.',
    description: [
      'Neptune is the farthest planet from the Sun, about 30 times farther away than Earth. Sunlight there is roughly 900 times dimmer than it is here.',
      'Despite the weak sunlight, Neptune has violent weather, with winds of more than 2,000 km/h. It is usually shown as deep blue, as here. A 2024 reanalysis of Voyager 2 images found its true colour is a much paler greenish blue, only slightly bluer than Uranus.',
    ],
    diameterKm: 49528, mass: 102, gravity: 11.0, density: 1638, escapeVelocity: 23.5,
    distance: 4515.0, perihelion: 4471.1, aphelion: 4558.9,
    orbitalPeriod: 59800, orbitalVelocity: 5.4, inclination: 1.8, eccentricity: 0.010,
    rotationHours: 16.1, dayHours: 16.1, tilt: 28.3,
    temp: { mean: -200, min: null, max: null, note: 'Measured at the 1-bar pressure level' },
    moons: 16, rings: true, magneticField: true,
    majorMoons: [
      ['Triton', 2707, 'Orbits backwards, and was probably captured from the Kuiper Belt.'],
      ['Proteus', 420, 'A dark, irregular moon found by Voyager 2.'],
      ['Larissa', 194, 'A small inner moon first glimpsed in 1981.'],
    ],
    moonText: 'Neptune has 16 known moons. Triton holds more than 99 percent of all the mass in orbit around the planet.',
    atmosphere: {
      text: 'Hydrogen, helium and methane, with bright methane-ice clouds. Dark storms, some as wide as Earth, appear and fade over a few years.',
      pressure: 'No surface; pressure keeps rising with depth',
      gases: [['Hydrogen', 80], ['Helium', 19], ['Methane', 1.5]],
    },
    surface: 'Neptune has no solid surface. Below the clouds, the atmosphere merges into a hot, dense fluid of water, methane and ammonia. Five main rings and several dusty arcs surround the planet.',
    orbitText: 'Neptune takes about 165 Earth years to orbit the Sun. In 2011 it completed its first full orbit since it was discovered in 1846.',
    discoveries: [
      ['1846', 'Johann Galle finds Neptune close to where Urbain Le Verrier’s calculations predicted.'],
      ['1846', 'William Lassell discovers Triton just 17 days later.'],
      ['1989', 'Voyager 2 makes the only visit so far, finding geysers on Triton and a Great Dark Spot.'],
      ['2022', 'Webb captures the clearest view of Neptune’s rings in more than 30 years.'],
    ],
  },
];

/* Swap in the translated texts. Numbers, sizes and years always come from the list above. */
for (const p of PLANETS) {
  const text = locale?.planets[p.id];
  if (text) {
    const { moons, atmosphere, discoveries, ...simple } = text;
    Object.assign(p, simple);
    p.majorMoons = p.majorMoons.map(([, km], i) => [moons[i][0], km, moons[i][1]]);
    p.discoveries = p.discoveries.map(([year], i) => [year, discoveries[i]]);
    p.atmosphere.text = atmosphere;
  }
  p.atmosphere.pressure = t(p.atmosphere.pressure);
  p.atmosphere.gases = p.atmosphere.gases.map(([gas, share]) => [t(gas), share]);
  if (p.temp.note) p.temp.note = t(p.temp.note);
}

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

export const getPlanet = (id) => PLANETS.find((p) => p.id === String(id ?? '').toLowerCase()) ?? null;

/** Previous and next planets, wrapping around at either end. */
export function getNeighbours(id) {
  const i = PLANETS.findIndex((p) => p.id === id);
  const n = PLANETS.length;
  return { previous: PLANETS[(i - 1 + n) % n], next: PLANETS[(i + 1) % n] };
}

export const planetUrl = (id) => `planet.html?name=${id}`;
export const planetImage = (id) => `assets/images/planets/${id}.webp`;

/** Width of the rings in planet diameters, for planets whose image includes rings. */
const RING_EXTENT = { saturn: 2.27, uranus: 2.02 };

/**
 * The real width, in km, that a planet's square image covers. The planet (or
 * its rings) fills 90% of the frame, so images can be shown at a common scale.
 */
export const imageExtentKm = (planet) => (planet.diameterKm * (RING_EXTENT[planet.id] ?? 1)) / 0.9;

export const categoryLabel = (planet) => CATEGORIES[planet.category].label;

/* ------------------------------------------------------------------ */
/* Formatting: shared so units read the same on every page             */
/* ------------------------------------------------------------------ */

export const formatKm = (km) => t('{n} km', { n: formatNumber(km) });

export const formatDistance = (millionKm) =>
  millionKm >= 1000
    ? t('{n} billion km', { n: formatNumber(millionKm / 1000, 2) })
    : t('{n} million km', { n: formatNumber(millionKm) });

/** A number with its unit in the right plural form, e.g. 88 days. */
function count(value, word) {
  const rounded = Math.round(value * 10) / 10;
  return `${formatNumber(rounded)} ${plural(rounded, word)}`;
}

export const formatPeriod = (days) => (days < 1000 ? count(days, 'day') : count(days / 365.25, 'year'));

export function formatRotation(hours) {
  const h = Math.abs(hours);
  const text = h < 48 ? count(h, 'hour') : count(h / 24, 'day');
  return hours < 0 ? t('{n}, retrograde', { n: text }) : text;
}

export const formatTemp = (celsius) => `${formatNumber(celsius, 0)} °C`;

/**
 * Metrics used by the comparison tool and the charts.
 * `value` is numeric and always in `unit`, so two planets never appear in different units.
 */
export const METRICS = [
  { id: 'diameter', label: t('Diameter'), unit: t('km'), note: t('Equatorial'), value: (p) => p.diameterKm, digits: 0 },
  { id: 'mass', label: t('Mass'), unit: t('× 10²⁴ kg'), note: t('Earth is 5.97'), value: (p) => p.mass, digits: 3 },
  { id: 'gravity', label: t('Gravity'), unit: t('m/s²'), note: t('At the surface or 1-bar level'), value: (p) => p.gravity, digits: 1 },
  { id: 'distance', label: t('Distance from the Sun'), unit: t('million km'), note: t('Average'), value: (p) => p.distance, digits: 1 },
  { id: 'orbit', label: t('Orbital period'), unit: t('Earth days'), note: t('One trip around the Sun'), value: (p) => p.orbitalPeriod, digits: 1 },
  { id: 'rotation', label: t('Rotation period'), unit: t('hours'), note: t('One spin relative to the stars'), value: (p) => Math.abs(p.rotationHours), digits: 1, suffix: (p) => (p.rotationHours < 0 ? t('retrograde') : '') },
  { id: 'temperature', label: t('Average temperature'), unit: '°C', note: t('At the surface or 1-bar level'), value: (p) => p.temp.mean, digits: 0 },
  { id: 'moons', label: t('Known moons'), unit: '', note: t('As of {date}', { date: DATA_SOURCES.moons.date }), value: (p) => p.moons, digits: 0 },
];

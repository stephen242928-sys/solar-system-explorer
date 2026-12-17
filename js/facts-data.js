/**
 * facts-data.js: the space facts database.
 *
 * id        used in links, e.g. facts.html?fact=venus-day
 * icon      a symbol id in assets/icons/sprite.svg
 * planets   ids of related planets; these facts also appear on the planet pages
 * source    where the claim can be checked
 */

import { t, locale } from './i18n.js';

export const FACT_CATEGORIES = {
  sun: t('The Sun'),
  planets: t('Planets'),
  moons: t('Moons'),
  asteroids: t('Asteroids'),
  comets: t('Comets'),
  exploration: t('Space exploration'),
  universe: t('The universe'),
};

const S = {
  sun: ['NASA: Sun facts', 'https://science.nasa.gov/sun/facts/'],
  venus: ['NASA: Venus facts', 'https://science.nasa.gov/venus/venus-facts/'],
  mercury: ['NASA: Mercury facts', 'https://science.nasa.gov/mercury/facts/'],
  mars: ['NASA: Mars facts', 'https://science.nasa.gov/mars/facts/'],
  jupiter: ['NASA: Jupiter facts', 'https://science.nasa.gov/jupiter/jupiter-facts/'],
  saturn: ['NASA: Saturn facts', 'https://science.nasa.gov/saturn/facts/'],
  uranus: ['NASA: Uranus facts', 'https://science.nasa.gov/uranus/facts/'],
  neptune: ['NASA: Neptune facts', 'https://science.nasa.gov/neptune/neptune-facts/'],
  factSheet: ['NASA NSSDC: Planetary Fact Sheet', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/'],
  moon: ['NASA: Moon facts', 'https://science.nasa.gov/moon/facts/'],
  ganymede: ['NASA: Ganymede', 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/'],
  io: ['NASA: Io', 'https://science.nasa.gov/jupiter/jupiter-moons/io/'],
  titan: ['NASA: Titan', 'https://science.nasa.gov/saturn/moons/titan/'],
  enceladus: ['NASA: Enceladus', 'https://science.nasa.gov/saturn/moons/enceladus/'],
  asteroids: ['NASA: Asteroid facts', 'https://science.nasa.gov/solar-system/asteroids/facts/'],
  ceres: ['NASA: Ceres facts', 'https://science.nasa.gov/dwarf-planets/ceres/facts/'],
  dart: ['NASA: DART mission', 'https://science.nasa.gov/mission/dart/'],
  osiris: ['NASA: OSIRIS-REx mission', 'https://science.nasa.gov/mission/osiris-rex/'],
  comets: ['NASA: Comet facts', 'https://science.nasa.gov/solar-system/comets/facts/'],
  halley: ['NASA: Comet Halley', 'https://science.nasa.gov/solar-system/comets/1p-halley/'],
  rosetta: ['NASA: Rosetta and Philae', 'https://science.nasa.gov/mission/rosetta-philae/'],
  voyager: ['NASA: Voyager mission', 'https://science.nasa.gov/mission/voyager/'],
  parker: ['NASA: Parker Solar Probe', 'https://science.nasa.gov/mission/parker-solar-probe/'],
  ingenuity: ['NASA: Ingenuity Mars Helicopter', 'https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/'],
  webb: ['NASA: James Webb Space Telescope', 'https://science.nasa.gov/mission/webb/'],
  apollo: ['NASA: Apollo program', 'https://www.nasa.gov/the-apollo-program/'],
  exoplanets: ['NASA: Exoplanets', 'https://science.nasa.gov/exoplanets/'],
  universe: ['NASA: Universe overview', 'https://science.nasa.gov/universe/overview/'],
  darkEnergy: ['NASA: Dark energy', 'https://science.nasa.gov/dark-energy/'],
  solarSystem: ['NASA: Solar System facts', 'https://science.nasa.gov/solar-system/solar-system-facts/'],
};

const fact = (id, category, icon, title, text, source, planets = []) => {
  const [localTitle, localText] = locale?.facts[id] ?? [title, text];
  return { id, category, icon, title: localTitle, text: localText, planets, source: { label: source[0], url: source[1] } };
};

export const FACTS = [
  fact('sun-mass', 'sun', 'scale', 'The Sun holds 99.8% of the mass', 'Everything else in the Solar System, including all the planets, moons, asteroids and comets, shares the remaining 0.2 percent.', S.sun),
  fact('sun-core', 'sun', 'flame', 'Its core is about 15 million °C', 'That is hot and dense enough for nuclear fusion, which turns hydrogen into helium. The visible surface is far cooler, at around 5,500 °C.', S.sun),
  fact('sun-corona', 'sun', 'sun', 'The Sun’s outer atmosphere is hotter than its surface', 'The corona reaches about 2 million °C, hundreds of times hotter than the surface below it. Scientists are still working out exactly why.', S.sun),
  fact('sunlight', 'sun', 'clock', 'Sunlight is about eight minutes old', 'Light takes roughly 8 minutes 20 seconds to cross the 150 million km to Earth. We always see the Sun as it was eight minutes ago.', S.sun, ['earth']),

  fact('venus-day', 'planets', 'hourglass', 'A spin on Venus outlasts its year', 'Venus takes about 243 Earth days to turn once on its axis, but only about 225 to go around the Sun. It also spins backwards.', S.venus, ['venus']),
  fact('mercury-shrinking', 'planets', 'target', 'Mercury has been shrinking', 'As its huge iron core cooled, the planet contracted. The crust buckled into long cliffs, some hundreds of kilometres long.', S.mercury, ['mercury']),
  fact('olympus-mons', 'planets', 'mountain', 'Mars has the tallest volcano', 'Olympus Mons rises about 22 km, roughly two and a half times the height of Everest above sea level.', S.mars, ['mars']),
  fact('red-spot', 'planets', 'wind', 'Jupiter’s red storm is wider than Earth', 'The Great Red Spot has been observed for well over a century. It has been shrinking, but Earth would still fit inside it.', S.jupiter, ['jupiter']),
  fact('saturn-density', 'planets', 'droplets', 'Saturn is less dense than water', 'Its average density is 687 kg per cubic metre, compared with 1,000 for water. No other planet comes in below water.', S.factSheet, ['saturn']),
  fact('uranus-tilt', 'planets', 'orbit', 'Uranus orbits on its side', 'Its axis is tilted by 97.8 degrees, so each pole spends about 42 years in sunlight and then 42 in darkness.', S.uranus, ['uranus']),
  fact('neptune-maths', 'planets', 'telescope', 'Neptune was found with mathematics', 'Uranus was not moving as expected, so astronomers calculated where an unseen planet must be. A telescope found Neptune there in 1846.', S.neptune, ['neptune']),

  fact('moon-drift', 'moons', 'moon', 'The Moon is moving away from us', 'It drifts about 3.8 cm farther from Earth every year. Reflectors left by Apollo astronauts let us measure it with lasers.', S.moon, ['earth']),
  fact('ganymede-size', 'moons', 'ruler', 'One moon is bigger than Mercury', 'Jupiter’s moon Ganymede is 5,268 km across, about 390 km wider than the planet Mercury. It has less than half of Mercury’s mass.', S.ganymede, ['jupiter', 'mercury']),
  fact('io-volcanoes', 'moons', 'flame', 'Io is covered in active volcanoes', 'Jupiter’s gravity flexes Io as it orbits, and the friction keeps its interior molten. Some lava fountains reach dozens of kilometres high.', S.io, ['jupiter']),
  fact('titan-lakes', 'moons', 'waves', 'Titan has rain, rivers and lakes', 'Saturn’s largest moon is the only other place known to have stable liquid on its surface. The liquid is methane and ethane, not water.', S.titan, ['saturn']),
  fact('enceladus-plume', 'moons', 'snowflake', 'Enceladus sprays its ocean into space', 'Jets of water vapour and ice burst from cracks near its south pole. Cassini flew through them and found salts and organic molecules.', S.enceladus, ['saturn']),

  fact('belt-mass', 'asteroids', 'scale', 'The asteroid belt is surprisingly light', 'Put every known asteroid together and their total mass would still be less than that of Earth’s Moon.', S.asteroids),
  fact('ceres', 'asteroids', 'globe', 'The belt contains a dwarf planet', 'Ceres is about 940 km wide and is the largest object between Mars and Jupiter. It is the only dwarf planet in the inner Solar System.', S.ceres),
  fact('dart', 'asteroids', 'target', 'We have moved an asteroid on purpose', 'In September 2022, NASA’s DART spacecraft crashed into the small asteroid Dimorphos and shortened its orbit by about half an hour.', S.dart),
  fact('bennu', 'asteroids', 'drill', 'A piece of Bennu is on Earth', 'OSIRIS-REx returned 121.6 grams of the asteroid in September 2023. The sample contains amino acids, which are building blocks of life.', S.osiris),

  fact('comet-tails', 'comets', 'wind', 'Comet tails point away from the Sun', 'Sunlight and the solar wind push the tails outward. When a comet is leaving the Sun, its tail travels ahead of it.', S.comets),
  fact('halley', 'comets', 'calendar-clock', 'Halley’s Comet returns in 2061', 'It comes back about every 76 years. Its last visit was in 1986, when a small fleet of spacecraft flew out to meet it.', S.halley),
  fact('philae', 'comets', 'rocket', 'A probe has landed on a comet', 'ESA’s Philae touched down on comet 67P/Churyumov–Gerasimenko in November 2014, after bouncing across its surface.', S.rosetta),
  fact('comet-nucleus', 'comets', 'snowflake', 'A comet is tiny; its tail is enormous', 'The frozen core is usually less than 10 km or so across. Near the Sun, it can grow a tail that stretches for millions of kilometres.', S.comets),

  fact('voyager-1', 'exploration', 'satellite', 'Voyager 1 is in interstellar space', 'Launched in 1977, it crossed into the space between the stars in August 2012. It is the most distant object people have ever made.', S.voyager),
  fact('parker', 'exploration', 'gauge', 'The fastest spacecraft skims the Sun', 'In December 2024, Parker Solar Probe passed 6.1 million km from the Sun’s surface at about 692,000 km/h.', S.parker),
  fact('ingenuity', 'exploration', 'drill', 'A helicopter flew 72 times on Mars', 'Ingenuity was built for up to five test flights. It kept going from April 2021 until January 2024.', S.ingenuity, ['mars']),
  fact('moonwalkers', 'exploration', 'footprints', 'Apollo put twelve people on the Moon', 'They walked there on six missions between 1969 and 1972. With no wind or rain, their footprints could last for millions of years.', S.apollo, ['earth']),
  fact('webb', 'exploration', 'telescope', 'Webb works 1.5 million km from home', 'The James Webb Space Telescope orbits the Sun near a balance point called L2. Its sunshield is about the size of a tennis court.', S.webb),

  fact('age', 'universe', 'clock', 'The universe is 13.8 billion years old', 'The Solar System formed about 4.6 billion years ago, when the universe was already two-thirds of its present age.', S.universe),
  fact('ordinary-matter', 'universe', 'atom', 'Ordinary matter is a small minority', 'Stars, planets and people make up only about 5 percent of the universe. The rest is dark matter and dark energy, which nobody has yet identified.', S.darkEnergy),
  fact('exoplanets', 'universe', 'sparkles', 'More than 6,000 planets orbit other stars', 'NASA’s count of confirmed exoplanets passed 6,000 in September 2025, and it keeps rising.', S.exoplanets),
  fact('galactic-year', 'universe', 'orbit', 'The Solar System orbits the galaxy', 'We travel at about 828,000 km/h, and one lap of the Milky Way still takes around 230 million years.', S.solarSystem),
];

export const getFact = (id) => FACTS.find((f) => f.id === id) ?? null;
export const factsForPlanet = (planetId) => FACTS.filter((f) => f.planets.includes(planetId));
export const factUrl = (id) => `facts.html?fact=${id}`;

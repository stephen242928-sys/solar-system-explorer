# Solar System Explorer

A seven-page website for exploring the Sun and its eight planets, with an interactive 3D Solar System. It uses plain HTML, CSS and JavaScript plus Three.js. There is no framework, backend or build step.

**Live site:** https://stephen242928-sys.github.io/solar-system-explorer/

## Run it

The pages use JavaScript modules, which browsers block when you open an HTML file directly. Serve the folder with any local web server instead.

**VS Code:** install the Live Server extension, open this folder, then choose **Go Live**.

**Python:**

```
python -m http.server 8000
```

Then open http://localhost:8000.

**Node:**

```
npx http-server -p 8000
```

Everything the site needs is in this folder, so it also works offline. The live site is published with GitHub Pages from the `main` branch, so pushing to `main` updates it. If you move it to another address, change the `og:image` URL in each HTML page.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Introduction, true-scale line-up, statistics and daily facts |
| `explore.html` | Interactive 3D Solar System. `?planet=saturn` opens on a planet |
| `planets.html` | Directory with filters and search. `?category=ice-giant` applies a filter |
| `planet.html` | Planet profile, chosen by `?name=mars` |
| `facts.html` | Space facts. `?fact=halley` opens one fact |
| `compare.html` | Side-by-side comparison (`?a=earth&b=mars`) and charts of all eight planets |
| `about.html` | Sources, scale, credits and accessibility |

Search is available on every page: use the button in the header, or press `/`.

## Structure

```
css/            style.css (shared), one file per page, responsive.css (loaded last)
js/
  planet-data.js      planet database, units and formatting; edit planet data here
  facts-data.js       space facts database, with a source for every fact
  main.js             starfield, counters, parallax; loads navigation and search
  navigation.js       header and mobile menu
  search.js           global search
  ui.js               shared helpers
  solar-system.js     explorer controls and information panel
  solar-scene.js      explorer 3D scene and camera
  planet-mesh.js      builds one 3D planet; used by the explorer and planet pages
  planet-globe.js     rotating globe on planet pages
  orbits.js           planet positions, and how distances and sizes are compressed
  home.js, planets.js, planet-details.js, facts.js, comparison.js, charts.js
  file-notice.js      message shown if a page is opened without a server
  vendor/three/       Three.js r187 and OrbitControls
assets/         images, textures, icons and fonts
```

## Languages

The site is in English, Uzbek and Russian. It opens in the visitor's browser language if it is one of these, and remembers the choice made in the header menu. Add `?lang=uz`, `?lang=ru` or `?lang=en` to any address to link to one language.

- `js/lang-init.js` picks the language, and `js/i18n.js` applies it.
- `js/locales/uz.js` and `js/locales/ru.js` hold the translations. The English text is the key, so if you change an English sentence, update its key in both files too.
- Numbers come from `js/planet-data.js`, but some sentences repeat them, so check the locale files when a figure changes.
## Scale of the 3D model

The explorer is **not to scale**. Distances and planet sizes are compressed with a square root, and the Sun is much too small. At true scale the planets would be invisible.

Directions from the Sun, orbit shapes, orbital tilts and relative orbital speeds are real. Positions come from JPL's approximate orbital elements, which are valid from 1800 to 2050. On 17 December 2026 they agreed with JPL Horizons to within 0.1° for all eight planets. The full list of adjustments is at the bottom of `explore.html`.

## Data

- Sizes, masses, gravity, orbits, temperatures: [NASA NSSDC Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/), updated 13 November 2026
- Moon counts: [JPL satellite list](https://ssd.jpl.nasa.gov/sats/discovery.html), checked 17 December 2026. These change often. To update them, edit `moons` and `moonText` for the planet, and the date in `DATA_SOURCES`, all in `js/planet-data.js`. Saturn's and Jupiter's counts also appear in text: search the project for `293` and `115`.
- Orbits: [JPL approximate positions](https://ssd.jpl.nasa.gov/planets/approx_pos.html)

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. Without WebGL 2, the explorer shows a still image and the planet panels keep working. Animations are off, and the 3D model starts paused, when the device asks for reduced motion.

## Credits

- Planet, Sun and Milky Way textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), from Wikimedia Commons. Resized and converted to WebP. Planet stills were rendered from them.
- [Three.js](https://threejs.org/): MIT. The official r187 files, minified with esbuild.
- [Lucide](https://lucide.dev/) icons: ISC
- Space Grotesk and Inter, from Google Fonts: SIL Open Font License 1.1

This is an independent project, not affiliated with or endorsed by NASA.

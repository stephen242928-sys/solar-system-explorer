/**
 * solar-scene.js: the Three.js side of the explorer. It knows nothing about
 * the page's buttons or panels; solar-system.js connects the two.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PLANETS } from './planet-data.js';
import { createPlanet, disposeTree, loadTexture } from './planet-mesh.js';
import { MS_PER_DAY, orbitPath, scenePosition, visualDistance, visualRadius } from './orbits.js';

const SUN_RADIUS = 5.5;
const SYSTEM_RADIUS = visualDistance(30.3); // a little beyond Neptune
const OVERVIEW_DIRECTION = new THREE.Vector3(0.28, 0.5, 1).normalize();
const FLIGHT_SECONDS = 1.8;

const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Visual spin in radians per second. Real rotation would be a blur at these
 * time scales, so speeds are compressed but keep their true order.
 */
const spinSpeed = (hours) => 0.5 * (10 / Math.abs(hours)) ** 0.45;

export class SolarScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} options
   * @param {(id: string) => void} options.onSelect   a planet was clicked
   * @param {(time: number) => void} options.onFrame  called with the simulated date
   * @param {HTMLElement} options.labels              container for the name labels
   * @param {boolean} options.reducedMotion
   */
  constructor(canvas, { onSelect, onFrame, labels, reducedMotion }) {
    Object.assign(this, { canvas, onSelect, onFrame, labels, reducedMotion });

    this.time = Date.now();
    this.daysPerSecond = 10;
    this.playing = !reducedMotion;
    this.focused = null; // planet id, or null for the whole system
    this.flight = null; // camera transition in progress
    this.shift = new THREE.Vector2(); // current view offset, as a fraction of the canvas
    this.shiftGoal = new THREE.Vector2();
    this.bodies = new Map();
    this.sunPosition = new THREE.Vector3(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 4000);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    // Grabbing the scene takes over from any camera flight in progress
    this.controls.addEventListener('start', () => { this.flight = null; });

    this.resize();
    this.setOverviewLimits();
    this.camera.position.copy(this.overviewPosition());

    this.bindPicking();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement);

    // Stop drawing when the canvas is scrolled off screen
    this.onScreen = true;
    this.visibility = new IntersectionObserver(([entry]) => { this.onScreen = entry.isIntersecting; });
    this.visibility.observe(canvas);
  }

  /* Building the scene ---------------------------------------------------- */

  /** Load textures and build everything. `onProgress` receives 0 to 1. */
  async load(onProgress) {
    const manager = new THREE.LoadingManager();
    let failed = 0;
    manager.onProgress = (_url, loaded, total) => onProgress(loaded / total);
    manager.onError = () => { failed += 1; };

    // Decay 0: sunlight is equally bright at every planet, or Neptune would be black
    this.scene.add(new THREE.PointLight('#fff6e8', 3.1, 0, 0));
    this.scene.add(new THREE.AmbientLight('#8fa4d8', 0.09));

    await Promise.all([
      this.addSky(manager),
      this.addSun(manager),
      ...PLANETS.map((planet) => this.addPlanet(planet, manager)),
    ]);
    this.addAsteroidBelt();
    this.updatePositions();
    return { failed };
  }

  async addSky(manager) {
    const map = await loadTexture('milky-way.webp', manager);
    if (!map) return;
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(1800, 48, 32),
      new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, depthWrite: false }),
    );
    sky.material.color.setScalar(1.9); // the source image is very dark
    sky.rotation.set(1.05, 0.6, 0); // the Milky Way is steeply inclined to the planets' plane
    this.scene.add(sky);
    this.sky = sky;
  }

  async addSun(manager) {
    const map = await loadTexture('sun.webp', manager);
    const material = new THREE.MeshBasicMaterial({ map, color: map ? '#fff0d8' : '#f6b85b' });
    this.sun = new THREE.Mesh(new THREE.SphereGeometry(SUN_RADIUS, 64, 48), material);
    this.scene.add(this.sun);

    // Two layered glows: a tight bright corona and a wide, faint one
    this.glow = makeGlowTexture();
    for (const [size, opacity] of [[3.4, 0.85], [8, 0.28]]) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity }),
      );
      sprite.scale.setScalar(SUN_RADIUS * size);
      this.scene.add(sprite);
    }
  }

  async addPlanet(planet, manager) {
    const radius = visualRadius(planet.diameterKm);
    const model = await createPlanet(planet, { radius, sunPosition: this.sunPosition, manager });
    this.scene.add(model.root);

    const orbit = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(orbitPath(planet.id, this.time).map((p) => new THREE.Vector3(...p))),
      new THREE.LineBasicMaterial({ color: planet.color, transparent: true, opacity: 0.38, depthWrite: false }),
    );
    this.scene.add(orbit);

    // An invisible, larger sphere makes small planets easy to click or tap
    const target = new THREE.Mesh(new THREE.SphereGeometry(Math.max(radius * 1.5, 2.2), 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
    target.userData.id = planet.id;
    model.root.add(target);

    const label = document.createElement('span');
    label.className = 'planet-label';
    label.textContent = planet.name;
    this.labels.append(label);

    this.bodies.set(planet.id, { planet, radius, model, orbit, target, label, spin: spinSpeed(planet.rotationHours) });
  }

  /** Decorative: random points between 2.1 and 3.3 au, where most main-belt asteroids are. */
  addAsteroidBelt() {
    const count = 2600;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = visualDistance(2.1 + Math.random() * 1.2);
      const angle = Math.random() * Math.PI * 2;
      positions.set([Math.cos(angle) * r, (Math.random() - 0.5) * 2.4, Math.sin(angle) * r], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.belt = new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#cbbda4', map: this.glow, size: 0.62, transparent: true, depthWrite: false }));
    this.scene.add(this.belt);
  }

  /* Animation -------------------------------------------------------------- */

  start() {
    this.lastFrame = performance.now();
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  frame(now) {
    // Clamp long gaps, such as after switching back from another tab
    const delta = Math.min((now - this.lastFrame) / 1000, 0.1);
    this.lastFrame = now;
    if (!this.onScreen) return;

    if (this.playing) {
      this.time += delta * this.daysPerSecond * MS_PER_DAY;
      for (const body of this.bodies.values()) body.model.globe.rotation.y += body.spin * delta;
      this.sun.rotation.y += delta * 0.03;
      this.belt.rotation.y += delta * this.daysPerSecond * 0.0034; // one lap in roughly 5 years
    }

    const focus = this.bodies.get(this.focused)?.model.root.position;
    const before = focus?.clone();
    this.updatePositions();

    if (this.flight) {
      this.updateFlight(delta);
    } else if (focus) {
      // Travel with the planet, so the view stays locked to it
      this.camera.position.add(focus).sub(before);
      this.controls.target.copy(focus);
    }
    this.controls.update();
    this.updateViewShift(delta);
    this.camera.updateMatrixWorld();
    this.sky?.position.copy(this.camera.position);

    for (const body of this.bodies.values()) body.model.update(this.camera, this.playing ? delta : 0);
    this.updateLabels();
    this.renderer.render(this.scene, this.camera);
    this.onFrame(this.time);
  }

  updatePositions() {
    for (const [id, body] of this.bodies) body.model.root.position.set(...scenePosition(id, this.time));
  }

  /** Move the picture sideways or up, e.g. to keep a planet clear of the panel. */
  setViewShift(x, y) {
    this.shiftGoal.set(x, y);
  }

  updateViewShift(delta) {
    this.shift.lerp(this.shiftGoal, this.reducedMotion ? 1 : 1 - Math.exp(-delta * 4));
    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.camera.setViewOffset(w, h, this.shift.x * w, this.shift.y * h, w, h);
  }

  /** Place name labels under the planets, hiding any that would overlap one already placed. */
  updateLabels() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const point = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
    const placed = [];
    for (const [id, { model, radius, label }] of this.bodies) {
      point.copy(model.root.position).addScaledVector(up, -radius * 1.25).project(this.camera);
      const x = ((point.x + 1) / 2) * w;
      const y = ((1 - point.y) / 2) * h;
      const onCanvas = point.z < 1 && x > 0 && x < w && y > 0 && y < h;
      const visible = onCanvas && id !== this.focused && !placed.some((p) => Math.abs(p.x - x) < 52 && Math.abs(p.y - y) < 15);
      label.hidden = !visible;
      if (!visible) continue;
      placed.push({ x, y });
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, 0.35rem)`;
    }
  }

  /* Camera ------------------------------------------------------------------ */

  /** Far enough back to fit Neptune's orbit, whatever the screen shape. */
  overviewPosition() {
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const distance = (SYSTEM_RADIUS * 1.18) / (halfHeight * Math.min(this.camera.aspect, 1.35));
    return OVERVIEW_DIRECTION.clone().multiplyScalar(distance);
  }

  setOverviewLimits() {
    this.controls.minDistance = SUN_RADIUS * 1.8;
    this.controls.maxDistance = Math.max(700, this.overviewPosition().length() * 1.3);
  }

  focus(id) {
    const body = this.bodies.get(id);
    if (!body) return;
    this.focused = id;
    this.highlightOrbit(id);
    this.controls.minDistance = body.radius * 1.6;
    this.controls.maxDistance = 400;
    this.flyTo(() => {
      // Sit on the sunlit side, off to one side, so the shading shows the planet's shape
      const position = body.model.root.position;
      const direction = position.clone().negate().normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.85);
      direction.y += 0.28;
      const narrow = Math.max(1, 1.15 / this.camera.aspect);
      const distance = (body.radius * 3.4 + body.model.outerRadius * 1.6) * narrow;
      return { target: position, camera: direction.normalize().multiplyScalar(distance).add(position) };
    });
  }

  overview() {
    this.focused = null;
    this.highlightOrbit(null);
    this.setOverviewLimits();
    this.flyTo(() => ({ target: this.sunPosition, camera: this.overviewPosition() }));
  }

  /** Start a camera move. The destination is re-read each frame because planets keep moving. */
  flyTo(destination) {
    if (this.reducedMotion) {
      const end = destination();
      this.camera.position.copy(end.camera);
      this.controls.target.copy(end.target);
      this.flight = null;
      return;
    }
    this.flight = { t: 0, destination, camera: this.camera.position.clone(), target: this.controls.target.clone() };
  }

  updateFlight(delta) {
    const flight = this.flight;
    flight.t = Math.min(flight.t + delta / FLIGHT_SECONDS, 1);
    const k = easeInOut(flight.t);
    const end = flight.destination();
    this.camera.position.lerpVectors(flight.camera, end.camera, k);
    this.controls.target.lerpVectors(flight.target, end.target, k);
    if (flight.t === 1) this.flight = null;
  }

  /** factor < 1 moves closer, factor > 1 moves away. */
  zoom(factor) {
    this.flight = null;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const length = THREE.MathUtils.clamp(offset.length() * factor, this.controls.minDistance, this.controls.maxDistance);
    this.camera.position.copy(this.controls.target).add(offset.setLength(length));
  }

  /** Orbit the camera by the given angles, in radians. Used by the arrow keys. */
  rotate(azimuth, polar) {
    this.flight = null;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const s = new THREE.Spherical().setFromVector3(offset);
    s.theta += azimuth;
    s.phi = THREE.MathUtils.clamp(s.phi + polar, 0.05, Math.PI - 0.05);
    this.camera.position.copy(this.controls.target).add(offset.setFromSpherical(s));
  }

  highlightOrbit(id) {
    for (const [key, { orbit }] of this.bodies) orbit.material.opacity = id ? (key === id ? 0.85 : 0.16) : 0.38;
  }

  /* Picking ------------------------------------------------------------------ */

  bindPicking() {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pressed = null;

    const pick = (event) => {
      const box = this.canvas.getBoundingClientRect();
      pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
      raycaster.setFromCamera(pointer, this.camera);
      const hits = raycaster.intersectObjects([...this.bodies.values()].map((b) => b.target), false);
      return hits[0]?.object.userData.id ?? null;
    };

    this.canvas.addEventListener('pointerdown', (event) => { pressed = { x: event.clientX, y: event.clientY }; });
    this.canvas.addEventListener('pointerup', (event) => {
      // A drag rotates the view; only a press without movement selects
      if (!pressed || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 6) return;
      const id = pick(event);
      if (id) this.onSelect(id);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || event.buttons) return;
      const id = pick(event);
      this.canvas.style.cursor = id ? 'pointer' : 'grab';
      for (const [key, { label }] of this.bodies) label.classList.toggle('is-hovered', key === id);
    });
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    this.visibility.disconnect();
    this.controls.dispose();
    disposeTree(this.scene);
    this.renderer.dispose();
  }
}

/** A soft radial gradient used for the Sun's glow. */
function makeGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 224, 160, 1)');
  gradient.addColorStop(0.3, 'rgba(255, 190, 100, 0.6)');
  gradient.addColorStop(0.6, 'rgba(246, 150, 70, 0.14)');
  gradient.addColorStop(1, 'rgba(246, 150, 70, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

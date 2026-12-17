/**
 * planet-globe.js: a single rotating planet on a transparent background,
 * used at the top of each planet page. The page shows a still image first
 * and keeps it if this cannot start.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createPlanet, disposeTree } from './planet-mesh.js';

/** Camera framing. The still images in assets/images/planets use the same view. */
export const GLOBE_VIEW = { fov: 24, elevation: 0.3, light: [-9, 4.5, 8] };

/** Distance at which the planet, or its rings, fills `fill` of the frame. */
export const globeDistance = (outerRadius, fill = 0.9) =>
  outerRadius / (fill * Math.tan(THREE.MathUtils.degToRad(GLOBE_VIEW.fov / 2)));

export async function startGlobe(canvas, planet) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const sunPosition = new THREE.Vector3(...GLOBE_VIEW.light).multiplyScalar(20);
  const light = new THREE.PointLight('#fff8ee', 3.1, 0, 0);
  light.position.copy(sunPosition);
  scene.add(light, new THREE.AmbientLight('#8fa4d8', 0.1));

  const model = await createPlanet(planet, { radius: 1, sunPosition, segments: 96 });
  scene.add(model.root);

  const camera = new THREE.PerspectiveCamera(GLOBE_VIEW.fov, 1, 0.1, 100);
  const distance = globeDistance(model.outerRadius);
  camera.position.set(0, Math.sin(GLOBE_VIEW.elevation) * distance, Math.cos(GLOBE_VIEW.elevation) * distance);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  canvas.style.touchAction = 'pan-y'; // let vertical swipes scroll the page

  const resize = () => {
    const size = canvas.clientWidth;
    if (size) renderer.setSize(size, size, false);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  let onScreen = true;
  const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; });
  visibility.observe(canvas);

  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!onScreen) return;
    model.globe.rotation.y += delta * 0.07;
    controls.update();
    camera.updateMatrixWorld();
    model.update(camera, delta);
    renderer.render(scene, camera);
  });

  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    visibility.disconnect();
    controls.dispose();
    disposeTree(scene);
    renderer.dispose();
  });
}

/**
 * planet-mesh.js: builds one planet (globe, clouds, atmosphere, rings).
 * Shared by the 3D explorer and the globe on each planet page.
 */

import * as THREE from 'three';

const TEXTURE_PATH = 'assets/images/textures/';

/**
 * How each planet looks. Ring radii are in units of the planet's equatorial
 * radius; `flattening` is the polar radius divided by the equatorial radius.
 * `yaw` turns the tilted axis (in radians) to show the rings from a better angle.
 */
const APPEARANCE = {
  mercury: {},
  venus: { atmosphere: { color: '#f3d9a4', strength: 0.55 } },
  earth: { atmosphere: { color: '#6fb1ff', strength: 1 }, clouds: 'earth-clouds.webp', night: 'earth-night.webp' },
  mars: { atmosphere: { color: '#e8a07c', strength: 0.35 } },
  jupiter: { flattening: 0.935, atmosphere: { color: '#e7c7a1', strength: 0.3 } },
  saturn: { flattening: 0.902, atmosphere: { color: '#f0dcae', strength: 0.3 }, rings: { inner: 1.239, outer: 2.27, texture: 'saturn-rings.png' } },
  uranus: { flattening: 0.977, yaw: 0.65, atmosphere: { color: '#bdf1f4', strength: 0.5 }, rings: { inner: 1.6, outer: 2.02, procedural: true } },
  neptune: { flattening: 0.983, atmosphere: { color: '#6c9bff', strength: 0.8 } },
};

/** Radii of the narrow Uranian rings, from the 6 ring out to the epsilon ring. */
const URANUS_RINGS = [1.637, 1.652, 1.666, 1.75, 1.786, 1.846, 1.863, 1.89, 2.0];

/** Load a texture; resolve to null on failure so the planet falls back to a plain colour. */
export function loadTexture(file, manager, { color = true, anisotropy = 8 } = {}) {
  return new Promise((resolve) => {
    new THREE.TextureLoader(manager).load(
      TEXTURE_PATH + file,
      (texture) => {
        if (color) texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = anisotropy;
        resolve(texture);
      },
      undefined,
      () => {
        console.warn(`Texture not available: ${file}`);
        resolve(null);
      },
    );
  });
}

/* Atmosphere: a soft halo that fades outward and darkens on the night side. */
function createAtmosphere(radius, { color, strength }, sunPosition) {
  const scale = 1.07;
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uStrength: { value: strength },
      uSun: { value: sunPosition },
      // View-normal value at the planet's edge, where the halo should be brightest
      uLimb: { value: Math.sqrt(1 - 1 / (scale * scale)) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      varying vec3 vPositionW;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vPositionW = world.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uSun;
      uniform float uStrength;
      uniform float uLimb;
      varying vec3 vNormalW;
      varying vec3 vPositionW;
      void main() {
        vec3 normal = normalize(vNormalW);
        vec3 toCamera = normalize(cameraPosition - vPositionW);
        float edge = clamp(-dot(normal, toCamera) / uLimb, 0.0, 1.0);
        float daylight = smoothstep(-0.35, 0.5, dot(normal, normalize(uSun - vPositionW)));
        gl_FragColor = vec4(uColor, pow(edge, 3.0) * daylight * uStrength * 0.75);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius * scale, 64, 48), material);
}

/** Uranus's rings as a strip of thin lines. Real ones are far fainter than this. */
function createUranusRingTexture(inner, outer) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  URANUS_RINGS.forEach((r, i) => {
    const x = ((r - inner) / (outer - inner)) * canvas.width;
    const isEpsilon = i === URANUS_RINGS.length - 1;
    ctx.fillStyle = `rgba(205, 226, 232, ${isEpsilon ? 0.75 : 0.32})`;
    ctx.fillRect(x, 0, isEpsilon ? 12 : 5, 1);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* Rings: textured by distance from the planet, with the planet's shadow cast across them. */
function createRings(radius, { inner, outer }, texture, sunPosition) {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uSun: { value: sunPosition },
      uCenter: { value: new THREE.Vector3() },
      uRadius: { value: radius },
      uInner: { value: inner * radius },
      uOuter: { value: outer * radius },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPositionW;
      varying vec2 vLocal;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vPositionW = world.xyz;
        vLocal = position.xy;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uSun;
      uniform vec3 uCenter;
      uniform float uRadius;
      uniform float uInner;
      uniform float uOuter;
      varying vec3 vPositionW;
      varying vec2 vLocal;
      void main() {
        float u = (length(vLocal) - uInner) / (uOuter - uInner);
        vec4 ring = texture2D(uMap, vec2(u, 0.5));

        // Does the straight line from here to the Sun pass through the planet?
        vec3 toSun = normalize(uSun - vPositionW);
        vec3 fromCenter = vPositionW - uCenter;
        float along = dot(fromCenter, toSun);
        float miss = sqrt(max(dot(fromCenter, fromCenter) - along * along, 0.0));
        float shadow = along < 0.0 ? 1.0 - smoothstep(uRadius * 0.95, uRadius * 1.02, miss) : 0.0;

        gl_FragColor = vec4(ring.rgb * mix(1.0, 0.06, shadow), ring.a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(inner * radius, outer * radius, 160, 1), material);
  mesh.rotation.x = -Math.PI / 2; // lie in the equatorial plane
  return mesh;
}

/** Show Earth's city lights only on the night side. */
function limitEmissionToNight(material, sunDirectionView) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunView = { value: sunDirectionView };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunView;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance *= 1.0 - smoothstep(-0.15, 0.12, dot(normalize(vNormal), uSunView));`,
      );
  };
}

/**
 * Build a planet.
 *
 * @param {object} planet       an entry from planet-data.js
 * @param {object} options
 * @param {number} options.radius
 * @param {THREE.Vector3} options.sunPosition  live reference to the light's world position
 * @param {THREE.LoadingManager} [options.manager]
 * @param {number} [options.segments]
 * @returns {Promise<{root, globe, update, dispose, outerRadius}>}
 *   root: position this. globe: spin this. update(camera): call once per frame.
 */
export async function createPlanet(planet, { radius, sunPosition, manager, segments = 64 }) {
  const look = APPEARANCE[planet.id];
  const [map, clouds, night, ringMap] = await Promise.all([
    loadTexture(`${planet.id}.webp`, manager),
    look.clouds ? loadTexture(look.clouds, manager, { color: false }) : null,
    look.night ? loadTexture(look.night, manager) : null,
    look.rings?.texture ? loadTexture(look.rings.texture, manager) : null,
  ]);

  const root = new THREE.Group();

  // Axial tilt goes on a group, so the globe can then spin about its own axis.
  // A tilt above 90° (Venus, Uranus) turns the planet over, so it spins backwards.
  const axis = new THREE.Group();
  axis.rotation.set(0, look.yaw ?? 0, -THREE.MathUtils.degToRad(planet.tilt), 'YXZ');
  root.add(axis);

  const geometry = new THREE.SphereGeometry(radius, segments, Math.round(segments * 0.75));
  const material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  if (map) material.map = map;
  else material.color.set(planet.color);

  const sunDirectionView = new THREE.Vector3(0, 0, 1);
  if (night) {
    material.emissiveMap = night;
    material.emissive.set('#ffd9a0');
    limitEmissionToNight(material, sunDirectionView);
  }

  const globe = new THREE.Mesh(geometry, material);
  globe.scale.y = look.flattening ?? 1;
  axis.add(globe);

  let cloudLayer = null;
  if (clouds) {
    cloudLayer = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ alphaMap: clouds, transparent: true, depthWrite: false, roughness: 1 }),
    );
    cloudLayer.scale.setScalar(1.012);
    globe.add(cloudLayer);
  }

  if (look.atmosphere) {
    const atmosphere = createAtmosphere(radius, look.atmosphere, sunPosition);
    atmosphere.scale.y = globe.scale.y;
    axis.add(atmosphere);
  }

  let rings = null;
  if (look.rings) {
    const texture = look.rings.procedural ? createUranusRingTexture(look.rings.inner, look.rings.outer) : ringMap;
    if (texture) {
      rings = createRings(radius, look.rings, texture, sunPosition);
      axis.add(rings);
    }
  }

  const worldPosition = new THREE.Vector3();

  return {
    root,
    globe,
    outerRadius: radius * (look.rings?.outer ?? 1),
    /** Refresh values the shaders need. `delta` is in seconds. */
    update(camera, delta = 0) {
      root.getWorldPosition(worldPosition);
      if (rings) rings.material.uniforms.uCenter.value.copy(worldPosition);
      if (night) sunDirectionView.copy(sunPosition).sub(worldPosition).normalize().transformDirection(camera.matrixWorldInverse);
      if (cloudLayer) cloudLayer.rotation.y += delta * 0.008;
    },
    dispose() {
      disposeTree(root);
    },
  };
}

/** Free the GPU memory used by an object and everything inside it. */
export function disposeTree(object) {
  object.traverse((node) => {
    node.geometry?.dispose();
    for (const material of [node.material].flat()) {
      if (!material) continue;
      for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
      for (const uniform of Object.values(material.uniforms ?? {})) if (uniform.value?.isTexture) uniform.value.dispose();
      material.dispose();
    }
  });
}

export function isWebGLAvailable() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

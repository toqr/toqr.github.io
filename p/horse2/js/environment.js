// environment.js — scene, renderer, camera, ground, grass, sky + loop glue.
import * as THREE from 'three';
import { buildLights } from './lighting.js';
import { updateControls } from './controls.js';
import { tick as tickAnimation } from './animations.js';

let scene, camera, renderer, clock;
export function getCamera() { return camera; }
let ground, sky;
let lights;
let grassMesh = null;
const GRASS_COUNT = 2600;

export function initScene(canvas) {
  renderer = new THREE.WebGLRenderer({
    preserveDrawingBuffer: true,
    canvas, antialias: true, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfd2e4, 40, 140);

  camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight,
                                       0.1, 300);
  camera.position.set(3.4, -2.6, 1.7);

  lights = buildLights(scene);

  // ---- sky dome (gradient shader) ----
  const skyGeo = new THREE.SphereGeometry(150, 32, 16);
  // GLSL3-compatible sky (explicit in/out + out color — three 0.188
  // removed the implicit gl_FragColor shim for WebGL2 contexts, which
  // silently produced a black frame)
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    glslVersion: THREE.GLSL3,
    uniforms: {
      top: { value: new THREE.Color(0x4a7fc4) },
      mid: { value: new THREE.Color(0xa8c8e8) },
      bot: { value: new THREE.Color(0xe8f0f4) },
    },
    vertexShader: `
      out vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      in vec3 vDir;
      uniform vec3 top; uniform vec3 mid; uniform vec3 bot;
      out vec4 outColor;
      void main() {
        float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 c = h > 0.5
          ? mix(mid, top, smoothstep(0.5, 1.0, h))
          : mix(bot, mid, smoothstep(0.0, 0.5, h));
        outColor = vec4(c, 1.0);
      }`,
  });
  sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  // ---- ground: subtle radial-shaded disc ----
  const gndGeo = new THREE.CircleGeometry(120, 64);
  const gndMat = new THREE.MeshStandardMaterial({
    color: 0x6e8556, roughness: 0.95, metalness: 0.0,
  });
  ground = new THREE.Mesh(gndGeo, gndMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  buildGrass(1.0);

  clock = new THREE.Clock();
  return { scene, camera, renderer };
}

// ---- instanced grass blades around the horse ----
// Blades are laid out on a PERIODIC lattice in x with period 0.5 m
// (GROUND_PERIOD): when the field slides back by 0.5 m it lands exactly
// on itself, so the treadmill ground scroll is seamless. Each blade's x
// is k*0.5 + jitter(0.42), leaving a deterministic gap at the seam.
function buildGrass(density) {
  const blade = new THREE.PlaneGeometry(0.045, 0.28);
  blade.translate(0, 0.14, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x5f7a44, roughness: 0.9, side: THREE.DoubleSide,
  });
  grassMesh = new THREE.InstancedMesh(blade, mat, GRASS_COUNT);
  grassMesh.receiveShadow = true;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const rng = mulberry32(42);
  for (let i = 0; i < GRASS_COUNT; i++) {
    const r = 1.35 + Math.sqrt(rng()) * 16;      // keep clear of the horse
    const a = rng() * Math.PI * 2;
    // x snapped to the 0.5 m lattice (plus deterministic in-cell jitter)
    const xCell = Math.floor(Math.cos(a) * r / 0.5);
    pos.set(xCell * 0.5 + 0.25 + (rng() - 0.5) * 0.42, 0, Math.sin(a) * r);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI);
    const tilt = (rng() - 0.5) * 0.35;
    q.multiply(new THREE.Quaternion().setFromEuler(
      new THREE.Euler(tilt, 0, tilt)));
    s.setScalar(0.6 + rng() * 0.9);
    m.compose(pos, q, s);
    grassMesh.setMatrixAt(i, m);
  }
  grassMesh.count = Math.floor(GRASS_COUNT * density);
  scene.add(grassMesh);
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function setSunIntensity(v)   { if (lights) lights.key.intensity = 3.0 * v; }
export function setEnvIntensity(v) {
  if (!lights) return;
  lights.fill.intensity = 0.85 * v;
  lights.hemi.intensity = 0.55 * v;
  lights.rim.intensity = 1.1 * Math.max(0.3, v);
}
export function setGrassDensity(v)   { if (grassMesh) grassMesh.count = Math.floor(GRASS_COUNT * v); }
export function setShadowsEnabled(b) {
  renderer.shadowMap.enabled = b;
  lights.key.castShadow = b;
  scene.traverse((o) => {
    if (o.material) o.material.needsUpdate = true;
  });
}

export function onResize() {
  if (!renderer) return;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}

export function renderFrame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  const groundSpeed = tickAnimation(dt);   // m/s the treadmill clips imply
  updateControls(dt);
  scrollGround(groundSpeed, dt);
  renderer.render(scene, camera);
}

// ---- treadmill ground: the whole grass field slides backward at the
// gait's ground speed and wraps on a 0.5 m period, so hooves planted in
// the clips stay visually pinned to the moving ground ----
let groundOffset = 0;
const GROUND_PERIOD = 0.5;
function scrollGround(speed, dt) {
  if (!speed || !grassMesh) return;
  groundOffset = (groundOffset - speed * dt) % GROUND_PERIOD;
  grassMesh.position.x = groundOffset;
}

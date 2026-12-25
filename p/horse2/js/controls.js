// controls.js — OrbitControls + view presets + camera constraints.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let controls = null;
let camera = null;

const DEFAULT_POS = new THREE.Vector3(3.4, -2.6, 1.7);
const DEFAULT_TGT = new THREE.Vector3(-0.1, 0, 0.9);

export function initControls(cam, dom) {
  camera = cam;
  controls = new OrbitControls(camera, dom);
  controls.target.copy(DEFAULT_TGT);
  camera.position.copy(DEFAULT_POS);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.1;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.495;   // never below ground
  controls.minPolarAngle = 0.05;
  controls.enablePan = true;
  controls.panSpeed = 0.6;
  controls.zoomSpeed = 0.9;
  controls.update();
}

// authored view presets (matching the Blender turntable angles)
const VIEWS = {
  front: { pos: [4.4, 0.4, 1.3], tgt: [0.4, 0, 1.1] },
  left:  { pos: [-0.3, -4.2, 1.4], tgt: [-0.2, 0, 0.9] },
  right: { pos: [-0.3, 4.2, 1.4], tgt: [-0.2, 0, 0.9] },
  rear:  { pos: [-4.4, 0.4, 1.5], tgt: [-0.5, 0, 1.0] },
};

export function focusView(name) {
  const v = VIEWS[name];
  if (!v || !controls) return;
  tweenCamera(new THREE.Vector3(...v.pos),
              new THREE.Vector3(...v.tgt));
}

export function resetCamera() {
  tweenCamera(DEFAULT_POS.clone(), DEFAULT_TGT.clone());
}

let tween = null;
function tweenCamera(toPos, toTgt) {
  tween = {
    from: camera.position.clone(),
    fromT: controls.target.clone(),
    to: toPos,
    toT: toTgt,
    t: 0,
    dur: 0.6,
  };
}

export function updateControls(dt) {
  if (tween) {
    tween.t += dt / tween.dur;
    const k = Math.min(1, tween.t);
    const e = k * k * (3 - 2 * k);   // smoothstep
    camera.position.lerpVectors(tween.from, tween.to, e);
    controls.target.lerpVectors(tween.fromT, tween.toT, e);
    if (k >= 1) tween = null;
  }
  controls.update();
}

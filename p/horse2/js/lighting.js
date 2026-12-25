// lighting.js — three-point lighting + environment for the horse scene.
import * as THREE from 'three';

export function buildLights(scene) {
  // key: warm sun
  const key = new THREE.DirectionalLight(0xfff2dd, 3.0);
  key.position.set(6, -4, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 30;
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  // fill: cool sky bounce, no shadow
  const fill = new THREE.DirectionalLight(0xbcd4ee, 0.85);
  fill.position.set(-5, 5, 3);
  scene.add(fill);

  // rim: from behind for silhouette separation
  const rim = new THREE.DirectionalLight(0xdfeaff, 1.1);
  rim.position.set(-6, -2, 5);
  scene.add(rim);

  // ambient hemisphere: sky/ground
  const hemi = new THREE.HemisphereLight(0xcfe5ff, 0x8a7a55, 0.55);
  scene.add(hemi);

  return { key, fill, rim, hemi };
}

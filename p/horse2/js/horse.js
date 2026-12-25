// horse.js — GLB loading + scene-graph preparation + region mapping.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ANATOMY } from './anatomy-data.js';

export let horseRoot = null;
export let skinnedMeshes = [];
export let mixer = null;
export let clips = [];

const ANIM_ORDER = ['Idle', 'Walk', 'Trot', 'Canter', 'Look', 'HeadLow'];

// Named anatomical regions → mesh-name prefixes from the Blender build.
const REGION_MESHES = {
  head:    ['Head', 'Eye_', 'Iris_', 'Lids_', 'Ear_', 'Forelock'],
  neck:    ['Neck', 'Mane'],
  torso:   ['Body'],
  forelegs:['Leg_FL', 'Leg_FR'],
  shoulder:['Leg_FL', 'Leg_FR'],
  hindlegs:['Leg_HL', 'Leg_HR'],
  hooves:  ['Hoof_'],
  mane:    ['Mane'],
  tail:    ['Tail'],
};

export function loadHorse(scene, { onProgress, onError } = {}) {
  const loader = new GLTFLoader();
  // relative path — resolves correctly under repo subdirectory hosting
  const url = new URL('models/horse.glb', document.baseURI).href;

  return new Promise((resolve, reject) => {
    loader.load(url, (gltf) => {
      try {
        const root = gltf.scene;
        horseRoot = root;
        root.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            skinnedMeshes.push(o);
            o.userData.region = regionOf(o.name);
          }
          if (o.isSkinnedMesh) {
            o.frustumCulled = false;
          }
        });
        scene.add(root);
        mixer = new THREE.AnimationMixer(root);
        clips = gltf.animations.slice();
        clips.sort((a, b) => {
          const ia = ANIM_ORDER.indexOf(a.name), ib = ANIM_ORDER.indexOf(b.name);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
        onProgress?.(100, 'Ready');
        resolve(gltf);
      } catch (e) {
        onError?.(e.message);
        reject(e);
      }
    }, (ev) => {
      if (ev.total) {
        onProgress?.(Math.min(99, ev.loaded / ev.total * 100), 'Loading model…');
      } else {
        onProgress?.(50, 'Loading model…');
      }
    }, (err) => {
      const msg = 'models/horse.glb could not be fetched or parsed. ' +
        (err?.message || err || '');
      onError?.(msg);
      reject(new Error(msg));
    });
  });
}

function regionOf(meshName) {
  for (const [region, prefixes] of Object.entries(REGION_MESHES)) {
    for (const p of prefixes) {
      if (meshName.startsWith(p)) return region;
    }
  }
  return null;
}

export function describeRegion(region) {
  return ANATOMY[region] || null;
}

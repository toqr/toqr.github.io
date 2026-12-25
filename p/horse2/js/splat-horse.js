// splat-horse.js — Gaussian-Splat-Lite rendering of the horse.
//
// Loads the baked packet (models/horse-splats.bin, 13 floats/splat) plus
// the region sidecar (models/horse-splats.json) and builds a
// ProceduralSplats + SplatMesh drawn by a single scene-level
// GaussianSplatRenderer. Because ProceduralSplats preserves input order,
// each raycast hit's hit.splat.index maps straight through
// meta.regionOfSplat to an anatomy region — the inspection card works
// in splat view exactly as it does on the skinned mesh.
import * as THREE from 'three';
import { GaussianSplatRenderer, SplatMesh, ProceduralSplats }
  from 'gaussian-splat-lite';
import { describeRegion } from './horse.js';
import { skinnedMeshes } from './horse.js';

let splatRenderer = null;   // one per renderer (draws every SplatMesh)
let splatMesh = null;
let meta = null;            // sidecar: regionKeys + regionOfSplat
let regionAt = null;        // Int32Array view over regionOfSplat
let lastRegionHover = null;

export function splatReady() {
  return !!splatMesh && splatMesh.isInitialized;
}

export async function loadSplatHorse(scene, renderer, { onProgress } = {}) {
  if (splatMesh) return splatMesh;
  const base = new URL('models/', document.baseURI).href;
  // fetch sidecar + packet (relative — subdirectory-hosting safe)
  const [metaRes, binRes] = await Promise.all([
    fetch(base + 'horse-splats.json'),
    fetch(base + 'horse-splats.bin'),
  ]);
  if (!metaRes.ok || !binRes.ok) throw new Error('splat assets missing');
  meta = await metaRes.json();
  regionAt = Int32Array.from(meta.regionOfSplat);
  const buf = await binRes.arrayBuffer();
  const f = new Float32Array(buf);
  const n = meta.count;
  if (f.length !== n * 13) throw new Error('splat packet size mismatch');
  // de-interleave into ProceduralSplats input arrays (fresh buffers — the
  // constructor takes ownership)
  const centers = new Float32Array(n * 3);
  const quats = new Float32Array(n * 4);
  const scales = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const p = i * 13;
    centers[i * 3] = f[p]; centers[i * 3 + 1] = f[p + 1];
    centers[i * 3 + 2] = f[p + 2];
    quats[i * 4] = f[p + 3]; quats[i * 4 + 1] = f[p + 4];
    quats[i * 4 + 2] = f[p + 5]; quats[i * 4 + 3] = f[p + 6];
    scales[i * 3] = f[p + 7]; scales[i * 3 + 1] = f[p + 8];
    scales[i * 3 + 2] = f[p + 9];
    colors[i * 3] = f[p + 10]; colors[i * 3 + 1] = f[p + 11];
    colors[i * 3 + 2] = f[p + 12];
  }
  if (onProgress) onProgress(0.8);
  // one scene-level renderer draws all splats (WebGL2 backend — we run a
  // classic THREE.WebGLRenderer, which GaussianSplatRenderer supports)
  if (!splatRenderer) {
    splatRenderer = new GaussianSplatRenderer({ renderer });
    scene.add(splatRenderer);
  }
  const splats = new ProceduralSplats({ centers, quaternions: quats,
                                        scales, colors });
  splatMesh = new SplatMesh({ splats });
  scene.add(splatMesh);
  splatMesh.visible = false;
  await splatMesh.initialized;
  if (onProgress) onProgress(1);
  return splatMesh;
}

export function setSplatMode(enabled) {
  const showSplat = enabled && splatReady();
  if (splatMesh) splatMesh.visible = showSplat;
  for (const m of skinnedMeshes) m.visible = !showSplat;
  if (!showSplat) lastRegionHover = null;
  return showSplat;
}

export function inSplatMode() {
  return !!(splatMesh && splatMesh.visible);
}

// visible SplatMeshes for the interaction raycaster (empty when disabled)
export function splatMeshes() {
  return splatMesh && splatMesh.visible ? [splatMesh] : [];
}

// anatomy inspection for splat view: map a raycast hit on the SplatMesh
// back to a region through the sidecar index table
export function regionFromSplatHit(hit) {
  if (!meta || !hit || !hit.splat) return null;
  const idx = hit.splat.index;
  if (typeof idx !== 'number' || idx < 0 || idx >= regionAt.length) return null;
  return meta.regionKeys[regionAt[idx]];
}

export function describeSplatHit(hit) {
  const region = regionFromSplatHit(hit);
  if (!region) return null;
  return describeRegion(region);
}

// highlight a region in splat view by moving its splats out along their
// normals is not cheap — instead we pulse the mesh highlight card only.
// (SplatEdit-style recolor needs SDF machinery; skip for the toggle MVP.)
export function clearSplatHover() {
  lastRegionHover = null;
}

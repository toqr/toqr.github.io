// interaction.js — raycast selection for anatomical inspection.
// Clicking (not dragging) picks the anatomical region under the cursor and
// shows its info card. Deliberately independent of OrbitControls.
import * as THREE from 'three';
import { skinnedMeshes, describeRegion } from './horse.js';
import { inSplatMode, describeSplatHit, splatMeshes } from './splat-horse.js';

let raycaster, pointer, downPos, moved;
let highlightMat = null;
let highlighted = [];

export function setupInteraction(camera, dom) {
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  moved = false;

  dom.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    moved = false;
  });
  dom.addEventListener('pointermove', (e) => {
    if (downPos &&
        Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) {
      moved = true;   // it's a drag — don't treat as a click
    }
  });
  dom.addEventListener('pointerup', (e) => {
    if (moved) return;
    pick(e, camera, dom);
  });
}

function pick(e, camera, dom) {
  const rect = dom.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  raycaster.firstHitOnly = true;

  clearHighlight();
  if (inSplatMode()) {
    // splat view: hit the SplatMesh and map the splat index back to a
    // region through the baked sidecar
    const hits = raycaster.intersectObjects(splatMeshes(), false);
    const hit = hits.find((h) => h.splat);
    if (hit) {
      const info = describeSplatHit(hit);
      if (info) { showCard(info); return; }
    }
    hideCard();
    return;
  }
  const hits = raycaster.intersectObjects(skinnedMeshes, false);
  const hit = hits.find((h) => h.object.userData.region);
  if (hit) {
    const region = hit.object.userData.region;
    const info = describeRegion(region);
    if (info) {
      showCard(info);
      highlightRegion(region);
    }
  } else {
    hideCard();
  }
}

function highlightRegion(region) {
  for (const mesh of skinnedMeshes) {
    if (mesh.userData.region === region) {
      if (!highlightMat) {
        highlightMat = new THREE.MeshBasicMaterial({
          color: 0xd8a25a, wireframe: true, transparent: true,
          opacity: 0.35,
        });
      }
      mesh.userData.origMat = mesh.material;
      mesh.material = highlightMat;
      highlighted.push(mesh);
    }
  }
}

function clearHighlight() {
  for (const mesh of highlighted) {
    if (mesh.userData.origMat) mesh.material = mesh.userData.origMat;
  }
  highlighted = [];
}

function showCard(info) {
  const card = document.getElementById('anatomy-card');
  document.getElementById('anatomy-name').textContent = info.name;
  document.getElementById('anatomy-desc').textContent = info.desc;
  document.getElementById('anatomy-func').textContent = info.func;
  card.hidden = false;
  document.getElementById('anatomy-close').onclick = () => {
    card.hidden = true;
    clearHighlight();
  };
}

function hideCard() {
  document.getElementById('anatomy-card').hidden = true;
}

// main.js — application entry point: renderer, loop, wiring.
// Static site: all paths relative so it works under any GitHub Pages
// subdirectory (e.g. https://user.github.io/horse-project/).
import { initScene, renderFrame, onResize, setSunIntensity,
         setEnvIntensity, setGrassDensity, setShadowsEnabled } from './environment.js';
import { loadHorse } from './horse.js';
import { initControls, focusView, resetCamera } from './controls.js';
import { setupInteraction } from './interaction.js';
import { initAnimationUI, playDefault, setPaused, setSpeedFactor } from './animations.js';
import { loadSplatHorse, setSplatMode, splatReady } from './splat-horse.js';

const canvas = document.getElementById('scene');

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

function fail(msg) {
  const err = document.getElementById('error');
  document.getElementById('error-msg').textContent = msg;
  err.hidden = false;
  document.getElementById('loading').classList.add('hidden');
}

async function boot() {
  if (!webglAvailable()) {
    fail('WebGL is not available or is disabled in this browser. Enable hardware acceleration or try a recent version of Chrome, Edge, Firefox or Safari.');
    return;
  }

  const { scene, camera, renderer } = initScene(canvas);
  initControls(camera, canvas);
  setupInteraction(camera, renderer.domElement);

  try {
    await loadHorse(scene, {
      onProgress: (pct, label) => {
        document.getElementById('load-fill').style.width = pct + '%';
        document.getElementById('load-pct').textContent = Math.round(pct) + '%';
        if (label) document.getElementById('load-label').textContent = label;
      },
      onError: fail,
    });
  } catch (e) {
    fail('The 3D model could not be loaded: ' + e.message);
    return;
  }

  initAnimationUI();
  setupSceneControls();
  playDefault();
  setupRenderModeToggle(scene, renderer);

  const loading = document.getElementById('loading');
  loading.classList.add('hidden');
  setTimeout(() => loading.remove(), 600);

  let frames = 0, last = performance.now();
  function loop(now) {
    renderFrame();
    frames++;
    if (now - last > 1000) {
      document.getElementById('fps').textContent =
        frames + ' fps · ' + (renderer.info.render.triangles / 1000).toFixed(0) + 'k tris';
      frames = 0; last = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

function setupRenderModeToggle(scene, renderer) {
  const btnMesh = document.getElementById('btn-mesh');
  const btnSplat = document.getElementById('btn-splat');
  if (!btnMesh || !btnSplat) return;
  // bake-in background load; toggling before it's ready is a no-op
  loadSplatHorse(scene, renderer).catch((e) => {
    console.warn('splat assets unavailable:', e.message);
    btnSplat.disabled = true;
    btnSplat.title = 'Splat assets unavailable';
  });
  const activate = (splat) => {
    const ok = setSplatMode(splat);
    btnMesh.classList.toggle('active', !ok);
    btnSplat.classList.toggle('active', ok);
    if (splat && !ok) btnSplat.textContent = 'Loading…';
    if (ok) btnSplat.textContent = 'Splats';
  };
  btnMesh.addEventListener('click', () => activate(false));
  btnSplat.addEventListener('click', () => activate(true));
  // when the bake finishes mid-session, honor an eager toggle
  const poll = setInterval(() => {
    if (splatReady()) {
      clearInterval(poll);
      btnSplat.disabled = false;
      if (btnSplat.classList.contains('active')) activate(true);
    } else if (btnSplat.disabled) {
      clearInterval(poll);
    }
  }, 500);
}

function setupSceneControls() {
  const $ = (id) => document.getElementById(id);
  $('sun').addEventListener('input', (e) => setSunIntensity(+e.target.value));
  $('env').addEventListener('input', (e) => setEnvIntensity(+e.target.value));
  $('ground').addEventListener('input', (e) => setGrassDensity(+e.target.value));
  $('shadows').addEventListener('change', (e) => setShadowsEnabled(e.target.checked));

  $('btn-front').addEventListener('click', () => focusView('front'));
  $('btn-left').addEventListener('click', () => focusView('left'));
  $('btn-right').addEventListener('click', () => focusView('right'));
  $('btn-rear').addEventListener('click', () => focusView('rear'));
  $('btn-reset').addEventListener('click', () => resetCamera());

  $('btn-play').addEventListener('click', () => {
    const btn = $('btn-play');
    const isPlaying = btn.classList.contains('active');
    const nowPaused = setPaused(isPlaying);   // if playing → pause
    btn.classList.toggle('active', !nowPaused);
    btn.textContent = nowPaused ? '▶ Play' : '❚❚ Pause';
  });
  $('speed').addEventListener('input', (e) => {
    const v = +e.target.value;
    setSpeedFactor(v);
    $('speed-val').textContent = v.toFixed(1) + '×';
  });

  $('panel-toggle').addEventListener('click', () => {
    const panel = $('panel');
    const btn = $('panel-toggle');
    const hidden = panel.classList.toggle('hidden');
    btn.classList.toggle('active', !hidden);
  });
  if (window.matchMedia('(max-width: 720px)').matches) {
    $('panel').classList.add('hidden');
  } else {
    $('panel-toggle').classList.add('active');
  }
}

window.addEventListener('resize', onResize);
boot();

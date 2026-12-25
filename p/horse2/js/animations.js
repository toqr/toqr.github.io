// animations.js — AnimationMixer controls: play/pause, crossfade, speed,
// and treadmill ground-speed reporting for the environment scroll.
import * as THREE from 'three';
import { mixer, clips } from './horse.js';

let currentAction = null;
let currentName = null;
let paused = false;
let speedFactor = 1.0;
let fadeDur = 0.45;

// ground speeds (m/s) of the treadmill clips — MUST match the Blender
// GAITS table in blender/scripts/animate_horse.py (S * FPS / frames):
//   Walk   0.80 m / (29 f / 24 fps) = 0.662
//   Trot   1.00 m / (23 f / 24 fps) = 1.043
//   Canter 0.95 m / (25 f / 24 fps) = 0.912
export const GAIT_SPEED = {
  Idle: 0, Walk: 0.662, Trot: 1.043, Canter: 0.912,
  Look: 0, HeadLow: 0,
};
let groundSpeed = 0;      // current, after user speed factor
let targetSpeed = 0;

export function initAnimationUI() {
  const buttons = document.querySelectorAll('#anim-buttons button');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      playClip(btn.dataset.anim);
    });
  });
}

export function playClip(name) {
  if (!mixer) return;
  const clip = clips.find((c) => c.name === name);
  if (!clip) return;
  const next = mixer.existingAction(clip) || mixer.clipAction(clip);
  next.reset();
  next.setEffectiveTimeScale(speedFactor);
  next.setEffectiveWeight(1);
  next.paused = paused;
  if (currentAction && currentAction !== next) {
    next.crossFadeFrom(currentAction, fadeDur, true);
  }
  next.play();
  currentAction = next;
  currentName = name;
  targetSpeed = GAIT_SPEED[name] || 0;
}

export function playDefault() {
  playClip('Idle');
}

export function setPaused(p) {
  paused = p;
  if (currentAction) currentAction.paused = p;
  return paused;
}

export function setSpeedFactor(v) {
  speedFactor = v;
  if (currentAction) currentAction.setEffectiveTimeScale(v);
  targetSpeed = (GAIT_SPEED[currentName] || 0) * v;
}

export function resetAnimation() {
  if (currentAction) currentAction.reset().play();
}

export function currentClipName() {
  return currentName;
}

// called from the render loop: ease the scroll speed so gait crossfades
// don't snap the ground; returns metres/second of ground travel
export function tick(delta) {
  if (mixer && !paused) {
    mixer.update(delta * speedFactor);
  }
  const pausedNow = paused || !currentAction;
  const goal = pausedNow ? 0 : targetSpeed;
  groundSpeed += (goal - groundSpeed) * Math.min(1, delta * 3.0);
  return groundSpeed;
}

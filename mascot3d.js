/* ═══════════════════════════════════════════════════════════════════════════
   mascot3d.js — Viewport-Wide Interactive 3D Tboxfinn Mascot
   Loads models/tboxfinn.glb with:
   - Full skeletal + ARTICULATED FINGER animations (fist, open splayed wave,
     index-pointing poke, relaxed curl, panicking drag grab, running fists!)
   - Viewport-wide drag & drop + fling velocity + elastic wall bounce + landing squash
   - Playful "escape the mouse" dodge AI (runs sideways with pumping fists,
     pauses after 2 dodges so he is always fun & catchable, toggleable via 🏃)
   - Home anchor beside the Jihanki machine + double-click / ↩ button to return
   - AFK behaviors (poke vending machine after 10s, nap with Zzz after 30s)
   ═══════════════════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/loaders/GLTFLoader.js';

const homeEl = document.getElementById('mascot-home');
const stageEl = document.getElementById('mascot-stage');
const canvasEl = document.getElementById('mascot-canvas');
const bubbleEl = document.getElementById('mascot-bubble');
const fallbackEl = document.getElementById('mascot-fallback');
const hitboxEl = document.getElementById('mascot-hitbox');
const btnHomeEl = document.getElementById('mascot-btn-home');
const btnDodgeEl = document.getElementById('mascot-btn-dodge');
const jihankiEl = document.getElementById('jihanki');
const jihankiTopEl = document.getElementById('jihanki-top-face');

if (stageEl && canvasEl && homeEl && hitboxEl) {
  bootMascot();
}

function getLang() {
  return document.documentElement.getAttribute('lang') === 'es' ? 'es' : 'en';
}

function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function getUi() {
  const data = window.PORTFOLIO_DATA;
  return data ? (data.ui[getLang()] || data.ui.en) : null;
}

function readDodgePref() {
  try {
    return localStorage.getItem('tbox_dodge') !== 'off';
  } catch {
    return true;
  }
}

function writeDodgePref(val) {
  try {
    localStorage.setItem('tbox_dodge', val ? 'on' : 'off');
  } catch {}
}

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

let bubbleTimer = null;
function say(text, ms = 2600) {
  if (!bubbleEl || !text) return;
  bubbleEl.textContent = text;
  bubbleEl.classList.add('is-visible');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    bubbleEl.classList.remove('is-visible');
  }, ms);
}

function showFallback() {
  if (canvasEl) canvasEl.style.display = 'none';
  if (fallbackEl) fallbackEl.style.display = 'flex';
}

function pickRandom(arr, fallback) {
  if (!Array.isArray(arr) || !arr.length) return fallback;
  return arr[Math.floor(Math.random() * arr.length)];
}

async function bootMascot() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';

  // Position & gravity physics state (always synced to stageEl via translate3d)
  let stageW = 144;
  let stageH = 212;
  let homeX = 0;
  let homeY = 0;
  let posX = 0;
  let posY = 0;
  let velX = 0;
  let velY = 0;
  let isHome = true;
  let isDragging = false;
  let isFalling = false;
  let isReturningHome = false;
  let surface = 'home'; // 'home' | 'machine' | 'floor' | 'air'
  let escapeEnabled = !prefersReduced && readDodgePref();
  let overlayState = { wall: false, socials: false };

  const GRAVITY = 2250; // px/s^2 crisp arcade gravity!
  const getFootOffset = () => Math.round(stageH * 0.095); // boots sit cleanly above stage bottom margin
  const getFloorSurfaceY = () => window.innerHeight - 28;

  // Platform rect for the 3D Vending Machine rooftop!
  const getMachineTopPlatform = () => {
    if (!jihankiEl || overlayState.wall) return null;
    const mr = jihankiEl.getBoundingClientRect();
    if (mr.width < 40 || mr.height < 40) return null;
    const tr = jihankiTopEl ? jihankiTopEl.getBoundingClientRect() : null;
    // Stand neatly on the horizontal center of the 3D top face
    const surfaceY = tr && tr.height > 4
      ? tr.top + tr.height * 0.62
      : mr.top - 4;
    return {
      left: mr.left + 12,
      right: mr.right - 12,
      surfaceY
    };
  };

  // Visual subtle 3D parallax tilt for the Jihanki cabinet (keeps front buttons razor-sharp)
  const updateMachineTilt = (clientX, clientY) => {
    if (!jihankiEl || prefersReduced || window.innerWidth < 920 || overlayState.wall) return;
    const mr = jihankiEl.getBoundingClientRect();
    const cx = mr.left + mr.width * 0.5;
    const cy = mr.top + mr.height * 0.5;
    const nx = Math.max(-1, Math.min(1, (clientX - cx) / 520));
    const ny = Math.max(-1, Math.min(1, (clientY - cy) / 480));
    jihankiEl.style.setProperty('--vm-ry', `${(-3.2 + nx * 2.4).toFixed(2)}deg`);
    jihankiEl.style.setProperty('--vm-rx', `${(1.4 - ny * 1.8).toFixed(2)}deg`);
  };

  // Start falling with optional initial velocity (gravity lands him on machine top or floor!)
  const startFalling = (vx = 0, vy = 0) => {
    isFalling = true;
    isHome = false;
    isReturningHome = false;
    surface = 'air';
    velX = vx;
    velY = vy;
    stageEl.classList.add('is-airborne');
    updateOverlayClass();
  };

  // Visual squash & stretch on grab/drop/bounce
  let scaleX = 1;
  let scaleY = 1;
  let tgtScaleX = 1;
  let tgtScaleY = 1;

  const clampPos = (x, y) => {
    const minX = -24;
    const maxX = Math.max(minX, window.innerWidth - stageW + 24);
    const minY = -12;
    const maxY = Math.max(minY, window.innerHeight - stageH + 14);
    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y))
    };
  };

  const updateBubblePlacement = () => {
    if (!bubbleEl) return;
    const centerX = posX + stageW * 0.5;
    const pad = 110;
    let shift = 0;
    if (centerX < pad) shift = pad - centerX;
    else if (centerX > window.innerWidth - pad) shift = (window.innerWidth - pad) - centerX;
    bubbleEl.style.setProperty('--bubble-shift', `${Math.round(shift)}px`);
    const sideLeft = posY < 96 && centerX > 240;
    bubbleEl.classList.toggle('is-side-left', sideLeft);
    bubbleEl.classList.toggle('is-below', !sideLeft && posY < 76);
  };

  const applyStageTransform = () => {
    stageEl.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    updateBubblePlacement();
  };

  const updateOverlayClass = () => {
    stageEl.classList.toggle('is-hidden-wall', isHome && overlayState.wall);
    stageEl.classList.toggle('is-dimmed', isHome && !overlayState.wall && overlayState.socials);
    stageEl.classList.toggle('is-roaming', !isHome);
  };

  const syncHomeRect = (snapIfHome = true) => {
    const r = homeEl.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    stageW = r.width;
    stageH = r.height;
    homeX = r.left;
    homeY = r.top;
    if (isHome && snapIfHome) {
      posX = homeX;
      posY = homeY;
      applyStageTransform();
    } else if (surface === 'machine') {
      const m = getMachineTopPlatform();
      if (m) {
        posX = Math.max(m.left - stageW * 0.35, Math.min(m.right - stageW * 0.65, posX));
        posY = m.surfaceY - (stageH - getFootOffset());
        applyStageTransform();
      } else {
        startFalling(0, 0);
      }
    } else if (surface === 'floor') {
      const c = clampPos(posX, getFloorSurfaceY() - (stageH - getFootOffset()));
      posX = c.x;
      posY = c.y;
      applyStageTransform();
    } else if (!isHome) {
      const c = clampPos(posX, posY);
      posX = c.x;
      posY = c.y;
      applyStageTransform();
    }
  };

  const syncDodgeBtn = () => {
    if (!btnDodgeEl) return;
    const L = getUi();
    btnDodgeEl.setAttribute('aria-pressed', String(escapeEnabled));
    btnDodgeEl.title = escapeEnabled
      ? (L?.mascotDodgeOn || 'Playful dodge: ON')
      : (L?.mascotDodgeOff || 'Playful dodge: OFF');
    if (btnHomeEl) btnHomeEl.title = L?.mascotHomeTitle || 'Return beside machine';
  };
  syncDodgeBtn();
  syncHomeRect(true);

  if (!webglOk() || !isHttp) {
    showFallback();
    bindFallbackInteractions();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'default'
    });
  } catch {
    showFallback();
    bindFallbackInteractions();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0.22, 1.30, 5.05);
  camera.lookAt(0.06, 0.90, 0);

  // Lighting tuned per theme so orange box head pops in both Midnight Dark & Koi Light
  const hemiLight = new THREE.HemisphereLight(0xfff4e0, 0x243447, 1.25);
  const keyLight = new THREE.DirectionalLight(0xffefd6, 2.05);
  keyLight.position.set(3.2, 5.2, 4.5);
  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.25);
  rimLight.position.set(-3.4, 2.8, -2.5);
  const accentBounce = new THREE.PointLight(0xffa300, 1.15, 7);
  accentBounce.position.set(1.6, 1.3, 1.2);

  scene.add(hemiLight, keyLight, rimLight, accentBounce);

  const applyThemeLights = (theme) => {
    if (theme === 'light') {
      hemiLight.color.setHex(0xfffdf8);
      hemiLight.groundColor.setHex(0xcabca8);
      hemiLight.intensity = 1.45;
      keyLight.intensity = 1.8;
      rimLight.color.setHex(0xffd2a1);
      rimLight.intensity = 0.7;
      accentBounce.intensity = 0.55;
      renderer.toneMappingExposure = 1.02;
    } else {
      hemiLight.color.setHex(0xfff0d4);
      hemiLight.groundColor.setHex(0x1f2d40);
      hemiLight.intensity = 1.2;
      keyLight.intensity = 2.0;
      rimLight.color.setHex(0x60a5fa);
      rimLight.intensity = 1.35;
      accentBounce.intensity = 1.45;
      renderer.toneMappingExposure = 1.1;
    }
  };
  applyThemeLights(getTheme());

  const resize = () => {
    syncHomeRect(true);
    const w = Math.max(stageEl.clientWidth, 120);
    const h = Math.max(stageEl.clientHeight, 140);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', () => syncHomeRect(true), { passive: true });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => resize()).observe(homeEl);
  }

  // Load models/tboxfinn.glb
  let gltf;
  try {
    gltf = await new GLTFLoader().loadAsync('models/tboxfinn.glb');
  } catch (err) {
    console.warn('Could not load models/tboxfinn.glb:', err);
    showFallback();
    bindFallbackInteractions();
    return;
  }

  const model = gltf.scene;
  const pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot);

  model.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (!m) return;
      if (m.name === 'm_Face') {
        m.roughness = 0.9;
        m.metalness = 0.0;
      } else if (m.name === 'm_Head') {
        m.roughness = 0.72;
        m.metalness = 0.04;
      } else if (m.name === 'm_Boots') {
        m.roughness = 0.58;
        m.metalness = 0.12;
      } else {
        m.roughness = 0.65;
        m.metalness = 0.05;
      }
      m.needsUpdate = true;
    });
  });

  // Normalize character height based on bones so base sits firmly at y = 0
  model.updateMatrixWorld(true);
  const boneBox = new THREE.Box3();
  model.traverse((o) => {
    if (o.isBone) boneBox.expandByPoint(o.getWorldPosition(new THREE.Vector3()));
  });
  const rawSize = boneBox.getSize(new THREE.Vector3());
  const targetH = 1.88;
  const normScale = targetH / Math.max(rawSize.y, 0.001);
  model.scale.setScalar(normScale);
  model.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3();
  model.traverse((o) => {
    if (o.isBone) scaledBox.expandByPoint(o.getWorldPosition(new THREE.Vector3()));
  });
  const center = scaledBox.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -scaledBox.min.y - 0.14, -center.z);
  model.updateMatrixWorld(true);

  const BASE_YAW = 0.24;
  pivot.rotation.y = BASE_YAW;

  // Capture ALL bones (body + all 30 finger phalanx bones!) normalized without dots
  const bones = {};
  const restQ = {};
  const restWorldQInv = {};
  const canon = (n) => (n || '').replace(/\./g, '');

  model.traverse((o) => {
    if (!o.isBone) return;
    const key = canon(o.name);
    bones[key] = o;
    restQ[key] = o.quaternion.clone();
    const wq = o.getWorldQuaternion(new THREE.Quaternion());
    restWorldQInv[key] = wq.invert();
  });

  // Reusable math helpers
  const _axis = new THREE.Vector3();
  const _deltaQ = new THREE.Quaternion();
  const _accumQ = new THREE.Quaternion();
  const _tmpQ = new THREE.Quaternion();
  const _euler = new THREE.Euler();

  // Body-space bone rotation (good for arms/torso/head/legs)
  const poseBone = (name, rx = 0, ry = 0, rz = 0) => {
    const b = bones[name];
    if (!b || !restQ[name] || !restWorldQInv[name]) return;
    _accumQ.identity();
    if (ry !== 0) {
      _axis.set(0, 1, 0).applyQuaternion(restWorldQInv[name]);
      _deltaQ.setFromAxisAngle(_axis, ry);
      _accumQ.multiply(_deltaQ);
    }
    if (rx !== 0) {
      _axis.set(1, 0, 0).applyQuaternion(restWorldQInv[name]);
      _deltaQ.setFromAxisAngle(_axis, rx);
      _accumQ.multiply(_deltaQ);
    }
    if (rz !== 0) {
      _axis.set(0, 0, 1).applyQuaternion(restWorldQInv[name]);
      _deltaQ.setFromAxisAngle(_axis, rz);
      _accumQ.multiply(_deltaQ);
    }
    _tmpQ.copy(restQ[name]).multiply(_accumQ);
    b.quaternion.copy(_tmpQ);
  };

  // Local bone rotation (ideal for finger phalanges flexing along local X & splaying along local Z!)
  const poseLocal = (name, rx = 0, ry = 0, rz = 0) => {
    const b = bones[name];
    if (!b || !restQ[name]) return;
    _euler.set(rx, ry, rz, 'XYZ');
    _deltaQ.setFromEuler(_euler);
    b.quaternion.copy(restQ[name]).multiply(_deltaQ);
  };

  // Articulated finger driver for one hand ('L' or 'R')
  // Each finger curl: 0 = flat open, 1 = tightly curled fist (negative local X in Blender rig)
  const FINGER_LIST = ['Index', 'Middle', 'Ring', 'Pinky'];
  const applyHandFingers = (side, f) => {
    const s = side === 'L' ? 1 : -1;
    const splayBase = f.splay || 0;
    const splayMults = { Index: 1.0, Middle: 0.25, Ring: -0.35, Pinky: -1.05 };

    for (const name of FINGER_LIST) {
      const curl = Math.max(-0.18, Math.min(1.15, f[name.toLowerCase()] ?? 0.25));
      const baseX = -curl * 1.18;
      const midX = -curl * 1.42;
      const tipX = -curl * 1.05;
      const splayZ = splayBase * splayMults[name] * s;
      poseLocal(`Finger_${name}${side}`, baseX, 0, splayZ);
      poseLocal(`Finger_${name}001${side}`, midX, 0, 0);
      poseLocal(`Finger_${name}002${side}`, tipX, 0, 0);
    }

    // Thumb curls forward/inward across the palm when closed, relaxes open when waving
    const tc = Math.max(-0.2, Math.min(1.15, f.thumb ?? 0.2));
    poseLocal(`Finger_Thumb${side}`, -tc * 0.58, 0.26 * tc * s, -0.45 * tc * s);
    poseLocal(`Finger_Thumb001${side}`, -tc * 0.85, 0, -0.18 * tc * s);
    poseLocal(`Finger_Thumb002${side}`, -tc * 0.92, 0, 0);
  };

  // Smoothed body + finger pose channels
  const cur = {
    bodyY: 0,
    bodyYaw: BASE_YAW,
    bodyX: 0,
    bodyRoll: 0,
    bodyPitch: 0,
    hipsX: 0, hipsY: 0, hipsZ: 0,
    chestX: 0, chestY: 0, chestZ: 0,
    headX: 0, headY: 0, headZ: 0,
    armLX: 0, armLY: 0, armLZ: -1.24,
    foreLX: 0, foreLY: -0.22, foreLZ: 0.08,
    handLX: 0, handLY: 0, handLZ: 0,
    armRX: 0, armRY: 0, armRZ: 1.24,
    foreRX: 0, foreRY: 0.22, foreRZ: -0.08,
    handRX: 0, handRY: 0, handRZ: 0,
    thighLX: -0.02, thighLZ: -0.03, calfLX: 0.04,
    thighRX: -0.02, thighRZ: 0.03, calfRX: 0.04,
    // Left hand fingers
    fL_index: 0.28, fL_middle: 0.32, fL_ring: 0.36, fL_pinky: 0.40, fL_thumb: 0.22, fL_splay: 0.02,
    // Right hand fingers
    fR_index: 0.28, fR_middle: 0.32, fR_ring: 0.36, fR_pinky: 0.40, fR_thumb: 0.22, fR_splay: 0.02
  };
  const tgt = { ...cur };

  const setHandTgt = (side, spec) => {
    const p = side === 'L' ? 'fL_' : 'fR_';
    tgt[p + 'index'] = spec.index;
    tgt[p + 'middle'] = spec.middle;
    tgt[p + 'ring'] = spec.ring;
    tgt[p + 'pinky'] = spec.pinky;
    tgt[p + 'thumb'] = spec.thumb;
    tgt[p + 'splay'] = spec.splay ?? 0;
  };

  // Finger presets
  const HAND_RELAXED = { index: 0.28, middle: 0.33, ring: 0.38, pinky: 0.42, thumb: 0.22, splay: 0.02 };
  const HAND_OPEN = { index: -0.08, middle: -0.10, ring: -0.08, pinky: -0.05, thumb: -0.12, splay: 0.20 };
  const HAND_FIST = { index: 1.02, middle: 1.06, ring: 1.08, pinky: 1.10, thumb: 0.92, splay: -0.03 };
  const HAND_POINT = { index: -0.06, middle: 1.02, ring: 1.05, pinky: 1.08, thumb: 0.82, splay: 0.0 };

  // State machine
  // idle | walk | run | tired | wave | poke | celebrate | fist | curious | sleep | drag | dizzy | fall
  let mode = 'idle';
  let modeStart = performance.now();
  let modeDuration = 0;
  let lastActivity = performance.now();
  let pokeTriggeredAt = 0;
  let nextNpcDecisionAt = performance.now() + 3600;
  let clickIdx = 0;
  let afkIdx = 0;
  let lookX = 0;
  let lookY = 0;
  let smoothLookX = 0;
  let smoothLookY = 0;
  let pointerX = window.innerWidth * 0.5;
  let pointerY = window.innerHeight * 0.5;
  let prevPointerX = pointerX;
  let prevPointerY = pointerY;
  let pointerSpeed = 0;

  // Grounded NPC Walk / Run + Stamina state (NO jumpy hopping!)
  let moveTargetX = 0;
  let moveDir = 1; // +1 right, -1 left
  let moveSpeed = 0;
  let stamina = 100; // 0..100 — running drains it; idle/sleep recharges it
  let isExhausted = false;
  let dodgeCooldownUntil = performance.now() + 3200;
  let hoverInsideSince = 0;

  // Drag tracking
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let downX = 0;
  let downY = 0;
  let pointerIsDown = false;
  let activePointerId = null;
  let velSamples = [];
  let manualFingerOverride = null; // debug hook only

  const setMode = (newMode, opts = {}) => {
    const wasSleeping = mode === 'sleep';
    mode = newMode;
    modeStart = performance.now();
    pokeTriggeredAt = 0;

    stageEl.classList.toggle('is-sleeping', newMode === 'sleep');
    stageEl.classList.toggle('is-airborne', newMode === 'drag' || isFalling);

    if (newMode === 'wave') modeDuration = opts.duration || 2400;
    else if (newMode === 'poke') modeDuration = opts.duration || 2100;
    else if (newMode === 'celebrate') modeDuration = opts.duration || 1650;
    else if (newMode === 'fist') modeDuration = opts.duration || 2400;
    else if (newMode === 'curious') modeDuration = opts.duration || 3200;
    else if (newMode === 'dizzy') modeDuration = opts.duration || 1200;
    else if (newMode === 'tired') modeDuration = opts.duration || 3400;
    else modeDuration = 0; // idle, walk, run, drag, fall, sleep end by condition

    if (opts.speech) {
      say(opts.speech, Math.max(modeDuration, 2300));
    } else if (wasSleeping && newMode !== 'sleep') {
      const L = getUi();
      if (L && L.mascotWake) say(L.mascotWake, 1800);
    }
  };

  const resetActivity = () => {
    const now = performance.now();
    lastActivity = now;
    if (mode === 'sleep') {
      setMode('idle');
      nextNpcDecisionAt = now + 3800;
    }
  };

  // Safe horizontal bounds for NPC walking/running on his current surface
  const getSurfaceBoundsX = () => {
    if (surface === 'machine') {
      const m = getMachineTopPlatform();
      if (m) {
        return {
          minX: m.left - stageW * 0.25,
          maxX: m.right - stageW * 0.75
        };
      }
    }
    if (isHome) {
      // Gentle pacing near the vending machine without drifting away from home
      return {
        minX: Math.max(8, homeX - 58),
        maxX: Math.min(window.innerWidth - stageW - 8, homeX + 20)
      };
    }
    return {
      minX: 16,
      maxX: Math.max(16, window.innerWidth - stageW - 16)
    };
  };

  const startNpcWalk = (targetX, opts = {}) => {
    const bounds = getSurfaceBoundsX();
    const clampedX = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
    if (Math.abs(clampedX - posX) < 28) return false;
    moveTargetX = clampedX;
    moveDir = clampedX >= posX ? 1 : -1;
    moveSpeed = opts.run ? 215 : 68;
    setMode(opts.run ? 'run' : 'walk', { speech: opts.speech });
    return true;
  };

  const goHome = (withWave = true) => {
    isDragging = false;
    isFalling = false;
    isReturningHome = true;
    surface = 'home';
    velX = 0;
    velY = 0;
    stamina = Math.max(stamina, 75);
    isExhausted = false;
    dodgeCooldownUntil = performance.now() + 2800;
    stageEl.classList.remove('is-dragging', 'is-airborne');
    const L = getUi();
    if (withWave && L?.mascotReturnHome) {
      say(L.mascotReturnHome, 1800);
    }
  };

  // Grounded run away from the mouse (NO jumping arc!) — sometimes declines or gets tired!
  const triggerDodge = (force = false) => {
    const now = performance.now();
    if (!force && (isExhausted || stamina < 38)) {
      if (mode !== 'tired') {
        const L = getUi();
        setMode('tired', { duration: 3000, speech: L?.mascotTired || 'Whew… need a breather…' });
        dodgeCooldownUntil = now + 5200;
      }
      return false;
    }

    // Organic personality: don't ALWAYS flee! Sometimes stay chill & watch you.
    if (!force && Math.random() > 0.62) {
      dodgeCooldownUntil = now + 2600;
      return false;
    }

    const bounds = getSurfaceBoundsX();
    const cx = posX + stageW * 0.5;
    let awayX = cx >= pointerX ? 1 : -1;
    const dist = surface === 'machine' ? 115 + Math.random() * 55 : 185 + Math.random() * 120;
    let tx = posX + awayX * dist;

    // If cornered on one side, pick the roomier direction
    if (tx < bounds.minX || tx > bounds.maxX) {
      awayX = -awayX;
      tx = posX + awayX * dist;
    }
    tx = Math.max(bounds.minX, Math.min(bounds.maxX, tx));
    if (Math.abs(tx - posX) < 52) return false;

    stamina = Math.max(0, stamina - 46);
    if (stamina < 30) isExhausted = true;
    dodgeCooldownUntil = now + (isExhausted ? 6200 : 3400);
    hoverInsideSince = 0;

    const L = getUi();
    const speech = isExhausted
      ? (L?.mascotTired || 'Whew… need a breather…')
      : pickRandom(L?.mascotDodge, 'Nope!');

    const started = startNpcWalk(tx, { run: true, speech });
    if (started) window.dispatchEvent(new CustomEvent('tbox:mascot-dodge'));
    return started;
  };

  // Global pointer tracking for look-at + playful escape detection
  window.addEventListener('pointermove', (e) => {
    const now = performance.now();
    prevPointerX = pointerX;
    prevPointerY = pointerY;
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerSpeed = Math.hypot(pointerX - prevPointerX, pointerY - prevPointerY);

    const cx = posX + stageW * 0.5;
    const cy = posY + stageH * 0.35;
    lookX = Math.max(-1, Math.min(1, (pointerX - cx) / 420));
    lookY = Math.max(-1, Math.min(1, (pointerY - cy) / 360));

    // Subtle 3D cabinet perspective follow
    updateMachineTilt(pointerX, pointerY);

    // Handle active drag movement across entire viewport!
    if (pointerIsDown && e.pointerId === activePointerId) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (!isDragging && moved >= 6) {
        isDragging = true;
        isHome = false;
        isFalling = false;
        isReturningHome = false;
        surface = 'air';
        velSamples = [];
        stageEl.classList.add('is-dragging', 'is-airborne');
        updateOverlayClass();
        tgtScaleX = 0.94;
        tgtScaleY = 1.07;
        const L = getUi();
        setMode('drag', { speech: pickRandom(L?.mascotDrag, 'Whoa!!') });
        window.dispatchEvent(new CustomEvent('tbox:mascot-grab'));
      }
      if (isDragging) {
        const c = clampPos(e.clientX - dragOffsetX, e.clientY - dragOffsetY);
        posX = c.x;
        posY = c.y;
        applyStageTransform();
        velSamples.push({ t: now, x: e.clientX, y: e.clientY });
        if (velSamples.length > 6) velSamples.shift();
        while (velSamples.length > 2 && now - velSamples[0].t > 110) velSamples.shift();
      }
      return;
    }

    // Subtle shy-NPC run away when cursor gets close (only sometimes & when not tired!)
    if (
      escapeEnabled &&
      !prefersReduced &&
      e.pointerType === 'mouse' &&
      !(isHome && (overlayState.wall || overlayState.socials)) &&
      !isDragging && !isFalling && !isReturningHome &&
      (mode === 'idle' || mode === 'walk' || mode === 'curious') &&
      now >= dodgeCooldownUntil
    ) {
      const dist = Math.hypot(pointerX - cx, pointerY - (posY + stageH * 0.48));
      if (dist < 76) {
        if (!hoverInsideSince) hoverInsideSince = now;
        if (now - hoverInsideSince > 280) {
          triggerDodge(false);
        }
      } else {
        hoverInsideSince = 0;
      }
    }
  }, { passive: true });

  // Grab / Click handlers on tight body hitbox
  hitboxEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    resetActivity();
    pointerIsDown = true;
    activePointerId = e.pointerId;
    downX = e.clientX;
    downY = e.clientY;
    dragOffsetX = e.clientX - posX;
    dragOffsetY = e.clientY - posY;
    isFalling = false;
    isReturningHome = false;
    try { hitboxEl.setPointerCapture(e.pointerId); } catch {}
  });

  const handlePointerRelease = (e) => {
    if (!pointerIsDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    pointerIsDown = false;
    try { hitboxEl.releasePointerCapture(e.pointerId); } catch {}
    activePointerId = null;

    if (isDragging) {
      isDragging = false;
      stageEl.classList.remove('is-dragging');
      dodgeCooldownUntil = performance.now() + 2400;

      // Calculate release velocity for natural throw + gravity drop
      if (velSamples.length >= 2) {
        const first = velSamples[0];
        const last = velSamples[velSamples.length - 1];
        const dtS = Math.max((last.t - first.t) / 1000, 0.016);
        velX = Math.max(-1450, Math.min(1450, (last.x - first.x) / dtS));
        velY = Math.max(-1450, Math.min(900, (last.y - first.y) / dtS));
      } else {
        velX = 0;
        velY = 0;
      }

      const speed = Math.hypot(velX, velY);
      const distHome = Math.hypot(posX - homeX, posY - homeY);
      const mTop = getMachineTopPlatform();
      const footY = posY + stageH - getFootOffset();
      const centerX = posX + stageW * 0.5;

      // Magnet snap if dropped gently right next to home
      if (speed < 280 && distHome < 48) {
        goHome(true);
        window.dispatchEvent(new CustomEvent('tbox:mascot-drop'));
        return;
      }

      // If dropped directly above/touching the vending machine rooftop with gentle speed, perch right away!
      if (
        mTop &&
        speed < 240 &&
        centerX >= mTop.left &&
        centerX <= mTop.right &&
        footY >= mTop.surfaceY - 22 &&
        footY <= mTop.surfaceY + 42
      ) {
        posY = mTop.surfaceY - (stageH - getFootOffset());
        surface = 'machine';
        isFalling = false;
        stageEl.classList.remove('is-airborne');
        scaleX = 1.18;
        scaleY = 0.84;
        tgtScaleX = 1;
        tgtScaleY = 1;
        applyStageTransform();
        const L = getUi();
        setMode('celebrate', { duration: 1100, speech: pickRandom(L?.mascotTop, 'King of the machine!') });
        window.dispatchEvent(new CustomEvent('tbox:mascot-drop'));
        return;
      }

      // Otherwise GRAVITY takes over! He falls down to either the top of the vending machine OR the floor!
      startFalling(velX, Math.min(velY, 220));
      setMode('fall');
      return;
    }

    // Short click (not dragged) -> cycle expressive actions!
    resetActivity();
    const L = getUi();
    const lines = L?.mascotClicks || ['Hey!'];
    const msg = lines[clickIdx % lines.length];
    clickIdx++;
    const cycle = ['wave', 'fist', 'poke', 'celebrate'];
    const nextAction = cycle[clickIdx % cycle.length];
    // Only poke the machine when actually standing home next to it!
    const safeAction = (nextAction === 'poke' && !isHome) ? 'fist' : nextAction;
    setMode(safeAction, { speech: msg });
    window.dispatchEvent(new CustomEvent('tbox:mascot-clicked'));
  };

  hitboxEl.addEventListener('pointerup', handlePointerRelease);
  hitboxEl.addEventListener('pointercancel', handlePointerRelease);

  // Double-click returns him smoothly beside the vending machine
  hitboxEl.addEventListener('dblclick', () => {
    if (!isHome) goHome(true);
  });

  // Keyboard support on hitbox
  hitboxEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      resetActivity();
      const L = getUi();
      setMode(isHome ? 'wave' : 'fist', { speech: pickRandom(L?.mascotClicks, 'Hey!') });
      window.dispatchEvent(new CustomEvent('tbox:mascot-clicked'));
    }
  });

  // Mini control chips (Return Home + Escape Toggle)
  if (btnHomeEl) {
    btnHomeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      goHome(true);
    });
  }
  if (btnDodgeEl) {
    btnDodgeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      escapeEnabled = !escapeEnabled;
      writeDodgePref(escapeEnabled);
      syncDodgeBtn();
      const L = getUi();
      say(escapeEnabled ? (L?.mascotDodgeOn || 'Playful dodge: ON') : (L?.mascotDodgeOff || 'Playful dodge: OFF'), 1900);
    });
  }

  // External triggers from app.js
  window.addEventListener('tbox:activity', resetActivity);
  window.addEventListener('tbox:theme', (e) => applyThemeLights(e.detail));
  window.addEventListener('tbox:lang', syncDodgeBtn);
  window.addEventListener('tbox:overlay', (e) => {
    overlayState = { ...overlayState, ...(e.detail || {}) };
    updateOverlayClass();
    // If Showcase Wall opens while perched on top of the vending machine, drop him to the floor!
    if (overlayState.wall && surface === 'machine') {
      startFalling(0, 0);
      setMode('fall', { speech: getUi()?.mascotDrag?.[0] || 'Whoa!!' });
    }
  });
  window.addEventListener('tbox:mascot', (e) => {
    const d = e.detail || {};
    resetActivity();
    if (d.action === 'home') {
      goHome(true);
    } else if (d.action === 'sleep') {
      setMode('sleep', { speech: getUi()?.mascotSleep || 'Zzz…' });
    } else if (d.action) {
      setMode(d.action, { speech: d.speech });
    }
  });

  // Greeting wave shortly after page loads!
  if (!prefersReduced) {
    setTimeout(() => {
      if (mode === 'idle') setMode('wave', { duration: 2200 });
    }, 900);
  }

  const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
  let prevTime = performance.now();
  let running = true;

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) {
      prevTime = performance.now();
      requestAnimationFrame(tick);
    }
  });

  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);

    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;
    const tSec = now * 0.001;
    const elapsed = now - modeStart;

    // Physics: returning home glide
    if (isReturningHome) {
      posX = damp(posX, homeX, 11, dt);
      posY = damp(posY, homeY, 11, dt);
      if (Math.hypot(posX - homeX, posY - homeY) < 1.5) {
        posX = homeX;
        posY = homeY;
        isReturningHome = false;
        isHome = true;
        scaleX = 1.12;
        scaleY = 0.90;
        tgtScaleX = 1;
        tgtScaleY = 1;
        updateOverlayClass();
        setMode('wave', { duration: 1500 });
      }
      applyStageTransform();
    }

    // Grounded NPC Walk / Run movement (NO jump arc — feet stay firmly planted!)
    if ((mode === 'walk' || mode === 'run') && !isDragging && !isFalling && !isReturningHome) {
      const dx = moveTargetX - posX;
      const step = moveSpeed * dt;
      // Drain a tiny bit of stamina while strolling (running already paid burst cost)
      if (mode === 'walk') {
        stamina = Math.max(0, stamina - 3.5 * dt);
      }
      if (Math.abs(dx) <= step + 2) {
        posX = moveTargetX;
        applyStageTransform();
        if (mode === 'run' && isExhausted) {
          const L = getUi();
          setMode('tired', { duration: 2900, speech: L?.mascotTired || 'Whew… need a breather…' });
        } else {
          setMode('idle');
        }
        nextNpcDecisionAt = now + 2600 + Math.random() * 3200;
      } else {
        posX += Math.sign(dx) * step;
        moveDir = dx >= 0 ? 1 : -1;
        applyStageTransform();
      }
    }

    // Stamina recovery while resting/standing/sleeping
    if (mode === 'idle' || mode === 'tired' || mode === 'sleep' || mode === 'curious' || mode === 'wave') {
      const rate = mode === 'sleep' ? 28 : mode === 'tired' ? 24 : 16;
      stamina = Math.min(100, stamina + rate * dt);
      if (isExhausted && stamina >= 65) {
        isExhausted = false;
      }
    }

    // Physics: GRAVITY + platform collisions (lands on top of Vending Machine OR Floor!)
    if (isFalling && !isDragging) {
      const footOff = getFootOffset();
      const prevFootY = posY + stageH - footOff;

      velY += GRAVITY * dt;
      posX += velX * dt;
      posY += velY * dt;
      velX *= Math.exp(-1.55 * dt);

      // Gentle left/right wall bounces so he always stays inside the viewport
      const minX = -14;
      const maxX = Math.max(minX, window.innerWidth - stageW + 14);
      if (posX < minX) {
        posX = minX;
        velX = Math.abs(velX) * 0.62;
        window.dispatchEvent(new CustomEvent('tbox:mascot-bounce'));
      } else if (posX > maxX) {
        posX = maxX;
        velX = -Math.abs(velX) * 0.62;
        window.dispatchEvent(new CustomEvent('tbox:mascot-bounce'));
      }

      // Soft top ceiling clamp
      if (posY < -12) {
        posY = -12;
        velY = Math.abs(velY) * 0.35;
      }

      const footY = posY + stageH - footOff;
      const centerX = posX + stageW * 0.5;

      // 1) Check landing ON TOP of the 3D Vending Machine rooftop!
      const mTop = getMachineTopPlatform();
      if (
        mTop &&
        velY >= 0 &&
        centerX >= mTop.left &&
        centerX <= mTop.right &&
        prevFootY <= mTop.surfaceY + 18 &&
        footY >= mTop.surfaceY
      ) {
        posY = mTop.surfaceY - (stageH - footOff);
        isFalling = false;
        surface = 'machine';
        velX = 0;
        velY = 0;
        stageEl.classList.remove('is-airborne');
        scaleX = 1.2;
        scaleY = 0.82;
        tgtScaleX = 1;
        tgtScaleY = 1;
        const L = getUi();
        setMode('celebrate', { duration: 1150, speech: pickRandom(L?.mascotTop, 'King of the machine!') });
        window.dispatchEvent(new CustomEvent('tbox:mascot-drop'));
      } else {
        // 2) Check landing on the viewport FLOOR!
        const floorY = getFloorSurfaceY();
        if (footY >= floorY) {
          posY = floorY - (stageH - footOff);
          if (velY > 680) {
            // Cute energetic single bounce on hard drop!
            velY = -velY * 0.34;
            velX *= 0.65;
            scaleX = 1.22;
            scaleY = 0.78;
            tgtScaleX = 1;
            tgtScaleY = 1;
            say(pickRandom(getUi()?.mascotBounce, 'BOING!'), 1200);
            window.dispatchEvent(new CustomEvent('tbox:mascot-bounce'));
          } else {
            isFalling = false;
            surface = 'floor';
            velX = 0;
            velY = 0;
            stageEl.classList.remove('is-airborne');
            scaleX = 1.18;
            scaleY = 0.84;
            tgtScaleX = 1;
            tgtScaleY = 1;
            setMode('idle', { speech: pickRandom(getUi()?.mascotDrop, 'Solid ground!') });
            window.dispatchEvent(new CustomEvent('tbox:mascot-drop'));
          }
        }
      }
      applyStageTransform();
    }

    // Smooth squash & stretch recovery
    scaleX = damp(scaleX, tgtScaleX, 14, dt);
    scaleY = damp(scaleY, tgtScaleY, 14, dt);
    tgtScaleX = damp(tgtScaleX, 1, 8, dt);
    tgtScaleY = damp(tgtScaleY, 1, 8, dt);
    if (!isDragging && !isFalling && !isReturningHome && mode !== 'walk' && mode !== 'run' &&
        (Math.abs(scaleX - 1) > 0.002 || Math.abs(scaleY - 1) > 0.002)) {
      applyStageTransform();
    }

    // Auto-return from one-shot animations to idle
    if (modeDuration > 0 && elapsed >= modeDuration && !isDragging) {
      mode = 'idle';
      modeDuration = 0;
      modeStart = now;
      nextNpcDecisionAt = now + 2800 + Math.random() * 3400;
    }

    // Living NPC Autonomous AI loop (strolls, pauses, waves, thinks, flexes, pokes, naps!)
    const idleFor = now - lastActivity;
    if (!prefersReduced && mode === 'idle' && !isDragging && !isFalling && !isReturningHome && now >= nextNpcDecisionAt) {
      const L = getUi();
      if (idleFor >= 35000) {
        setMode('sleep', { speech: L?.mascotSleep || 'Zzz…' });
      } else {
        const r = Math.random();
        if (r < 0.48) {
          // Take a relaxed grounded stroll on current surface!
          const bounds = getSurfaceBoundsX();
          const span = bounds.maxX - bounds.minX;
          if (span > 50) {
            const tx = bounds.minX + Math.random() * span;
            const talk = Math.random() < 0.25 ? pickRandom(L?.mascotStroll, '') : '';
            const ok = startNpcWalk(tx, { run: false, speech: talk });
            if (!ok) nextNpcDecisionAt = now + 2800;
          } else {
            nextNpcDecisionAt = now + 3200;
          }
        } else if (r < 0.72) {
          // Chill & look around quietly
          nextNpcDecisionAt = now + 3200 + Math.random() * 2800;
        } else if (r < 0.84 && isHome && idleFor >= 10000) {
          // Poke the vending machine when idle near home!
          const line = L?.mascotAfk ? L.mascotAfk[afkIdx % L.mascotAfk.length] : 'Psst!';
          afkIdx++;
          setMode('poke', { speech: line });
        } else {
          // Random cute idle animation!
          const acts = ['curious', 'wave', 'fist'];
          setMode(acts[Math.floor(Math.random() * acts.length)], { duration: 2200 });
        }
      }
    }

    smoothLookX = damp(smoothLookX, lookX, 5.5, dt);
    smoothLookY = damp(smoothLookY, lookY, 5.5, dt);

    // Default relaxed chill stance
    const breath = prefersReduced ? 0 : Math.sin(tSec * 2.1);
    const sway = prefersReduced ? 0 : Math.sin(tSec * 1.15);

    tgt.bodyY = Math.abs(breath) * 0.015;
    tgt.bodyYaw = (isHome ? BASE_YAW : 0.06) + sway * 0.04;
    tgt.bodyX = 0;
    tgt.bodyRoll = 0;
    tgt.bodyPitch = 0;
    tgt.hipsX = 0;
    tgt.hipsY = sway * 0.03;
    tgt.hipsZ = sway * 0.025;
    tgt.chestX = breath * 0.035;
    tgt.chestY = -sway * 0.03;
    tgt.chestZ = -sway * 0.02;
    tgt.headX = smoothLookY * 0.14 - breath * 0.025;
    tgt.headY = smoothLookX * 0.28 + Math.sin(tSec * 0.7) * 0.05;
    tgt.headZ = -sway * 0.035;

    tgt.armLX = 0.04 + breath * 0.02;
    tgt.armLY = 0.08 + breath * 0.03;
    tgt.armLZ = -1.24 + breath * 0.04;
    tgt.foreLX = 0;
    tgt.foreLY = -0.34;
    tgt.foreLZ = 0.1;
    tgt.handLX = 0; tgt.handLY = 0; tgt.handLZ = 0;

    tgt.armRX = 0.04 - breath * 0.02;
    tgt.armRY = -0.08 - breath * 0.03;
    tgt.armRZ = 1.24 - breath * 0.04;
    tgt.foreRX = 0;
    tgt.foreRY = 0.34;
    tgt.foreRZ = -0.1;
    tgt.handRX = 0; tgt.handRY = 0; tgt.handRZ = 0;

    tgt.thighLX = -0.03; tgt.thighLZ = -0.03; tgt.calfLX = 0.05;
    tgt.thighRX = -0.03; tgt.thighRZ = 0.03; tgt.calfRX = 0.05;

    // Gentle living hand curl breathing
    const fBreath = breath * 0.06;
    setHandTgt('L', { ...HAND_RELAXED, index: HAND_RELAXED.index + fBreath, middle: HAND_RELAXED.middle + fBreath });
    setHandTgt('R', { ...HAND_RELAXED, index: HAND_RELAXED.index + fBreath, middle: HAND_RELAXED.middle + fBreath });

    // State-specific keyframe & finger poses
    if (mode === 'wave') {
      const p = elapsed / 1000;
      const w = Math.sin(p * 11.5);
      tgt.bodyYaw = 0.04;
      tgt.chestZ = -0.06;
      tgt.headZ = 0.08;
      tgt.headY = 0.04;
      tgt.headX = -0.05;
      // Right hand raised high with WIDE OPEN splayed palm facing the viewer!
      tgt.armRZ = -0.78 + w * 0.1;
      tgt.armRY = 0.35;
      tgt.armRX = 0.22;
      tgt.foreRZ = -0.68 + w * 0.38;
      tgt.foreRY = 0.42;
      tgt.handRY = -0.35;
      tgt.handRZ = w * 0.2;
      setHandTgt('R', {
        index: -0.14 + Math.sin(p * 14) * 0.08,
        middle: -0.16 + Math.sin(p * 14 + 0.4) * 0.08,
        ring: -0.13 + Math.sin(p * 14 + 0.8) * 0.08,
        pinky: -0.10 + Math.sin(p * 14 + 1.2) * 0.09,
        thumb: -0.22,
        splay: 0.28 + Math.abs(w) * 0.06
      });
      // Left hand relaxed closed-ish curl
      tgt.armLZ = -1.12;
      tgt.foreLY = -0.45;
      setHandTgt('L', HAND_FIST);
    } else if (mode === 'fist') {
      // Hero power-fist pump right in front of the viewer!
      const p = elapsed / 1000;
      const pump = Math.sin(p * 10.5) * 0.14;
      tgt.bodyYaw = -0.10;
      tgt.chestX = -0.06;
      tgt.headX = -0.08;
      tgt.headY = 0.08;
      // Bring right arm slightly out to the side so the clenched fist pops clearly!
      tgt.armRX = 0.18;
      tgt.armRY = 0.48;
      tgt.armRZ = 0.42 + pump * 0.8;
      tgt.foreRX = -0.18;
      tgt.foreRY = 1.15;
      tgt.foreRZ = -0.95 + pump * 0.7;
      tgt.handRY = 0.18;
      setHandTgt('R', HAND_FIST);
      // Left arm tight power stance fist!
      tgt.armLZ = -0.92;
      tgt.armLY = -0.32;
      tgt.foreLY = -0.95;
      setHandTgt('L', HAND_FIST);
    } else if (mode === 'poke') {
      const p = elapsed / modeDuration;
      const reach = Math.sin(Math.min(1, p * 1.15) * Math.PI);
      const tap = p > 0.32 && p < 0.78 ? Math.sin(p * Math.PI * 10) * 0.09 : 0;

      tgt.bodyYaw = 0.78 * reach + BASE_YAW * (1 - reach);
      tgt.bodyX = 0.22 * reach;
      tgt.chestX = 0.14 * reach;
      tgt.chestY = 0.24 * reach;
      tgt.headY = 0.28 * reach;
      tgt.headX = -0.06 * reach;

      tgt.armLZ = -0.18 * reach - 1.24 * (1 - reach);
      tgt.armLY = -0.22 * reach + tap;
      tgt.armLX = -0.1 * reach;
      tgt.foreLY = -0.15 - tap * 1.5;
      tgt.foreLZ = 0.22 * reach;
      // Pointing index finger on left hand! Tight fist on right hand!
      setHandTgt('L', HAND_POINT);
      setHandTgt('R', HAND_FIST);

      tgt.armRZ = 1.12;
      tgt.armRY = -0.28 * reach;

      if (!pokeTriggeredAt && p >= 0.44) {
        pokeTriggeredAt = now;
        window.dispatchEvent(new CustomEvent('tbox:machine-poked'));
      }
    } else if (mode === 'celebrate') {
      const p = elapsed / 1000;
      const bounce = Math.abs(Math.sin(p * 7.8));
      tgt.bodyY = bounce * 0.24;
      tgt.bodyYaw = Math.sin(p * 5.2) * 0.14;
      tgt.headX = -0.12;
      tgt.chestX = -0.08;
      tgt.armLZ = 0.45 + Math.sin(p * 12) * 0.14;
      tgt.armRZ = -0.45 - Math.sin(p * 12) * 0.14;
      tgt.foreLZ = 0.2;
      tgt.foreRZ = -0.2;
      tgt.foreLY = -0.18;
      tgt.foreRY = 0.18;
      tgt.thighLX = -bounce * 0.26;
      tgt.calfLX = bounce * 0.48;
      tgt.thighRX = -bounce * 0.26;
      tgt.calfRX = bounce * 0.48;
      // Alternate clenched victory fists & open cheer!
      const cheer = Math.sin(p * 10) > 0 ? HAND_FIST : HAND_OPEN;
      setHandTgt('L', cheer);
      setHandTgt('R', cheer);
    } else if (mode === 'curious') {
      tgt.bodyYaw = 0.56;
      tgt.chestX = 0.12;
      tgt.headY = 0.34;
      tgt.headZ = 0.16;
      tgt.headX = -0.08 + Math.sin(tSec * 2.4) * 0.04;
      tgt.armLZ = -0.82;
      tgt.armLY = -0.58;
      tgt.foreLY = -1.2;
      tgt.foreLZ = 0.45;
      tgt.armRZ = 1.18;
      setHandTgt('L', HAND_POINT);
      setHandTgt('R', HAND_RELAXED);
    } else if (mode === 'drag') {
      // Dangling puppet physics reacting to pointer speed!
      const p = elapsed / 1000;
      const moveDX = pointerX - prevPointerX;
      const wiggle = Math.sin(p * 18);
      tgt.bodyY = 0.08;
      tgt.bodyRoll = Math.max(-0.42, Math.min(0.42, -moveDX * 0.018)) + wiggle * 0.06;
      tgt.bodyPitch = 0.08;
      tgt.bodyYaw = Math.sin(p * 4.5) * 0.22;
      tgt.headX = -0.12;
      tgt.headZ = -tgt.bodyRoll * 0.6;
      // Arms thrown up & flailing!
      tgt.armLZ = 0.18 + Math.sin(p * 16) * 0.22;
      tgt.armRZ = -0.18 - Math.sin(p * 16 + 1.1) * 0.22;
      tgt.foreLZ = 0.25 + wiggle * 0.22;
      tgt.foreRZ = -0.25 + wiggle * 0.22;
      // Kicking legs playfully in mid-air!
      tgt.thighLX = -0.25 + Math.sin(p * 15) * 0.32;
      tgt.calfLX = 0.36 + Math.abs(Math.sin(p * 15)) * 0.32;
      tgt.thighRX = -0.25 + Math.sin(p * 15 + Math.PI) * 0.32;
      tgt.calfRX = 0.36 + Math.abs(Math.sin(p * 15 + Math.PI)) * 0.32;
      // Hands frantically clutching & opening!
      const grab = Math.sin(p * 20) > 0 ? HAND_FIST : HAND_OPEN;
      setHandTgt('L', grab);
      setHandTgt('R', Math.sin(p * 20 + 1.6) > 0 ? HAND_FIST : HAND_OPEN);
    } else if (mode === 'walk') {
      // Relaxed NPC stroll cycle — grounded, smooth arm & leg swing!
      const p = elapsed / 1000;
      const step = Math.sin(p * 6.8);
      tgt.bodyYaw = moveDir > 0 ? 1.05 : -1.05;
      tgt.bodyPitch = 0.04;
      tgt.bodyY = Math.abs(step) * 0.032;
      tgt.hipsY = -step * 0.08;
      tgt.chestY = step * 0.10;
      tgt.headY = -moveDir * 0.14 + Math.sin(p * 1.8) * 0.08;
      tgt.armLZ = -1.16;
      tgt.armLY = step * 0.36;
      tgt.foreLY = -0.35;
      tgt.armRZ = 1.16;
      tgt.armRY = -step * 0.36;
      tgt.foreRY = 0.35;
      tgt.thighLX = step * 0.34;
      tgt.calfLX = Math.max(0.04, -step * 0.36);
      tgt.thighRX = -step * 0.34;
      tgt.calfRX = Math.max(0.04, step * 0.36);
      setHandTgt('L', HAND_RELAXED);
      setHandTgt('R', HAND_RELAXED);
    } else if (mode === 'run') {
      // Grounded sprint away from the mouse with clenched pumping fists (NO jumping!)
      const p = elapsed / 1000;
      const run = Math.sin(p * 16.5);
      tgt.bodyYaw = moveDir > 0 ? 1.18 : -1.18;
      tgt.bodyPitch = 0.20;
      tgt.bodyY = Math.abs(run) * 0.06;
      tgt.chestX = 0.10;
      tgt.headY = -moveDir * 0.28; // glances back slightly
      tgt.armLZ = -0.78;
      tgt.armLY = run * 0.78;
      tgt.foreLY = -0.95;
      tgt.armRZ = 0.78;
      tgt.armRY = -run * 0.78;
      tgt.foreRY = 0.95;
      tgt.thighLX = run * 0.58;
      tgt.calfLX = Math.max(0.04, -run * 0.65);
      tgt.thighRX = -run * 0.58;
      tgt.calfRX = Math.max(0.04, run * 0.65);
      setHandTgt('L', HAND_FIST);
      setHandTgt('R', HAND_FIST);
    } else if (mode === 'tired') {
      // Catching his breath after running — slouched forward panting!
      const pant = Math.sin(tSec * 5.2);
      tgt.bodyY = -0.05 + pant * 0.02;
      tgt.bodyYaw = 0.10;
      tgt.chestX = 0.26 + pant * 0.06;
      tgt.headX = 0.22 - pant * 0.04;
      tgt.armLZ = -1.04;
      tgt.armLY = -0.18;
      tgt.foreLY = -0.58;
      tgt.armRZ = 1.04;
      tgt.armRY = 0.18;
      tgt.foreRY = 0.58;
      tgt.thighLX = -0.12; tgt.calfLX = 0.24;
      tgt.thighRX = -0.12; tgt.calfRX = 0.24;
      setHandTgt('L', HAND_OPEN);
      setHandTgt('R', HAND_OPEN);
    } else if (mode === 'fall') {
      // Skydiving panic pose while falling with gravity!
      const p = elapsed / 1000;
      const flail = Math.sin(p * 20);
      tgt.bodyY = 0.04;
      tgt.bodyYaw = Math.sin(p * 5) * 0.14;
      tgt.bodyRoll = flail * 0.08;
      tgt.bodyPitch = -0.10;
      tgt.armLZ = 0.28 + flail * 0.24;
      tgt.armRZ = -0.28 - flail * 0.24;
      tgt.foreLZ = 0.18;
      tgt.foreRZ = -0.18;
      tgt.thighLX = -0.22 + flail * 0.2;
      tgt.calfLX = 0.42;
      tgt.thighRX = -0.22 - flail * 0.2;
      tgt.calfRX = 0.42;
      setHandTgt('L', HAND_OPEN);
      setHandTgt('R', HAND_OPEN);
    } else if (mode === 'dizzy') {
      const p = elapsed / 1000;
      const spin = Math.sin(p * 14);
      tgt.bodyYaw = spin * 0.38;
      tgt.bodyRoll = Math.cos(p * 12) * 0.16;
      tgt.headZ = spin * 0.26;
      tgt.headX = -0.06;
      tgt.armLZ = -0.45 + spin * 0.25;
      tgt.armRZ = 0.45 + spin * 0.25;
      tgt.foreLY = -0.5;
      tgt.foreRY = 0.5;
      setHandTgt('L', HAND_OPEN);
      setHandTgt('R', HAND_OPEN);
    } else if (mode === 'sleep') {
      const snore = Math.sin(tSec * 1.45);
      tgt.bodyY = -0.06 + snore * 0.01;
      tgt.bodyYaw = 0.18;
      tgt.chestX = 0.22 + snore * 0.045;
      tgt.headX = 0.36 + snore * 0.06;
      tgt.headZ = 0.14;
      tgt.armLZ = -1.32;
      tgt.armRZ = 1.32;
      tgt.foreLY = -0.18;
      tgt.foreRY = 0.18;
      tgt.thighLX = -0.1; tgt.calfLX = 0.2;
      tgt.thighRX = -0.1; tgt.calfRX = 0.2;
      setHandTgt('L', HAND_FIST);
      setHandTgt('R', HAND_FIST);
    }

    // Optional debug finger override
    if (manualFingerOverride) {
      if (manualFingerOverride.L) setHandTgt('L', manualFingerOverride.L);
      if (manualFingerOverride.R) setHandTgt('R', manualFingerOverride.R);
    }

    // Damp all channels smoothly
    const spd = mode === 'drag' || mode === 'run' ? 16 : mode === 'celebrate' ? 14 : mode === 'fist' ? 12 : mode === 'walk' ? 10 : 8.5;
    for (const k in cur) {
      cur[k] = damp(cur[k], tgt[k], spd, dt);
    }

    // Apply transforms to pivot & bones
    pivot.position.set(cur.bodyX, cur.bodyY, 0);
    pivot.rotation.set(cur.bodyPitch, cur.bodyYaw, cur.bodyRoll);

    poseBone('Hips', cur.hipsX, cur.hipsY, cur.hipsZ);
    poseBone('Chest', cur.chestX, cur.chestY, cur.chestZ);
    poseBone('Head', cur.headX, cur.headY, cur.headZ);

    poseBone('ArmL', cur.armLX, cur.armLY, cur.armLZ);
    poseBone('ForeArmL', cur.foreLX, cur.foreLY, cur.foreLZ);
    poseBone('HandL', cur.handLX, cur.handLY, cur.handLZ);

    poseBone('ArmR', cur.armRX, cur.armRY, cur.armRZ);
    poseBone('ForeArmR', cur.foreRX, cur.foreRY, cur.foreRZ);
    poseBone('HandR', cur.handRX, cur.handRY, cur.handRZ);

    poseBone('ThighsL', cur.thighLX, 0, cur.thighLZ);
    poseBone('CalfL', cur.calfLX, 0, 0);
    poseBone('ThighsR', cur.thighRX, 0, cur.thighRZ);
    poseBone('CalfR', cur.calfRX, 0, 0);

    // Apply articulated fingers on both hands!
    applyHandFingers('L', {
      index: cur.fL_index, middle: cur.fL_middle, ring: cur.fL_ring,
      pinky: cur.fL_pinky, thumb: cur.fL_thumb, splay: cur.fL_splay
    });
    applyHandFingers('R', {
      index: cur.fR_index, middle: cur.fR_middle, ring: cur.fR_ring,
      pinky: cur.fR_pinky, thumb: cur.fR_thumb, splay: cur.fR_splay
    });

    renderer.render(scene, camera);
  }

  requestAnimationFrame(tick);

  // Rich debug hook for visual inspection & tests
  window.__TBOX_MASCOT = {
    setMode,
    getMode: () => mode,
    goHome,
    triggerDodge: () => triggerDodge(true),
    walkTo: (x) => startNpcWalk(x, { run: false }),
    getStamina: () => ({ stamina, isExhausted }),
    dropFrom: (x, y, vx = 0, vy = 0) => {
      posX = x; posY = y; isHome = false;
      updateOverlayClass();
      applyStageTransform();
      startFalling(vx, vy);
      setMode('fall');
    },
    getPos: () => ({ x: posX, y: posY, homeX, homeY, isHome, surface }),
    setPos: (x, y) => { isHome = false; isFalling = false; surface = 'floor'; const c = clampPos(x, y); posX = c.x; posY = c.y; updateOverlayClass(); applyStageTransform(); },
    setFingers: (ov) => { manualFingerOverride = ov; },
    setEscapeEnabled: (v) => { escapeEnabled = !!v; writeDodgePref(escapeEnabled); syncDodgeBtn(); },
    getMachineTop: getMachineTopPlatform,
    getBoneNames: () => Object.keys(bones)
  };
}

function bindFallbackInteractions() {
  let i = 0;
  hitboxEl.addEventListener('click', () => {
    const L = getUi();
    const lines = L?.mascotClicks || ['Hey!'];
    say(lines[i++ % lines.length], 2400);
    window.dispatchEvent(new CustomEvent('tbox:mascot-clicked'));
  });
}

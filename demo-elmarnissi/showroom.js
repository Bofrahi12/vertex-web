/* MM MOTORSPORT — 3D SHOWROOM ENGINE
 * Three.js r160 (local), Ferrari GLB (three.js examples, MIT).
 * The 3D car is a SHOWROOM EXPERIENCE — it is not presented as Mohamed's
 * real car. Real photos of his collection replace the atmosphere shots.
 * Fallback: if WebGL/GLB fails, the photo stage underneath shows instead.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const isMobile = () => window.innerWidth < 768;
const clamp01 = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
/* v7: reduced motion — idle sway, dolly, breathing, particles + pulses off */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Procedural studio environment (no HDR file needed) */
function makeEnvironment(renderer, mode) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  if (mode === 'day') {
    grad.addColorStop(0, '#cfd6de');
    grad.addColorStop(0.42, '#e8ebee');
    grad.addColorStop(0.5, '#f4f6f8');
    grad.addColorStop(0.56, '#dfe3e8');
    grad.addColorStop(1, '#b9bec6');
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(120, 210, 300, 26);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillRect(620, 214, 240, 18);
    g.fillStyle = 'rgba(225,6,0,0.55)';
    g.fillRect(430, 226, 130, 10);
  } else {
    grad.addColorStop(0, '#05060a');
    grad.addColorStop(0.42, '#0b0d13');
    grad.addColorStop(0.5, '#232833');
    grad.addColorStop(0.56, '#0a0a0e');
    grad.addColorStop(1, '#020203');
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    // warm key strip (softbox) + red accent strip on the horizon
    g.fillStyle = 'rgba(255,240,214,0.95)';
    g.fillRect(120, 210, 300, 26);
    g.fillStyle = 'rgba(255,240,214,0.55)';
    g.fillRect(620, 214, 240, 18);
    g.fillStyle = 'rgba(225,6,0,0.9)';
    g.fillRect(430, 226, 130, 10);
    g.fillStyle = 'rgba(120,160,255,0.5)';
    g.fillRect(880, 216, 90, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose(); pmrem.dispose();
  return env;
}

/* Radial light-pool texture for the floor */
function poolTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(256, 256, 10, 256, 256, 256);
  r.addColorStop(0, 'rgba(255,244,220,0.55)');
  r.addColorStop(0.35, 'rgba(255,244,220,0.16)');
  r.addColorStop(0.7, 'rgba(225,6,0,0.05)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function initShowroom(canvas, opts = {}) {
  const mode = opts.mode || 'hero'; // 'hero' (scroll-driven) | 'compact' (auto-rotate)
  const wrap = canvas.parentElement;
  if (!window.WebGLRenderingContext) throw new Error('no-webgl');

  /* v6-blackfix: WebGL context creation can throw on machines where the GPU
     is blocklisted — fail loudly here so the caller's catch shows the photo. */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    throw new Error('webgl-unavailable');
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  let envNight = null, envDay = null;
  try { envNight = makeEnvironment(renderer, 'night'); } catch (e) { /* env optional */ }
  try { envDay = makeEnvironment(renderer, 'day'); } catch (e) { /* env optional */ }
  scene.environment = envNight;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  /* ---------- lights ---------- */
  const ambient = new THREE.AmbientLight(0xffffff, 0.25);
  scene.add(ambient);
  const key = new THREE.SpotLight(0xfff1d6, 260, 40, Math.PI / 5, 0.45, 1.6);
  key.position.set(6, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.PointLight(0xe10600, 60, 25, 1.8);
  rim.position.set(-6, 2.2, -5);
  scene.add(rim);
  const fill = new THREE.PointLight(0x7aa0ff, 22, 22, 1.8);
  fill.position.set(-5, 3, 6);
  scene.add(fill);
  const under = new THREE.PointLight(0xff2a1f, 9, 6, 2);
  under.position.set(0, 0.35, 0);
  scene.add(under);
  /* exhaust glow (REV) — rear of the car, +X side after the +90° yaw */
  const exhaust = new THREE.PointLight(0xff5a1f, 0, 7, 2);
  exhaust.position.set(2.15, 0.4, 0);
  scene.add(exhaust);

  /* ---------- floor : glossy dark disc + light pool + red ring ---------- */
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0d, metalness: 0.85, roughness: 0.38, envMapIntensity: 0.7 });
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(16, 72),
    floorMat
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 13),
    new THREE.MeshBasicMaterial({ map: poolTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.01;
  scene.add(pool);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.55, 4.62, 96),
    new THREE.MeshBasicMaterial({ color: 0xe10600, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);
  const ring2 = new THREE.Mesh(
    new THREE.RingGeometry(5.3, 5.32, 96),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 0.02;
  scene.add(ring2);

  /* ---------- light beams ---------- */
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beams = [];
  [[4.5, 7, 3.5], [-4.5, 7, -2.5]].forEach(p => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.4, 8, 32, 1, true), beamMat);
    beam.position.set(p[0], 4, p[2]);
    beam.rotation.z = p[0] > 0 ? 0.35 : -0.35;
    scene.add(beam); beams.push(beam);
  });

  /* ---------- dust / smoke particles ---------- */
  const P_COUNT = isMobile() ? 140 : 520;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(P_COUNT * 3);
  const spd = new Float32Array(P_COUNT);
  for (let i = 0; i < P_COUNT; i++) {
    const r = 2 + Math.random() * 9, a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.random() * 5.5;
    pos[i * 3 + 2] = Math.sin(a) * r;
    spd[i] = 0.05 + Math.random() * 0.22;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xffb59a, size: 0.045, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
  }));
  scene.add(particles);

  /* ---------- the car ---------- */
  const carGroup = new THREE.Group();
  scene.add(carGroup);
  /* v7.7: REAL load % — LoadingManager + byte progress on the GLB (never a
     fake timer). Drives the [data-gl-loading] overlay inside the stage. */
  const glLoading = wrap.querySelector('[data-gl-loading]');
  const glPct = glLoading ? glLoading.querySelector('b') : null;
  function glProgress(p, label) {
    if (!glLoading) return;
    p = Math.max(0, Math.min(100, Math.round(p)));
    if (glPct) glPct.textContent = p + '%';
    glLoading.style.setProperty('--lp', p + '%');
    if (label) { const s = glLoading.querySelector('span'); if (s) s.textContent = label; }
  }
  function glDone() { if (glLoading) glLoading.style.display = 'none'; }
  const manager = new THREE.LoadingManager();
  const loader = new GLTFLoader(manager);
  const draco = new DRACOLoader(manager);
  draco.setDecoderPath('gl/draco/');
  /* v7.9.2: force the pure-JS Draco decoder. Render's default CSP
     (script-src 'self' 'unsafe-inline' https:) has no
     'wasm-unsafe-eval', so Chrome BLOCKS WebAssembly.compile() and
     the WASM decoder hangs loader.load() at 100% forever on live
     (local has no CSP, which hid this). draco_decoder.js is already
     in gl/draco/ and allowed by the CSP. */
  draco.setDecoderConfig({ type: 'js' });
  loader.setDRACOLoader(draco);
  /* v7.9.2: hard fallback, scheduled at INIT — v7.9.1 scheduled it
     after the load resolved, so a stalled load (e.g. the WASM/CSP
     hang) never armed it. 10s after stage init, if the first frame
     has not painted for ANY reason, hide the overlay and show the
     real fallback photo. A later first frame still wins via gl-live. */
  setTimeout(function () {
    if (wrap.classList.contains('gl-live')) return;
    wrap.classList.add('gl-photo'); glDone();
  }, 10000);
  let gltf;
  try {
    gltf = await new Promise(function (resolve, reject) {
      loader.load(opts.glb || 'gl/ferrari.glb', resolve, function (xhr) {
        if (xhr && xhr.total > 0) glProgress(xhr.loaded / xhr.total * 100);
      }, reject);
    });
    glProgress(100, 'Modèle prêt');
  } catch (e) {
    glDone();
    throw e;
  }
  const car = gltf.scene;
  // normalize: center + scale to ~4.6 units long
  const box = new THREE.Box3().setFromObject(car);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 4.15 / Math.max(size.x, size.z);
  car.scale.setScalar(scale);
  car.position.sub(center.clone().multiplyScalar(scale));
  car.position.y -= box.min.y * scale;
  car.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  carGroup.add(car);
  // the three.js Ferrari faces -Z; turn it to face +X for a heroic 3/4 view
  const CAR_YAW = Math.PI / 2;
  carGroup.rotation.y = CAR_YAW;

  /* ---------- camera choreography ---------- */
  // keyframes: [azimuth deg, height, distance] — scroll 0..1 flies around the car
  const KEYS = mode === 'compact'
    ? [[-35, 1.7, 9.5], [-35, 1.7, 9.5]]
    : [[-55, 2.0, 10.5], [28, 1.35, 8.6], [96, 1.7, 9.2], [168, 2.6, 10.8], [232, 1.5, 8.2], [305, 1.9, 9.6]];
  const D2R = Math.PI / 180;
  let targetP = 0, curP = 0;
  let dragYaw = 0, dragVel = 0, dragging = false, lastX = 0, idleT = 0;
  let zoomF = 1; // v7.7 zoom (0.6..1.7) — ctrl+wheel, pinch, +/- buttons
  let visible = true, disposed = false;

  function camPose(p) {
    const seg = KEYS.length - 1;
    const f = clamp01(p) * seg;
    const i = Math.min(Math.floor(f), seg - 1);
    const t = f - i;
    const a = KEYS[i], b = KEYS[i + 1];
    const az = lerp(a[0], b[0], t) * D2R;
    const h = lerp(a[1], b[1], t);
    const d = lerp(a[2], b[2], t);
    return { az, h, d };
  }

  // drag to rotate (pointer + touch)
  const el = wrap;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; dragVel = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    dragYaw += dx * 0.0052; dragVel = dx * 0.0052; idleT = 0;
  });
  const endDrag = () => { dragging = false; };
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);

  /* v7.7: zoom — ctrl+wheel (trackpad pinch), two-finger pinch, +/- buttons.
     Plain wheel keeps scrolling the page (never hijacked). */
  function zoomStep(f) { zoomF = Math.max(0.6, Math.min(1.7, zoomF * f)); }
  wrap.querySelectorAll('[data-gl-zoom]').forEach(function (b) {
    b.addEventListener('click', function () { zoomStep(b.dataset.glZoom === 'in' ? 0.87 : 1.15); });
  });
  el.addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoomStep(e.deltaY > 0 ? 1.07 : 0.93);
  }, { passive: false });
  const pinchPts = new Map();
  let pinchD = 0, pinchZ = 1;
  el.addEventListener('pointerdown', function (e) {
    pinchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinchPts.size === 2) {
      const pts = Array.from(pinchPts.values());
      pinchD = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchZ = zoomF;
    }
  });
  el.addEventListener('pointermove', function (e) {
    if (!pinchPts.has(e.pointerId)) return;
    pinchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinchPts.size === 2 && pinchD > 0) {
      const pts = Array.from(pinchPts.values());
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      zoomF = Math.max(0.6, Math.min(1.7, pinchZ * (d / pinchD)));
    }
  });
  const endPinch = function (e) { pinchPts.delete(e.pointerId); };
  el.addEventListener('pointerup', endPinch);
  el.addEventListener('pointercancel', endPinch);

  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.02 });
  io.observe(canvas);

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let revLevel = 0, sceneMode = 'night', baseUnder = 8;
  /* Jour / Nuit — relight the whole 3D scene */
  function setMode(m) {
    sceneMode = m === 'day' ? 'day' : 'night';
    if (sceneMode === 'day') {
      scene.environment = envDay;
      renderer.toneMappingExposure = 1.25;
      ambient.intensity = 0.95;
      key.intensity = 340; key.color.set(0xffffff);
      rim.intensity = 18; rim.color.set(0xff6a3d);
      fill.intensity = 42; fill.color.set(0xcfe0ff);
      baseUnder = 3;
      floorMat.color.set(0x2e3036); floorMat.roughness = 0.5;
      particles.material.opacity = 0.22;
      pool.material.opacity = 0.35;
    } else {
      scene.environment = envNight;
      renderer.toneMappingExposure = 1.15;
      ambient.intensity = 0.25;
      key.intensity = 260; key.color.set(0xfff1d6);
      rim.intensity = 60; rim.color.set(0xe10600);
      fill.intensity = 22; fill.color.set(0x7aa0ff);
      baseUnder = 8;
      floorMat.color.set(0x0a0a0d); floorMat.roughness = 0.38;
      particles.material.opacity = 0.55;
      pool.material.opacity = 0.9;
    }
    window.__showroomMode = sceneMode;
  }
  /* REV — 0..1 throttle; vibrates the car + exhaust glow (visual only) */
  function setRev(v) { revLevel = clamp01(v); }
  window.__showroomSetMode = setMode;
  window.__showroomSetRev = setRev;
  function frame() {
    if (disposed) return;
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    // smooth scroll progress (v7.9: 0.16 — camera tracks the wheel ~2x faster;
    // the old 0.08 stacked a second lag on top of Lenis)
    curP += (targetP - curP) * 0.16;
    // idle motion: compact mode turntables slowly; hero sways gently
    // (±7°) so the heroic angle never drifts away — scroll + drag do the orbiting
    if (!dragging) {
      dragYaw += dragVel; dragVel *= 0.94;
      idleT += dt;
      if (!reducedMotion && idleT > 1.2 && mode === 'compact') dragYaw += dt * 0.16;
    }
    const sway = (reducedMotion || mode === 'compact') ? 0 : Math.sin(t * 0.08) * 0.10;
    const pose = camPose(curP);
    const az = pose.az + dragYaw + sway;
    // v6 portrait framing: hero — car slightly bigger, still clear of the
    // headline kick; compact — car centred big in its own stage (no text
    // inside the stage any more, so lookY ~0 puts it dead-centre).
    const portrait = camera.aspect < 0.85;
    /* v7: cinematic dolly — the camera breathes ±1.5% in/out, scroll still drives the pose */
    const dolly = reducedMotion ? 1 : 1 + Math.sin(t * 0.12) * 0.015;
    /* v7: desktop hero chapters — text is left-aligned, so the car moves to
       the right of the frame (and slightly smaller) instead of sitting
       behind the headline. Compact stage has no text: keep it centred. */
    const deskHero = (mode !== 'compact' && !portrait);
    const frameK = mode === 'compact' ? Math.min(1.35, Math.max(0.5, 0.9 / camera.aspect)) : 1; /* v7.9.5: frame the car by WIDTH — a wide stage widens the horizontal FOV and shrinks the car (first attempt measured 47%); compensate distance by aspect so it fills ~72% on any screen */
    const base = (portrait ? pose.d * (mode === 'compact' ? 1.02 : 1.45) : pose.d * (deskHero ? 1.12 : 1)) * dolly * frameK;
    /* v7.9.6: zoom must never crop the car — floor the effective zoom so the full side view stays inside 90% of the horizontal FOV at this aspect (two "+" taps cropped the car to half on phones). zoomMin is capped at 1 so the default framing never moves. */
    const hfov2 = Math.atan(Math.tan(19 * Math.PI / 180) * camera.aspect);
    const distMin = 2.3 / Math.tan(0.9 * hfov2);
    const zoomMin = Math.min(1, distMin / base);
    const dist = base * Math.max(zoomF, zoomMin);
    const lookY = portrait ? (mode === 'compact' ? -0.6 : -3.0) : 0.85;
    const camH = portrait ? pose.h + (mode === 'compact' ? 0 : 0.35) : pose.h;
    camera.position.set(
      Math.sin(az) * dist,
      camH + (reducedMotion ? 0 : Math.sin(t * 0.3) * 0.06),
      Math.cos(az) * dist
    );
    camera.lookAt(deskHero ? -3.6 : 0, lookY, 0);
    // particles drift (frozen when reduced motion is requested)
    if (!reducedMotion) {
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < P_COUNT; i++) {
        arr[i * 3 + 1] += spd[i] * dt;
        arr[i * 3] += Math.sin(t * 0.4 + i) * 0.0009;
        if (arr[i * 3 + 1] > 5.5) arr[i * 3 + 1] = 0;
      }
      pGeo.attributes.position.needsUpdate = true;
    }
    // beams breathe + ring pulse (static when reduced motion is requested)
    if (!reducedMotion) {
      beamMat.opacity = 0.035 + Math.sin(t * 0.7) * 0.012;
      ring.material.opacity = 0.65 + Math.sin(t * 1.4) * 0.2;
    }
    // REV: car vibrates + exhaust glows (visual only, no audio)
    if (revLevel > 0.02) {
      const j = revLevel;
      carGroup.position.x = (Math.random() - 0.5) * 0.035 * j;
      carGroup.position.y = Math.abs(Math.sin(t * 47)) * 0.02 * j;
      carGroup.rotation.z = (Math.random() - 0.5) * 0.012 * j;
      under.intensity = baseUnder + (reducedMotion ? 0 : Math.sin(t * 1.8) * 2) + 34 * j;
      exhaust.intensity = 55 * j * (0.75 + Math.random() * 0.5);
    } else {
      carGroup.position.x = 0; carGroup.position.y = 0; carGroup.rotation.z = 0;
      under.intensity = baseUnder + (reducedMotion ? 0 : Math.sin(t * 1.8) * 2);
      exhaust.intensity = 0;
    }
    try { renderer.render(scene, camera); } catch (err) {
      /* v7.9.1: a render error on this machine must not freeze the
         overlay at 100% — fall back to the real photo and stop. */
      if (!wrap.classList.contains('gl-live')) { wrap.classList.add('gl-photo'); glDone(); }
      disposed = true; return;
    }
    // first painted frame: hide the poster photo underneath + loading overlay
    if (!wrap.classList.contains('gl-live')) { wrap.classList.add('gl-live'); glDone(); }
  }
  frame();

  window.__showroomReady = true;
  window.__showroomMode = sceneMode;
  return {
    setProgress(p) { targetP = clamp01(p); },
    setMode,
    setRev,
    getRev() { return revLevel; },
    dispose() { disposed = true; io.disconnect(); window.removeEventListener('resize', resize); renderer.dispose(); }
  };
}

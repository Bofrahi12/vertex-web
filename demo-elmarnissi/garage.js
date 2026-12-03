/* MM MOTORSPORT — GARAGE 3D (CarConcept)
 * KhronosGroup glTF Sample Assets — CarConcept.glb, CC BY 4.0.
 * © 2024 Darmstadt Graphics Group GmbH, Eric Chadwick.
 * Lazy-loaded ONLY on user tap (11.7 MB must never block the hero).
 * The 3D car is a garage experience — it is NOT Mohamed's exact car.
 * Paint switcher recolors the loaded paint materials (the GLB's
 * KHR_materials_variants extension is not supported by three r160's
 * loader, so the Carmine/Pearl/Graphite variants are applied by
 * recoloring "Paint 1 Carmine" / "Paint 2 Carmine" / "Interior 3 Carmine").
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const clamp01 = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
/* v7: reduced motion — idle turntable + ring pulse off */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Same procedural studio environment as the hero showroom */
function makeEnvironment(renderer, mode) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  if (mode === 'day') {
    grad.addColorStop(0, '#cfd6de'); grad.addColorStop(0.42, '#e8ebee');
    grad.addColorStop(0.5, '#f4f6f8'); grad.addColorStop(0.56, '#dfe3e8');
    grad.addColorStop(1, '#b9bec6');
  } else {
    grad.addColorStop(0, '#05060a'); grad.addColorStop(0.42, '#0b0d13');
    grad.addColorStop(0.5, '#232833'); grad.addColorStop(0.56, '#0a0a0e');
    grad.addColorStop(1, '#020203');
  }
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = mode === 'day' ? 'rgba(255,255,255,0.95)' : 'rgba(255,240,214,0.95)';
  g.fillRect(120, 210, 300, 26);
  g.fillStyle = 'rgba(225,6,0,0.85)';
  g.fillRect(430, 226, 130, 10);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose(); pmrem.dispose();
  return env;
}

const PAINTS = {
  carmine: {
    label: 'Carmine Candy',
    paint1: { c: 0xaa0000, r: 0.28, m: 0.85 },
    paint2: { c: 0x6e0000, r: 0.3, m: 0.85 },
    interior: { c: 0x370d00, r: 0.6, m: 0.2 }
  },
  pearl: {
    label: 'Pearly Swirly',
    paint1: { c: 0xedeae2, r: 0.16, m: 0.55 },
    paint2: { c: 0xc9c6be, r: 0.2, m: 0.55 },
    interior: { c: 0xf5f3ee, r: 0.6, m: 0.1 }
  },
  graphite: {
    label: 'Torched Graphite',
    paint1: { c: 0x26282c, r: 0.3, m: 0.9 },
    paint2: { c: 0x141519, r: 0.34, m: 0.9 },
    interior: { c: 0x050a12, r: 0.6, m: 0.2 }
  }
};

export async function initGarage(canvas, opts = {}) {
  const wrap = canvas.parentElement;
  if (!window.WebGLRenderingContext) throw new Error('no-webgl');
  const isMobile = window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  let envNight = null, envDay = null;
  try { envNight = makeEnvironment(renderer, 'night'); } catch (e) {}
  try { envDay = makeEnvironment(renderer, 'day'); } catch (e) {}
  scene.environment = envNight;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  const ambient = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambient);
  const key = new THREE.SpotLight(0xfff1d6, 280, 40, Math.PI / 5, 0.45, 1.6);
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

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0d, metalness: 0.85, roughness: 0.38, envMapIntensity: 0.7 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 72), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.55, 4.62, 96),
    new THREE.MeshBasicMaterial({ color: 0xe10600, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);

  /* ---------- the car ---------- */
  const carGroup = new THREE.Group();
  scene.add(carGroup);
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(opts.glb || 'gl/carconcept.glb');
  const car = gltf.scene;
  const box = new THREE.Box3().setFromObject(car);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 4.4 / Math.max(size.x, size.z);
  car.scale.setScalar(scale);
  car.position.sub(center.clone().multiplyScalar(scale));
  car.position.y -= box.min.y * scale;
  car.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  carGroup.add(car);

  /* paint materials (loaded defaults are the Carmine set) */
  const paintMats = { p1: [], p2: [], int3: [] };
  car.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const name = o.material.name || '';
    if (name === 'Paint 1 Carmine') paintMats.p1.push(o.material);
    else if (name === 'Paint 2 Carmine') paintMats.p2.push(o.material);
    else if (name === 'Interior 3 Carmine') paintMats.int3.push(o.material);
  });
  let currentPaint = 'carmine';
  function applyPaint(keyName) {
    const p = PAINTS[keyName];
    if (!p) return;
    currentPaint = keyName;
    paintMats.p1.forEach(m => { m.color.set(p.paint1.c); m.roughness = p.paint1.r; m.metalness = p.paint1.m; m.needsUpdate = true; });
    paintMats.p2.forEach(m => { m.color.set(p.paint2.c); m.roughness = p.paint2.r; m.metalness = p.paint2.m; m.needsUpdate = true; });
    paintMats.int3.forEach(m => { m.color.set(p.interior.c); m.roughness = p.interior.r; m.metalness = p.interior.m; m.needsUpdate = true; });
    window.__garagePaint = keyName;
  }
  applyPaint('carmine');

  /* ---------- mode (Jour/Nuit) ---------- */
  let mode = 'night';
  function setMode(m) {
    mode = m === 'day' ? 'day' : 'night';
    if (mode === 'day') {
      scene.environment = envDay;
      renderer.toneMappingExposure = 1.25;
      ambient.intensity = 0.95;
      key.intensity = 360; key.color.set(0xffffff);
      rim.intensity = 18; rim.color.set(0xff6a3d);
      fill.intensity = 42; fill.color.set(0xcfe0ff);
      floorMat.color.set(0x2e3036); floorMat.roughness = 0.5;
    } else {
      scene.environment = envNight;
      renderer.toneMappingExposure = 1.15;
      ambient.intensity = 0.3;
      key.intensity = 280; key.color.set(0xfff1d6);
      rim.intensity = 60; rim.color.set(0xe10600);
      fill.intensity = 22; fill.color.set(0x7aa0ff);
      floorMat.color.set(0x0a0a0d); floorMat.roughness = 0.38;
    }
    window.__garageMode = mode;
  }

  /* ---------- drag rotate + idle turntable ---------- */
  let dragYaw = 0, dragVel = 0, dragging = false, lastX = 0, idleT = 0;
  let visible = true, disposed = false;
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
  function frame() {
    if (disposed) return;
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!dragging) {
      dragYaw += dragVel; dragVel *= 0.94;
      idleT += dt;
      if (!reducedMotion && idleT > 1.0) dragYaw += dt * 0.14;
    }
    const portrait = camera.aspect < 0.85;
    const dist = portrait ? 13.5 : 9.4;
    const az = -0.6 + dragYaw;
    camera.position.set(Math.sin(az) * dist, portrait ? 2.6 : 1.9, Math.cos(az) * dist);
    camera.lookAt(0, portrait ? -1.3 : 0.6, 0);
    if (!reducedMotion) ring.material.opacity = 0.65 + Math.sin(t * 1.4) * 0.2;
    renderer.render(scene, camera);
    if (!wrap.classList.contains('gl-live')) wrap.classList.add('gl-live');
  }
  frame();

  window.__garageReady = true;
  window.__garageMode = mode;
  window.__garagePaint = currentPaint;
  return {
    setMode,
    setPaint: applyPaint,
    getPaint() { return currentPaint; },
    dispose() { disposed = true; io.disconnect(); window.removeEventListener('resize', resize); renderer.dispose(); }
  };
}

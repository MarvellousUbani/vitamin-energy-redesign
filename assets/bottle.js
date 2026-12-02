// A procedural 3D shot bottle that follows "slots" in the page as you scroll.
// No model files or photos: the bottle is lathe geometry and the label is
// painted to a canvas, so every flavor is a recolor, not a new asset.
// The label here is placeholder art. Real label artwork drops in as a texture.

import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const LW = 2048, LH = 1464;           // label canvas, matches bottle circumference : height
const Y0 = -1, Y1 = 0.62;             // label covers the body from base to neck
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const rad = (d) => (d * Math.PI) / 180;

function hexMix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',')})`;
}

function fitText(ctx, text, weight, family, maxW, maxSize) {
  ctx.font = `${weight} 100px "${family}"`;
  const w = ctx.measureText(text).width || 1;
  const size = Math.min(maxSize, (maxW / w) * 100);
  ctx.font = `${weight} ${size}px "${family}"`;
  return size;
}

function paintLabel(ctx, f, family) {
  const txt = f.on;
  const light = hexMix(f.color, '#ffffff', 0.55);
  ctx.clearRect(0, 0, LW, LH);

  const g = ctx.createLinearGradient(0, 0, 0, LH);
  g.addColorStop(0, f.deep);
  g.addColorStop(0.17, f.color);
  g.addColorStop(0.6, f.color);
  g.addColorStop(0.9, f.deep);
  g.addColorStop(1, f.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LW, LH);

  // Wavy bands that wrap seamlessly around the bottle.
  const band = (base, amp, k, phase, thick, alpha, fill) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let x = 0; x <= LW; x += 16) {
      const y = base + amp * Math.sin((Math.PI * 2 * k * x) / LW + phase);
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    for (let x = LW; x >= 0; x -= 16) {
      const y = base + thick + amp * Math.sin((Math.PI * 2 * k * x) / LW + phase + 0.9);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };
  band(360, 70, 2, 0.4, 120, 0.22, light);
  band(900, 90, 3, 2.1, 150, 0.16, light);
  band(1180, 60, 2, 4.0, 110, 0.2, f.deep);
  ctx.globalAlpha = 1;

  // Perforation line near the neck ("break it").
  ctx.strokeStyle = txt;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(0, 236);
  ctx.lineTo(LW, 236);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Front panel, centered on the canvas.
  const cx = LW / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = txt;
  fitText(ctx, 'Vitamin', 800, family, 470, 190);
  ctx.fillText('Vitamin', cx, 500);
  fitText(ctx, 'ENERGY', 900, family, 520, 220);
  ctx.fillText('ENERGY', cx, 655);

  const name = f.name.toUpperCase();
  const size = fitText(ctx, name, 700, family, 430, 58);
  const pw = ctx.measureText(name).width + 70, ph = 92;
  ctx.beginPath();
  ctx.roundRect(cx - pw / 2, 712, pw, ph, ph / 2);
  ctx.fill();
  ctx.fillStyle = f.color;
  ctx.fillText(name, cx, 712 + ph / 2 + size * 0.36);

  ctx.fillStyle = txt;
  ctx.font = `600 50px "${family}"`;
  ctx.fillText('Energizes up to', cx, 930);
  fitText(ctx, '7+ hours*', 900, family, 500, 150);
  ctx.fillText('7+ hours*', cx, 1065);
  ctx.font = `600 44px "${family}"`;
  ctx.fillText('Zero sugar. No sugar crash.', cx, 1150);
  ctx.globalAlpha = 0.8;
  ctx.font = `500 36px "${family}"`;
  ctx.fillText('1.93 fl oz (57 mL)', cx, 1330);
  ctx.globalAlpha = 1;

  // Flavor name running up each side.
  for (const x of [LW * 0.25, LW * 0.75]) {
    ctx.save();
    ctx.translate(x, 760);
    ctx.rotate(-Math.PI / 2);
    ctx.globalAlpha = 0.2;
    fitText(ctx, name, 900, family, 900, 150);
    ctx.fillText(name, 0, 50);
    ctx.restore();
  }

  // Back panel (drawn at both edges so it wraps across the seam).
  for (const bx of [0, LW]) {
    ctx.fillStyle = hexMix(f.color, '#ffffff', 0.92);
    ctx.beginPath();
    ctx.roundRect(bx - 250, 380, 500, 720, 28);
    ctx.fill();
    ctx.fillStyle = '#1b1020';
    ctx.textAlign = 'left';
    ctx.font = `900 58px "${family}"`;
    ctx.fillText('In one shot', bx - 210, 470);
    ctx.fillRect(bx - 210, 496, 420, 10);
    const rows = [['Natural caffeine', '260 mg'], ['Sugar', '0 g'], ['Net carbs', '0 g'], ['Vitamin B6', 'yes'], ['Vitamin B12', 'yes']];
    rows.forEach(([k, v], i) => {
      const y = 580 + i * 86;
      ctx.font = `500 40px "${family}"`;
      ctx.textAlign = 'left';
      ctx.fillText(k, bx - 210, y);
      ctx.font = `800 40px "${family}"`;
      ctx.textAlign = 'right';
      ctx.fillText(v, bx + 210, y);
      ctx.fillRect(bx - 210, y + 24, 420, 2);
    });
    ctx.textAlign = 'left';
    ctx.font = `500 30px "${family}"`;
    ctx.fillText('Vegan. Kosher. Keto friendly.', bx - 210, 1040);
    ctx.textAlign = 'center';
  }
}

function bodyGeometry() {
  const pts = [new THREE.Vector2(0, -1), new THREE.Vector2(0.31, -1)];
  for (let i = 1; i <= 6; i++) {
    const a = (-Math.PI / 2) + (i / 6) * (Math.PI / 2);
    pts.push(new THREE.Vector2(0.31 + 0.05 * Math.cos(a), -0.95 + 0.05 * Math.sin(a)));
  }
  for (let y = -0.93; y <= Y1 + 1e-6; y += 0.02) {
    let r;
    if (y <= 0.2) r = 0.36 - 0.016 * Math.exp(-(((y + 0.22) / 0.3) ** 2));
    else if (y <= 0.56) r = 0.36 - 0.16 * ease((y - 0.2) / 0.36);
    else r = 0.2;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 96);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - Y0) / (Y1 - Y0));
  uv.needsUpdate = true;
  return geo;
}

function capGeometry() {
  const pts = [new THREE.Vector2(0.2, 0.6), new THREE.Vector2(0.222, 0.612), new THREE.Vector2(0.222, 0.93)];
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push(new THREE.Vector2(0.182 + 0.04 * Math.cos(a), 0.93 + 0.04 * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(0, 0.97));
  return new THREE.LatheGeometry(pts, 96);
}

function ribTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 8;
  const x = c.getContext('2d');
  for (let i = 0; i < 64; i++) {
    const g = x.createLinearGradient(i * 8, 0, i * 8 + 8, 0);
    g.addColorStop(0, '#000'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#000');
    x.fillStyle = g;
    x.fillRect(i * 8, 0, 8, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

function moteTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export async function createStage({ canvas, flavor, font = 'Anybody', motes = false, moteColor = '#FFB703' }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('no-webgl');
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(3, 4, 6);
  scene.add(key);

  const FOV = 22, DIST = 10;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = DIST;
  const visH = 2 * DIST * Math.tan(rad(FOV / 2));

  await Promise.race([
    Promise.all([900, 800, 700, 600, 500].map((w) => document.fonts.load(`${w} 60px "${font}"`))),
    new Promise((r) => setTimeout(r, 2500)),
  ]);

  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = LW; labelCanvas.height = LH;
  const lctx = labelCanvas.getContext('2d');
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.wrapS = THREE.RepeatWrapping;
  labelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const bodyMat = new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.22, emissive: 0xffffff, emissiveMap: labelTex, emissiveIntensity: 0.16 });
  const capMat = new THREE.MeshPhysicalMaterial({ color: flavor.cap, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, bumpMap: ribTexture(), bumpScale: 1.4 });
  const body = new THREE.Mesh(bodyGeometry(), bodyMat);
  const cap = new THREE.Mesh(capGeometry(), capMat);

  const root = new THREE.Group();   // screen position + scale
  const tilt = new THREE.Group();   // lean
  const spin = new THREE.Group();   // yaw
  const capPivot = new THREE.Group();  // lets the cap lift and tip from its own base
  capPivot.position.y = 0.62;
  cap.position.y = -0.62;
  capPivot.add(cap);
  spin.add(body, capPivot);
  tilt.add(spin);
  root.add(tilt);
  scene.add(root);

  let points = null;
  if (motes && !reduced) {
    const N = 160, arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 7;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    points = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.07, map: moteTexture(), color: moteColor, transparent: true, opacity: 0.85,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    scene.add(points);
  }

  let current = flavor;
  const apply = (f) => {
    current = f;
    paintLabel(lctx, f, font);
    labelTex.needsUpdate = true;
    capMat.color.set(f.cap);
  };
  apply(flavor);

  // --- layout -------------------------------------------------------------
  let W = 0, H = 0, wpp = 0, lastInnerH = 0;
  function resize(force) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!force && w === W && Math.abs(innerHeight - lastInnerH) < 150) return;
    W = w; H = h; lastInnerH = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    wpp = visH / H;
  }
  resize(true);
  addEventListener('resize', () => resize(false));

  const slotEls = [...document.querySelectorAll('[data-bottle-slot]')];
  const num = (el, k, d = 0) => (el.dataset[k] !== undefined ? parseFloat(el.dataset[k]) : d);

  function target() {
    const vh = innerHeight, c = vh / 2;
    const list = [];
    for (const el of slotEls) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      list.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, ry: num(el, 'ry'), rz: num(el, 'rz'), rx: num(el, 'rx') });
    }
    if (!list.length) return null;
    list.sort((a, b) => a.y - b.y);
    let A = null, B = null;
    for (const s of list) { if (s.y <= c) A = s; else { B = s; break; } }
    if (!A) return B;
    if (!B) return A;
    const gap = B.y - A.y;
    if (gap > vh * 1.6) return c - A.y < B.y - c ? A : B;
    // Ride slot A, fly across in the middle third of the gap, then ride slot B.
    const t = ease(Math.min(1, Math.max(0, ((c - A.y) / gap - 0.3) / 0.4)));
    return { x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), h: lerp(A.h, B.h, t), ry: lerp(A.ry, B.ry, t), rz: lerp(A.rz, B.rz, t), rx: lerp(A.rx, B.rx, t) };
  }

  // --- interaction state ---------------------------------------------------
  const cur = { x: 0, y: 0, h: 0, ry: 0, rz: 0, rx: 0, init: false };
  const pose = { shake: 0, cap: 0, tilt: 0, gone: 0 };
  const poseT = { shake: 0, cap: 0, tilt: 0, gone: 0 };
  let dragYaw = 0, dragVel = 0, dragging = false, lastX = 0;
  let spinStart = -1, pending = null;
  const mouse = { x: 0, y: 0 };

  addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  document.querySelectorAll('[data-bottle-drag]').forEach((el) => {
    el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const d = (e.clientX - lastX) * 0.012;
      dragYaw += d; dragVel = d; lastX = e.clientX;
    });
    const end = () => { dragging = false; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });

  let lastT = performance.now(), wasVisible = true;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const T = target();
    if (!T) return;
    const k = 1 - Math.exp(-dt * 9), ky = 1 - Math.exp(-dt * 26);
    if (!cur.init || Math.abs(T.y - cur.y) > innerHeight * 0.9) { Object.assign(cur, T, { init: true }); }
    else {
      cur.x = lerp(cur.x, T.x, k); cur.h = lerp(cur.h, T.h, k);
      cur.y = lerp(cur.y, T.y, ky);
      cur.ry = lerp(cur.ry, T.ry, k); cur.rz = lerp(cur.rz, T.rz, k); cur.rx = lerp(cur.rx, T.rx, k);
    }
    for (const p in pose) pose[p] = lerp(pose[p], poseT[p], 1 - Math.exp(-dt * 7));

    const visible = cur.y + cur.h * 0.75 > 0 && cur.y - cur.h * 0.75 < H;
    if (!visible) {
      if (wasVisible) { renderer.clear(); wasVisible = false; }
      return;
    }
    wasVisible = true;

    const t = now / 1000;
    const bob = reduced ? 0 : Math.sin(t * 1.15) * 5;
    const s = (cur.h * wpp) / 2;
    root.position.set((cur.x - W / 2) * wpp, (H / 2 - (cur.y + bob)) * wpp, 0);
    root.scale.setScalar(s);

    // flavor change: one quick turn, label swaps at the half-way point
    let spinExtra = 0;
    if (spinStart >= 0) {
      const p = Math.min(1, (now - spinStart) / 850);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      spinExtra = e * Math.PI * 2;
      if (pending && p >= 0.5) { apply(pending); pending = null; }
      if (p >= 1) spinStart = -1;
    }
    if (!dragging) { dragYaw += dragVel; dragVel *= 0.92; dragYaw = lerp(dragYaw, 0, 1 - Math.exp(-dt * 1.2)); }

    const sway = reduced ? 0 : Math.sin(t * 0.55) * 0.3;
    const shake = pose.shake * Math.sin(t * 26) * 0.16;
    spin.rotation.y = Math.PI + rad(cur.ry) + sway + mouse.x * 0.5 + dragYaw + spinExtra;
    tilt.rotation.z = rad(cur.rz) + shake + rad(pose.tilt);
    tilt.rotation.x = rad(cur.rx) + mouse.y * 0.18;
    capPivot.position.set(pose.cap * 0.2, 0.62 + pose.cap * 0.34, 0);
    capPivot.rotation.z = -pose.cap * 0.55;
    capPivot.scale.setScalar(Math.max(0.001, 1 - pose.gone));

    if (points) {
      points.position.copy(root.position);
      points.scale.setScalar(Math.max(s, 0.001));
      const a = points.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        let y = a.getY(i) + dt * (0.12 + (i % 7) * 0.03);
        if (y > 2.5) y = -2.5;
        a.setY(i, y);
      }
      a.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  return {
    get flavor() { return current; },
    setFlavor(f, { animate = true } = {}) {
      if (f.id === current.id && !pending) return;
      if (!animate || reduced) { apply(f); return; }
      pending = f;
      spinStart = performance.now();
    },
    setPose(p) { Object.assign(poseT, { shake: 0, cap: 0, tilt: 0, gone: 0 }, p); },
  };
}

// Flat SVG bottle for product tiles and for browsers without WebGL.
export function svgBottle(f) {
  return `<svg viewBox="0 0 80 200" aria-hidden="true" focusable="false">
    <rect x="25" y="4" width="30" height="36" rx="6" fill="${f.cap}"/>
    <path d="M24 38c0 14-14 16-14 36v110c0 7 5 12 12 12h36c7 0 12-5 12-12V74c0-20-14-22-14-36z" fill="${f.color}"/>
    <path d="M10 150v34c0 7 5 12 12 12h36c7 0 12-5 12-12v-34z" fill="${f.deep}" opacity=".55"/>
    <rect x="22" y="96" width="36" height="12" rx="6" fill="${f.on}"/>
    <rect x="17" y="66" width="6" height="104" rx="3" fill="#fff" opacity=".28"/>
  </svg>`;
}

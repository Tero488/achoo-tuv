/**
 * 啊湫 TuV — 景观剖面 × 阅见活动图板
 * 地层是着色剖面；阅见社群是滚动驱动的三维卡片变形。
 */

import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const PHOTO_EVENTS = [
  {
    name: '胆小鬼之夜',
    note: '观影',
    layout: 'carousel',
    photos: [
      '3733204327204f11b8cda22c31fceb98',
      'ee0e896cf3dbfde0e1403a121008016b',
      '179dc240d900c83a37d30bab82ce397d',
      '06682a9131301860049b5a9c46430993',
    ],
  },
  {
    name: '非正式客厅音乐会',
    note: '客厅里的音乐会',
    layout: 'ring',
    video: true,
  },
  {
    name: '紫定不凡',
    note: 'MBTI 紫人局',
    layout: 'grid',
    photos: [
      '67ce0e4d3195844f97d252b67b712747',
      '026364834b2d84fcf8f6cb8f1646bfc8',
    ],
  },
  {
    name: '三口入定',
    note: '品茶局',
    layout: 'roll',
    photos: [
      '13cbd61bd88e0f0d613a2bc19a461fe4',
      'd39282fcdd9378e9dfd65a863a8929c2',
      '50db9dcedb3426367ece6424dec653bd',
      '346e08d383d606369bd6d500ca1f2984',
      'b712c5c9c4c93b4754fb766e0ad924de',
      '1ae7279dc06fe4588100ab120d521674',
      'ad51df84146755723ced0a9983ce98bf',
      '0219a19af7c94fc81231aa221c532f6d',
    ],
  },
  {
    name: '今晚必须拼完',
    note: '拼图桌游',
    layout: 'field',
    photos: ['ea1846fec5de6ac97911ebebf99d9a5e'],
  },
  {
    name: '合影税已缴',
    note: '大合影',
    layout: 'trail',
    photos: [
      '4c9747e4a51714d9139a4eda114025e9',
      'c169c50bc06d8908f6a6b985cc870ef4',
      '089c55f21e75469362b341e7379e0667',
    ],
  },
];

const LAYOUTS = PHOTO_EVENTS.map((e) => e.layout);

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

const hasWebGL = detectWebGL();
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = window.matchMedia('(max-width: 900px)').matches;
const lite = new URLSearchParams(location.search).has('lite') || !hasWebGL || reduceMotion || narrow;

if (!hasWebGL) document.body.classList.add('no-webgl');
if (lite) document.body.classList.add('lite');

function fract(n) {
  return n - Math.floor(n);
}
function rand(i, salt) {
  return fract(Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123);
}
function smoothstep(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function buildCatalog() {
  const items = [];
  let photoIndex = 0;
  PHOTO_EVENTS.forEach((event, eventIndex) => {
    const groupStart = photoIndex;
    (event.photos || []).forEach((id, indexInEvent) => {
      items.push({
        eventIndex,
        event: event.name,
        note: event.note,
        indexInEvent,
        eventCount: event.photos.length,
        src: `${BASE}assets/photos/${id}.webp`,
        video: false,
        photoIndex: photoIndex++,
      });
    });
    if (event.video) {
      items.push({
        eventIndex,
        event: event.name,
        note: event.note,
        indexInEvent: 0,
        eventCount: 1,
        src: `${BASE}assets/video/poster.webp`,
        video: true,
        photoIndex: -1,
      });
    }
    const groupEnd = photoIndex - 1;
    items.forEach((item) => {
      if (item.eventIndex === eventIndex && !item.video) {
        item.groupStart = groupStart;
        item.groupEnd = groupEnd;
      }
    });
  });
  items.forEach((item, i) => {
    item.seedX = rand(i, 1);
    item.seedY = rand(i, 2);
    item.seedZ = rand(i, 3);
  });
  return items;
}

const catalog = buildCatalog();

function shownIndex(p) {
  const seg = Math.min(LAYOUTS.length - 0.001, p * LAYOUTS.length);
  const idx = Math.floor(seg);
  const local = seg - idx;
  if (idx > 0 && local < 0.3) return idx - 1;
  return idx;
}

function plateTrigger() {
  return ScrollTrigger.getById('plate');
}

function eventProgress() {
  const st = plateTrigger();
  if (!st) return 0;
  return clamp((window.scrollY - st.start) / Math.max(1, st.end - st.start), 0, 1);
}

function scrollToEvent(i) {
  const st = plateTrigger();
  const p = (clamp(i, 0, LAYOUTS.length - 1) + 0.72) / LAYOUTS.length;
  if (!st) return;
  window.scrollTo({ top: st.start + (st.end - st.start) * p, behavior: 'smooth' });
}

class CustomCursor {
  constructor() {
    if (lite || reduceMotion) return;
    this.cursor = document.getElementById('custom-cursor');
    this.trailCanvas = document.getElementById('cursor-trail');
    this.ctx = this.trailCanvas.getContext('2d');
    this.cursorPos = { x: 0, y: 0 };
    this.targetPos = { x: 0, y: 0 };
    this.trail = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('mousemove', (e) => {
      this.targetPos.x = e.clientX;
      this.targetPos.y = e.clientY;
      this.trail.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (this.trail.length > 16) this.trail.shift();
    });
    document.addEventListener('mousedown', () => {
      this.cursor.style.width = '7px';
      this.cursor.style.height = '7px';
    });
    document.addEventListener('mouseup', () => {
      this.cursor.style.width = '12px';
      this.cursor.style.height = '12px';
    });
    this.animate();
  }

  resize() {
    this.trailCanvas.width = window.innerWidth;
    this.trailCanvas.height = window.innerHeight;
  }

  animate() {
    this.cursorPos.x += (this.targetPos.x - this.cursorPos.x) * 0.22;
    this.cursorPos.y += (this.targetPos.y - this.cursorPos.y) * 0.22;
    this.cursor.style.left = `${this.cursorPos.x}px`;
    this.cursor.style.top = `${this.cursorPos.y}px`;
    this.ctx.clearRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);
    this.trail.forEach((point) => {
      point.life -= 0.045;
      if (point.life > 0) {
        this.ctx.fillStyle = `rgba(47, 74, 44, ${point.life * 0.45})`;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, 1.5 * point.life, 0, Math.PI * 2);
        this.ctx.fill();
      }
    });
    this.trail = this.trail.filter((p) => p.life > 0);
    requestAnimationFrame(() => this.animate());
  }
}

function watercolor(hex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = hex;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
    if (i % 3 === 0) g.fillStyle = `rgba(40,28,16,${Math.random() * 0.08})`;
    g.beginPath();
    g.ellipse(
      Math.random() * 256,
      Math.random() * 256,
      10 + Math.random() * 40,
      8 + Math.random() * 24,
      Math.random() * Math.PI,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class SectionScene {
  constructor() {
    if (lite) return;
    this.canvas = document.getElementById('webgl-canvas');
    this.mouse = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.paused = false;
    this.t0 = performance.now();
    this.heroSpin = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0xf3d7a4, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xf6d7b0, 0.016);
    this.camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 80);
    this.camera.position.set(-2.2, 9.5, 15);

    this.buildSky();
    this.buildStrata();
    this.buildPlanting();
    this.buildHero();
    this.buildScan();
    this.lights();

    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
    window.addEventListener('click', () => {
      if (document.body.classList.contains('in-plate')) return;
      if (document.getElementById('photo-modal').classList.contains('active')) return;
      this.heroSpin += 0.45;
    });
    this.animate();
  }

  buildSky() {
    const geo = new THREE.SphereGeometry(40, 32, 20);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        zenith: { value: new THREE.Color('#d5e6f2') },
        horizon: { value: new THREE.Color('#f6c98a') },
        ground: { value: new THREE.Color('#e7b56a') },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        uniform vec3 zenith;
        uniform vec3 horizon;
        uniform vec3 ground;
        void main() {
          float h = normalize(vPos).y;
          vec3 col = mix(horizon, zenith, smoothstep(0.0, 0.55, h));
          col = mix(ground, col, smoothstep(-0.25, 0.05, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(geo, mat));

    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.9, depthWrite: false });
    const sun = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), sunMat);
    sun.position.set(7.5, 11.5, -8);
    this.scene.add(sun);
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 40),
      new THREE.MeshBasicMaterial({ color: 0xffd29a, transparent: true, opacity: 0.28, depthWrite: false }),
    );
    halo.position.copy(sun.position);
    this.scene.add(halo);
    this.sun = sun;
  }

  layer(width, height, depth, y, color) {
    const geo = new THREE.BoxGeometry(width, height, depth, 28, 2, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const yv = pos.getY(i);
      const z = pos.getZ(i);
      if (yv > height * 0.28) {
        const n = Math.sin(x * 0.32) * 0.22 + Math.sin(x * 0.9 + y) * 0.07 + Math.cos(z * 0.7) * 0.06;
        pos.setY(i, yv + n);
      }
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color,
        map: watercolor(color),
        roughness: 0.94,
        metalness: 0,
      }),
    );
    mesh.position.set(2.4, y, 0);
    this.scene.add(mesh);

    const linePts = [];
    for (let s = 0; s < 3; s++) {
      const yy = y - height * 0.15 + s * height * 0.22;
      for (let x = -width / 2; x < width / 2; x += 0.45) {
        const zf = depth / 2 + 0.02;
        const a = Math.sin(x * 0.55 + s) * 0.06;
        const b = Math.sin((x + 0.45) * 0.55 + s) * 0.06;
        linePts.push(x + 2.4, yy + a, zf, x + 2.4 + 0.45, yy + b, zf);
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
    const lines = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0x2a3824, transparent: true, opacity: 0.28 }),
    );
    this.scene.add(lines);
    return mesh;
  }

  buildStrata() {
    const strata = [
      ['#7f9a52', 1.15, 7.55],
      ['#c6a15a', 0.7, 6.55],
      ['#b4834a', 1.35, 5.45],
      ['#8a5536', 1.7, 3.85],
      ['#c46a45', 1.45, 2.15],
      ['#8d5a3c', 1.7, 0.45],
      ['#b7a48a', 1.15, -1.15],
      ['#6e6258', 2.1, -2.85],
      ['#5f7c78', 0.85, -4.4],
    ];
    strata.forEach(([color, h, y]) => this.layer(16, h, 4.2, y, color));

    const rootMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1c, roughness: 1 });
    for (let i = 0; i < 6; i++) {
      const pts = [];
      let x = -4 + i * 1.7;
      let y = 5.2;
      let z = 1.2;
      pts.push(new THREE.Vector3(x, y, z));
      for (let k = 0; k < 4; k++) {
        x += Math.sin(i + k) * 0.45;
        y -= 0.7;
        z += (k % 2 ? 0.15 : -0.1);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.018, 4, false), rootMat);
      tube.position.x = 2.4;
      this.scene.add(tube);
    }
  }

  lineTree(scale, color) {
    const pts = [];
    const grow = (depth, max, pos, dir) => {
      if (depth > max) return;
      const len = 1.05 * Math.pow(0.7, depth);
      const next = pos.clone().add(dir.clone().multiplyScalar(len));
      pts.push(pos.x, pos.y, pos.z, next.x, next.y, next.z);
      const branches = depth < 2 ? 3 : 2;
      for (let i = 0; i < branches; i++) {
        const yaw = (i - (branches - 1) / 2) * 0.62;
        const nd = dir.clone();
        nd.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        nd.y = Math.abs(nd.y) + 0.35;
        nd.x += (i - 1) * 0.15;
        nd.normalize();
        grow(depth + 1, max, next, nd);
      }
    };
    grow(0, 4, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const mesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color }));
    mesh.scale.setScalar(scale);
    return mesh;
  }

  buildPlanting() {
    const greens = [0x5e7a3e, 0x6e8f45, 0x3f6b45, 0x8ea85a];
    for (let i = 0; i < 9; i++) {
      const shrub = new THREE.Mesh(
        new THREE.SphereGeometry(0.42 + (i % 3) * 0.1, 18, 12),
        new THREE.MeshStandardMaterial({ color: greens[i % greens.length], roughness: 0.92 }),
      );
      shrub.position.set(-3.5 + i * 1.15, 8.05, 0.35 + (i % 2) * 0.35);
      shrub.scale.set(1.15, 0.55, 0.9);
      this.scene.add(shrub);
      if (i % 2 === 0) {
        const tree = this.lineTree(0.55 + (i % 3) * 0.08, 0x243628);
        tree.position.set(-2.2 + i * 1.2, 8.2, -0.2);
        this.scene.add(tree);
      }
    }

    const contour = [];
    for (let level = 0; level < 5; level++) {
      const r = 1.2 + level * 0.55;
      const segs = 48;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const w0 = r + Math.sin(a0 * 3 + level) * 0.12;
        const w1 = r + Math.sin(a1 * 3 + level) * 0.12;
        contour.push(Math.cos(a0) * w0, 0, Math.sin(a0) * w0, Math.cos(a1) * w1, 0, Math.sin(a1) * w1);
      }
    }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(contour, 3));
    this.plan = new THREE.LineSegments(
      cg,
      new THREE.LineBasicMaterial({ color: 0x243628, transparent: true, opacity: 0.55 }),
    );
    this.plan.position.set(-1.2, 8.28, 2.4);
    this.scene.add(this.plan);
  }

  buildHero() {
    this.hero = this.lineTree(1.15, 0x1e3a24);
    this.hero.position.set(3.4, 8.15, 2.6);
    this.scene.add(this.hero);
    const dots = [];
    for (let i = 0; i < 80; i++) {
      dots.push((rand(i, 4) - 0.5) * 1.6, 1.2 + rand(i, 5) * 2.4, (rand(i, 6) - 0.5) * 1.2);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3));
    this.pollen = new THREE.Points(
      pg,
      new THREE.PointsMaterial({ color: 0xd6ee6a, size: 0.045, sizeAttenuation: true }),
    );
    this.hero.add(this.pollen);
  }

  buildScan() {
    const pts = [];
    for (let i = 0; i < 70; i++) {
      pts.push(-6 + rand(i, 8) * 14, -3 + rand(i, 9) * 12, 2.15);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.scan = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0xd6ee6a,
        size: 0.05,
        transparent: true,
        opacity: 0.75,
        sizeAttenuation: true,
      }),
    );
    this.scene.add(this.scan);
  }

  lights() {
    this.scene.add(new THREE.HemisphereLight(0xffe1b5, 0x8a5a3c, 1.35));
    this.scene.add(new THREE.AmbientLight(0xfff6ea, 0.35));
    const sun = new THREE.DirectionalLight(0xfff1d4, 2.6);
    sun.position.set(8, 16, 10);
    this.scene.add(sun);
    const shade = new THREE.DirectionalLight(0xc5d5e4, 0.7);
    shade.position.set(-10, 4, 6);
    this.scene.add(shade);
  }

  visualProgress() {
    const y = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const st = ScrollTrigger.getById('plate');
    if (!st) return clamp(y / Math.max(1, total), 0, 1);
    if (y <= st.start) return (y / Math.max(1, st.start)) * 0.7;
    if (y <= st.end) return 0.7;
    return 0.7 + ((y - st.end) / Math.max(1, total - st.end)) * 0.3;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (document.hidden) return;
    const t = (performance.now() - this.t0) / 1000;
    this.look.x += (this.mouse.x - this.look.x) * 0.04;
    this.look.y += (this.mouse.y - this.look.y) * 0.04;
    const p = this.visualProgress();
    const y = 8.4 - p * 12.2;
    const desired = new THREE.Vector3(-1.6 + this.look.x * 0.8, y, 14.5);
    this.camera.position.lerp(desired, 0.045);
    this.camera.lookAt(2.2 + this.look.x * 0.4, y - 0.45, 0);
    if (this.hero) {
      const breathe = 1 + Math.sin(t * 0.7) * 0.018;
      this.hero.scale.setScalar(breathe);
      this.hero.rotation.y += (this.look.x * 0.45 + this.heroSpin - this.hero.rotation.y) * 0.04;
      this.hero.rotation.z = this.look.y * -0.06;
      this.heroSpin += (0 - this.heroSpin) * 0.01;
    }
    if (this.plan) this.plan.rotation.y = Math.sin(t * 0.08) * 0.08;
    if (this.scan) this.scan.position.y = Math.sin(t * 0.3) * 0.08;
    if (document.body.classList.contains('in-plate')) return;
    this.renderer.render(this.scene, this.camera);
  }
}

const cardVS = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cardFS = `
  uniform sampler2D map;
  uniform float blur;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(map, vUv, blur * 4.5);
    float m = 0.02;
    if (vUv.x < m || vUv.y < m || vUv.x > 1.0 - m || vUv.y > 1.0 - m) {
      c.rgb = vec3(0.973, 0.953, 0.918);
    }
    gl_FragColor = vec4(c.rgb, 1.0);
    #include <colorspace_fragment>
  }
`;

function layoutPose(name, card, i, n, time, activeEvent) {
  const spin = time * 0.18;
  const mine = card.eventIndex === activeEvent;
  const a = (i / n) * Math.PI * 2 + spin;

  if (name === 'burst') {
    return {
      x: Math.cos(a) * 1.7,
      y: Math.sin(a) * 1.25,
      z: 0.2 + Math.sin(a * 2) * 0.35,
      rx: 0.06,
      ry: Math.sin(a) * 0.3,
      rz: Math.sin(a) * 0.18,
      s: 0.66,
    };
  }

  if (name === 'carousel') {
    if (mine) {
      const m = Math.max(1, card.eventCount);
      const k = card.indexInEvent;
      const ang = m === 1 ? 0 : -0.62 + (k / (m - 1)) * 1.24;
      return {
        x: Math.sin(ang) * 1.12 + 0.62,
        y: 0.08 - Math.abs(ang) * 0.08,
        z: 1.2 - Math.abs(ang) * 0.22,
        rx: -0.05,
        ry: -ang * 0.42,
        rz: ang * 0.05,
        s: 1.02,
      };
    }
    return {
      x: Math.cos(a) * 1.9 + 0.35,
      y: Math.sin(a) * 1.35,
      z: -1.7,
      rx: 0.12,
      ry: a * 0.2,
      rz: 0.05,
      s: 0.32,
    };
  }

  if (name === 'ring') {
    if (mine) {
      return { x: 0.35, y: -0.05, z: 1.28, rx: -0.06, ry: 0.04, rz: -0.03, s: 1.22 };
    }
    return {
      x: Math.cos(a) * 1.55 + 0.2,
      y: Math.sin(a) * 1.38,
      z: Math.cos(a) * 0.15 - 0.35,
      rx: -0.18,
      ry: Math.sin(a) * 0.08,
      rz: 0,
      s: 0.5,
    };
  }

  if (name === 'grid') {
    if (mine) {
      const m = Math.max(1, card.eventCount);
      const k = card.indexInEvent;
      return {
        x: (k - (m - 1) / 2) * 1.35 + 0.15,
        y: 0.02,
        z: 1.3,
        rx: -0.22,
        ry: (k - (m - 1) / 2) * -0.1,
        rz: 0,
        s: 1.16,
      };
    }
    const cols = 5;
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      x: (col - 1.6) * 0.78,
      y: 0.7 - row * 0.62,
      z: -0.45 - row * 0.7,
      rx: -0.78,
      ry: 0.04,
      rz: (card.seedX - 0.5) * 0.06,
      s: 0.42,
    };
  }

  if (name === 'roll') {
    if (mine) {
      const m = Math.max(1, card.eventCount);
      const k = card.indexInEvent;
      const ang = (k / m) * Math.PI * 1.2 - 0.6 + Math.sin(time * 0.35) * 0.04;
      return {
        x: 0.25 + Math.sin(ang) * 0.12,
        y: Math.sin(ang) * 1.12,
        z: 0.55 + Math.cos(ang) * 0.75,
        rx: -ang * 0.22,
        ry: 0.06,
        rz: 0,
        s: 0.62,
      };
    }
    return {
      x: 0.2,
      y: ((i % 7) - 3) * 0.38,
      z: -2.2,
      rx: 0.15,
      ry: 0.2,
      rz: 0,
      s: 0.26,
    };
  }

  if (name === 'field') {
    if (mine) {
      return { x: 0.35, y: 0, z: 1.5, rx: -0.03, ry: 0.06, rz: -0.02, s: 1.35 };
    }
    const close = card.seedZ > 0.86;
    return {
      x: (card.seedX - 0.2) * 2.7,
      y: (card.seedY - 0.5) * 2.8,
      z: close ? 2.35 : -0.3 - card.seedZ * 3.6,
      rx: (card.seedY - 0.5) * 0.4,
      ry: (card.seedX - 0.5) * 0.55,
      rz: (card.seedX - 0.5) * 0.2,
      s: close ? 0.85 : 0.24 + card.seedY * 0.22,
    };
  }

  if (mine) {
    const k = card.indexInEvent;
    return {
      x: 0.15 + k * 0.38,
      y: 0.2 - k * 0.18,
      z: 1.35 - k * 0.16,
      rx: -0.03,
      ry: 0.08,
      rz: -0.04 * k,
      s: 1.08 - k * 0.07,
    };
  }
  const t = i / Math.max(1, n - 1);
  const ang = t * Math.PI * 2.6 + spin * 0.35;
  const rad = 0.3 + t * 1.7;
  return {
    x: 0.2 + Math.cos(ang) * rad * 0.75,
    y: Math.sin(ang * 1.2) * 1.15,
    z: -t * 2.8,
    rx: 0.08,
    ry: ang * 0.2,
    rz: Math.sin(ang) * 0.12,
    s: 0.3,
  };
}

function lerpPose(a, b, t) {
  const o = {};
  for (const k of ['x', 'y', 'z', 'rx', 'ry', 'rz', 's']) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
}

class EventStage {
  constructor() {
    this.canvas = document.getElementById('event-canvas');
    this.progress = 0;
    this.mouse = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.t0 = performance.now();
    this.cards = [];
    this.shown = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 40);
    this.camera.position.set(2.35, 0.06, 6.6);
    this.camera.lookAt(3.05, 0, 0);

    this.group = new THREE.Group();
    this.group.position.set(3.05, 0, 0);
    this.scene.add(this.group);

    const paper = new THREE.DataTexture(new Uint8Array([247, 241, 230, 255]), 1, 1);
    paper.needsUpdate = true;
    paper.colorSpace = THREE.SRGBColorSpace;
    this.paperTex = paper;

    const loader = new THREE.TextureLoader();
    catalog.forEach((item) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          map: { value: paper },
          blur: { value: 0.2 },
        },
        vertexShader: cardVS,
        fragmentShader: cardFS,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.5), mat);
      mesh.userData.item = item;
      this.group.add(mesh);
      this.cards.push({ item, mesh, mat });
      loader.load(item.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 4;
        const img = tex.image;
        if (img && img.width && img.height) {
          const target = 1.05 / 1.5;
          const aspect = img.width / img.height;
          if (aspect > target) {
            const w = target / aspect;
            tex.repeat.set(w, 1);
            tex.offset.set((1 - w) / 2, 0);
          } else {
            const h = aspect / target;
            tex.repeat.set(1, h);
            tex.offset.set(0, (1 - h) / 2);
          }
        }
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
        mat.uniforms.map.value = tex;
      });
    });

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      this.pointer.set(this.mouse.x, -this.mouse.y);
    });
    this.canvas.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('resize', () => this.onResize());

    ScrollTrigger.create({
      id: 'plate',
      trigger: '#community',
      start: 'top top',
      end: '+=600%',
      pin: true,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        this.progress = self.progress;
        this.shown = shownIndex(self.progress);
        setActiveEvent(this.shown);
      },
    });

    this.animate();
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  poseAt(progress, time) {
    const n = this.cards.length;
    const seg = Math.min(LAYOUTS.length - 0.001, progress * LAYOUTS.length);
    const idx = Math.floor(seg);
    const local = seg - idx;
    const t = smoothstep(0, 0.46, local);
    const nameA = idx === 0 ? 'burst' : LAYOUTS[idx - 1];
    const nameB = LAYOUTS[idx];
    return this.cards.map((card, i) => {
      const a = layoutPose(nameA, card.item, i, n, time, idx === 0 ? -1 : idx - 1);
      const b = layoutPose(nameB, card.item, i, n, time, idx);
      return lerpPose(a, b, t);
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (document.hidden) return;
    const plate = document.getElementById('community')?.getBoundingClientRect();
    const onPlate = plate && plate.bottom > 40 && plate.top < window.innerHeight - 40;
    if (!onPlate) return;
    const time = (performance.now() - this.t0) / 1000;
    this.look.x += (this.mouse.x - this.look.x) * 0.05;
    this.look.y += (this.mouse.y - this.look.y) * 0.05;
    this.group.position.x = 3.05 - this.look.x * 0.22;
    this.group.position.y = -this.look.y * 0.12;
    this.group.rotation.y = -this.look.x * 0.06;
    const poses = this.poseAt(this.progress, time);
    const seg = Math.min(LAYOUTS.length - 0.001, this.progress * LAYOUTS.length);
    const idx = Math.floor(seg);
    const local = seg - idx;
    const t = smoothstep(0, 0.46, local);
    poses.forEach((pose, i) => {
      const mesh = this.cards[i].mesh;
      mesh.position.set(pose.x, pose.y, pose.z);
      mesh.rotation.set(pose.rx, pose.ry, pose.rz);
      const s = pose.s;
      mesh.scale.setScalar(s);
      const featured = this.cards[i].item.eventIndex === idx
        ? t
        : (this.cards[i].item.eventIndex === idx - 1 ? 1 - t : 0);
      let blur = Math.abs(pose.z - 1.05) / 3.1;
      blur += (1 - clamp(featured, 0, 1)) * 0.55;
      if (pose.z > 2.15) blur += 0.35;
      this.cards[i].mat.uniforms.blur.value = clamp(blur, 0, 1);
      mesh.renderOrder = pose.z;
      mesh.userData.sharp = featured > 0.62 && s > 0.7 && blur < 0.48;
    });
    this.renderer.render(this.scene, this.camera);
  }

  onClick(e) {
    if (document.getElementById('photo-modal').classList.contains('active')) return;
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.cards.map((c) => c.mesh), true);
    const hit = hits.find((h) => {
      const mesh = h.object.parent?.userData?.item ? h.object.parent : h.object;
      return mesh.userData.sharp;
    });
    if (!hit) return;
    const mesh = hit.object.userData.item ? hit.object : hit.object.parent;
    const item = mesh.userData.item;
    if (!item) return;
    if (item.video) gallery.openVideoModal(item.event);
    else gallery.openModal(item.photoIndex);
  }
}

class PhotoGallery {
  constructor() {
    this.modal = document.getElementById('photo-modal');
    this.modalImage = this.modal.querySelector('.modal-image');
    this.modalVideo = this.modal.querySelector('.modal-video');
    this.modalCaption = this.modal.querySelector('.modal-caption');
    this.photos = catalog.filter((item) => !item.video);
    this.currentIndex = 0;
    this.fillList();
    if (lite) this.fillFallback();
    this.modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.closeModal();
    });
    this.modal.querySelector('.modal-prev').addEventListener('click', () => this.navigate(-1));
    this.modal.querySelector('.modal-next').addEventListener('click', () => this.navigate(1));
    document.addEventListener('keydown', (e) => {
      if (!this.modal.classList.contains('active')) return;
      if (e.key === 'Escape') this.closeModal();
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.navigate(-1);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.navigate(1);
      }
    });
  }

  fillList() {
    const list = document.getElementById('eventIndex');
    PHOTO_EVENTS.forEach((event, i) => {
      const li = document.createElement('li');
      li.dataset.index = String(i);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = `<span>${event.name}</span><small>${event.note}</small>`;
      btn.addEventListener('click', () => {
        if (lite) {
          document.querySelectorAll('#eventFallback .event-block')[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          scrollToEvent(i);
        }
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
    setActiveEvent(0);
  }

  fillFallback() {
    const root = document.getElementById('eventFallback');
    PHOTO_EVENTS.forEach((event) => {
      const block = document.createElement('section');
      block.className = 'event-block';
      const head = document.createElement('h4');
      head.className = 'event-heading';
      head.innerHTML = `${event.name}<small>${event.note}</small>`;
      block.appendChild(head);
      const row = document.createElement('div');
      row.className = 'event-row';
      catalog.filter((item) => item.event === event.name).forEach((item) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card';
        card.innerHTML = `<img src="${item.src}" alt="${event.name}" loading="lazy">`;
        card.addEventListener('click', () => {
          if (item.video) this.openVideoModal(event.name);
          else this.openModal(item.photoIndex);
        });
        row.appendChild(card);
      });
      block.appendChild(row);
      root.appendChild(block);
    });
  }

  openModal(photoIndex) {
    const index = this.photos.findIndex((p) => p.photoIndex === photoIndex);
    if (index < 0) return;
    this.currentIndex = index;
    const photo = this.photos[index];
    this.modalVideo.pause();
    this.modalVideo.classList.remove('active');
    this.modalImage.src = photo.src;
    this.modalImage.alt = photo.event;
    this.modalImage.classList.add('active');
    this.modalCaption.textContent = photo.event;
    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  openVideoModal(title = '非正式客厅音乐会') {
    this.modalImage.classList.remove('active');
    this.modalVideo.src = `${BASE}assets/video/event.mp4`;
    this.modalVideo.classList.add('active');
    this.modalCaption.textContent = title;
    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.modalVideo.play().catch(() => {});
  }

  closeModal() {
    this.modal.classList.remove('active');
    this.modalVideo.pause();
    this.modalVideo.removeAttribute('src');
    this.modalVideo.classList.remove('active');
    this.modalImage.removeAttribute('src');
    this.modalImage.classList.remove('active');
    document.body.style.overflow = '';
  }

  navigate(direction) {
    if (!this.modalImage.classList.contains('active')) return;
    const photo = this.photos[this.currentIndex];
    let next = this.currentIndex + direction;
    const start = this.photos.findIndex((p) => p.photoIndex === photo.groupStart);
    const end = this.photos.findIndex((p) => p.photoIndex === photo.groupEnd);
    if (next < start) next = end;
    if (next > end) next = start;
    this.openModal(this.photos[next].photoIndex);
  }
}

function setActiveEvent(index) {
  document.querySelectorAll('#eventIndex li').forEach((li) => {
    li.classList.toggle('active', Number(li.dataset.index) === index);
  });
}

let gallery;

class ScrollManager {
  constructor() {
    this.screens = [...document.querySelectorAll('.screen')];
    this.currentScreen = 0;
    this.isScrolling = false;
    this.syncScreen = () => {
      let best = 0;
      let bestVis = 0;
      this.screens.forEach((screen, i) => {
        const r = screen.getBoundingClientRect();
        const vis = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
        if (vis > bestVis) {
          bestVis = vis;
          best = i;
        }
      });
      this.currentScreen = best;
      this.screens.forEach((screen, i) => screen.classList.toggle('is-in', i === best));
      const layer = this.screens[best]?.dataset.layer || '';
      const depth = layer === 'surface' ? 'surface'
        : layer === 'soil3' ? 'roots'
        : layer === 'soil4' ? 'clay'
        : layer.includes('bedrock') ? 'bedrock'
        : layer === 'underground' ? 'clay'
        : 'soil';
      document.querySelectorAll('#depth-rail span').forEach((el) => {
        el.classList.toggle('active', el.dataset.depth === depth);
      });
      const inPlate = this.screens[best]?.id === 'community';
      document.body.classList.toggle('in-plate', inPlate);
    };
    window.addEventListener('scroll', () => this.syncScreen(), { passive: true });
    this.syncScreen();
    this.bindKeys();
    this.bindWheel();
  }

  bindKeys() {
    document.addEventListener('keydown', (e) => {
      const modal = document.getElementById('photo-modal');
      const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      if (modal.classList.contains('active')) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ') e.preventDefault();
        return;
      }
      if (this.isScrolling) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Home') {
        e.preventDefault();
        this.scrollToScreen(0);
        return;
      }
      if (e.key === 'End') {
        e.preventDefault();
        this.scrollToScreen(this.screens.length - 1);
        return;
      }
      const dir = (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') ? 1 : -1;
      e.preventDefault();
      this.go(dir);
    });
  }

  go(dir) {
    const screen = this.screens[this.currentScreen];
    if (!lite && screen?.id === 'community') {
      const p = eventProgress();
      const shown = shownIndex(p);
      const settled = (shown + 0.72) / LAYOUTS.length;
      if (dir > 0) {
        if (p < settled - 0.03) this.jump(() => scrollToEvent(shown));
        else if (shown < LAYOUTS.length - 1) this.jump(() => scrollToEvent(shown + 1));
        else this.scrollToScreen(this.currentScreen + 1);
        return;
      }
      if (p > settled + 0.06) this.jump(() => scrollToEvent(shown));
      else if (shown > 0) this.jump(() => scrollToEvent(shown - 1));
      else this.scrollToScreen(this.currentScreen - 1);
      return;
    }
    if (lite && screen?.id === 'community') {
      const blocks = [...document.querySelectorAll('#eventFallback .event-block')];
      let current = 0;
      blocks.forEach((block, i) => {
        if (block.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
      });
      if (dir > 0 && current < blocks.length - 1) {
        this.jump(() => blocks[current + 1].scrollIntoView({ behavior: 'smooth', block: 'start' }));
        return;
      }
      if (dir < 0 && current > 0 && blocks[current].getBoundingClientRect().top < window.innerHeight * 0.2) {
        this.jump(() => blocks[current - 1].scrollIntoView({ behavior: 'smooth', block: 'start' }));
        return;
      }
    }
    this.scrollToScreen(this.currentScreen + dir);
  }

  jump(fn) {
    this.isScrolling = true;
    fn();
    setTimeout(() => {
      this.isScrolling = false;
      this.syncScreen();
    }, 900);
  }

  bindWheel() {
    let last = 0;
    window.addEventListener('wheel', (e) => {
      if (document.getElementById('photo-modal').classList.contains('active')) return;
      this.syncScreen();
      const screen = this.screens[this.currentScreen];
      if (!screen) return;
      if (!lite && screen.id === 'community') {
        const p = eventProgress();
        if ((e.deltaY > 0 && p < 0.985) || (e.deltaY < 0 && p > 0.015)) return;
      }
      const rect = screen.getBoundingClientRect();
      const goingDown = e.deltaY > 0;
      const atBottom = rect.bottom <= window.innerHeight + 28;
      const atTop = rect.top >= -28;
      if (goingDown && !atBottom) return;
      if (!goingDown && !atTop) return;
      const now = Date.now();
      if (now - last < 700 || Math.abs(e.deltaY) < 40) return;
      last = now;
      e.preventDefault();
      this.go(goingDown ? 1 : -1);
    }, { passive: false });
  }

  scrollToScreen(index) {
    const targetIndex = clamp(index, 0, this.screens.length - 1);
    const target = this.screens[targetIndex];
    const current = this.screens[this.currentScreen];
    if (!lite && target.id === 'community' && current?.id !== 'community') {
      const fromAbove = targetIndex > this.currentScreen;
      this.jump(() => scrollToEvent(fromAbove ? 0 : LAYOUTS.length - 1));
      this.currentScreen = targetIndex;
      return;
    }
    if (targetIndex === this.currentScreen) return;
    this.isScrolling = true;
    this.currentScreen = targetIndex;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      this.isScrolling = false;
      this.syncScreen();
    }, 900);
  }
}

class ParticleBurst {
  constructor() {
    this.container = document.getElementById('particleBurst');
    this.particles = [];
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.container.appendChild(this.canvas);
    this.colors = ['#c4a15a', '#6e8f45', '#c46a45', '#d6ee6a', '#e7b07a'];
    const closing = document.getElementById('closing');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !this.triggered) {
          this.triggered = true;
          this.trigger();
        }
      });
    }, { threshold: 0.45 });
    observer.observe(closing);
  }

  trigger() {
    for (let i = 0; i < 90; i++) {
      this.particles.push({
        x: window.innerWidth * 0.72,
        y: window.innerHeight * 0.42,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        life: 1,
        size: Math.random() * 2.4 + 0.6,
        color: this.colors[i % this.colors.length],
      });
    }
    this.animate();
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.life -= 0.016;
      if (p.life > 0) {
        this.ctx.globalAlpha = p.life;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        this.ctx.fill();
      }
    });
    this.ctx.globalAlpha = 1;
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.particles.length) requestAnimationFrame(() => this.animate());
  }
}

function hideLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  const progress = loadingScreen.querySelector('.loader-progress');
  let current = 0;
  const interval = setInterval(() => {
    current += 34;
    if (current >= 100) {
      current = 100;
      clearInterval(interval);
      loadingScreen.classList.add('hidden');
    }
    progress.style.width = `${current}%`;
  }, 40);
}

function init() {
  gallery = new PhotoGallery();
  new CustomCursor();
  new SectionScene();
  if (!lite) new EventStage();
  new ScrollManager();
  new ParticleBurst();
  if (document.readyState === 'complete') hideLoadingScreen();
  else window.addEventListener('load', () => hideLoadingScreen());
  window.addEventListener('resize', () => ScrollTrigger.refresh());
}

init();

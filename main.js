import './style.css';
import { gsap } from 'gsap';

const BASE = import.meta.env.BASE_URL;

const EVENTS = [
  { name: '胆小鬼之夜', note: '观影', layout: 'carousels' },
  { name: '非正式客厅音乐会', note: '客厅里的音乐会', layout: 'rings', video: true },
  { name: '紫定不凡', note: 'MBTI 紫人局', layout: 'rolls' },
  { name: '三口入定', note: '品茶局', layout: 'fields' },
  { name: '天黑请闭眼', note: '桌游', layout: 'reveals' },
  { name: '一些瞬间', note: '大合影', layout: 'trails' },
];

const PHOTOS = [
  '3733204327204f11b8cda22c31fceb98',
  'ee0e896cf3dbfde0e1403a121008016b',
  '179dc240d900c83a37d30bab82ce397d',
  '06682a9131301860049b5a9c46430993',
  '67ce0e4d3195844f97d252b67b712747',
  '026364834b2d84fcf8f6cb8f1646bfc8',
  '13cbd61bd88e0f0d613a2bc19a461fe4',
  'd39282fcdd9378e9dfd65a863a8929c2',
  '50db9dcedb3426367ece6424dec653bd',
  '346e08d383d606369bd6d500ca1f2984',
  'b712c5c9c4c93b4754fb766e0ad924de',
  '1ae7279dc06fe4588100ab120d521674',
  'ad51df84146755723ced0a9983ce98bf',
  '0219a19af7c94fc81231aa221c532f6d',
  'ea1846fec5de6ac97911ebebf99d9a5e',
  '4c9747e4a51714d9139a4eda114025e9',
  'c169c50bc06d8908f6a6b985cc870ef4',
  '089c55f21e75469362b341e7379e0667',
];

// 再加一场时，在 EVENTS 末尾追加 { name, note, layout, photos }。layout 用已有名字；photos 不写就用同名的 EVENT_PHOTOS。先不要放占位项。
const EVENT_START = 6;
const opcPage = () => EVENT_START + EVENTS.length;
const closePage = () => opcPage() + 1;
const lastPage = () => closePage();
const isEventPage = (index) => index >= EVENT_START && index < opcPage();

const lite = window.matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)').matches
  || new URLSearchParams(location.search).has('lite');
if (lite) document.body.classList.add('lite');

const srcOf = (id) => `${BASE}assets/photos/${id}.webp`;
const POSTER = `${BASE}assets/video/poster.webp`;
const VIDEO = `${BASE}assets/video/event.mp4`;
const CROPS = ['50% 18%', '50% 50%', '50% 82%', '28% 40%', '72% 46%', '38% 72%'];

const EVENT_PHOTOS = {
  carousels: [srcOf('3733204327204f11b8cda22c31fceb98'), srcOf('ee0e896cf3dbfde0e1403a121008016b')],
  rings: [POSTER],
  rolls: [srcOf('67ce0e4d3195844f97d252b67b712747'), srcOf('026364834b2d84fcf8f6cb8f1646bfc8')],
  fields: [
    srcOf('d39282fcdd9378e9dfd65a863a8929c2'),
    srcOf('50db9dcedb3426367ece6424dec653bd'),
    srcOf('346e08d383d606369bd6d500ca1f2984'),
    srcOf('13cbd61bd88e0f0d613a2bc19a461fe4'),
    srcOf('b712c5c9c4c93b4754fb766e0ad924de'),
  ],
  reveals: [srcOf('ea1846fec5de6ac97911ebebf99d9a5e')],
  trails: [
    srcOf('c169c50bc06d8908f6a6b985cc870ef4'),
    srcOf('4c9747e4a51714d9139a4eda114025e9'),
    srcOf('089c55f21e75469362b341e7379e0667'),
  ],
};

const SHOP_PHOTOS = [
  srcOf('4c9747e4a51714d9139a4eda114025e9'),
  srcOf('06682a9131301860049b5a9c46430993'),
  srcOf('c169c50bc06d8908f6a6b985cc870ef4'),
  srcOf('089c55f21e75469362b341e7379e0667'),
  srcOf('50db9dcedb3426367ece6424dec653bd'),
  srcOf('346e08d383d606369bd6d500ca1f2984'),
  srcOf('d39282fcdd9378e9dfd65a863a8929c2'),
  srcOf('13cbd61bd88e0f0d613a2bc19a461fe4'),
  srcOf('b712c5c9c4c93b4754fb766e0ad924de'),
  srcOf('ad51df84146755723ced0a9983ce98bf'),
  srcOf('1ae7279dc06fe4588100ab120d521674'),
  srcOf('0219a19af7c94fc81231aa221c532f6d'),
];
const AI_PHOTOS = [
  'assets/portfolio/crops/web-quietlab.webp',
  'assets/portfolio/crops/web-aetherion.webp',
  'assets/portfolio/crops/web-nature.webp',
  'assets/portfolio/crops/yingshi.webp',
  'assets/portfolio/crops/feishu.webp',
  'assets/portfolio/page-3.jpg',
  'assets/portfolio/page-4.jpg',
].map((file) => `${BASE}${file}`);
const HALL_PHOTOS = [
  srcOf('3733204327204f11b8cda22c31fceb98'),
  srcOf('ee0e896cf3dbfde0e1403a121008016b'),
  srcOf('179dc240d900c83a37d30bab82ce397d'),
  srcOf('06682a9131301860049b5a9c46430993'),
  POSTER,
];
const OPC_PHOTOS = [
  srcOf('3733204327204f11b8cda22c31fceb98'),
  POSTER,
  srcOf('67ce0e4d3195844f97d252b67b712747'),
  srcOf('13cbd61bd88e0f0d613a2bc19a461fe4'),
  srcOf('ea1846fec5de6ac97911ebebf99d9a5e'),
  srcOf('c169c50bc06d8908f6a6b985cc870ef4'),
];
const AVATAR = `${BASE}assets/photos/avatar-anime.jpg`;
const POSTER_CAFE = `${BASE}assets/photos/yuefang-poster-v3.jpg`;
[AVATAR, POSTER_CAFE].forEach((src) => {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
});
// Unsplash License: https://unsplash.com/license — photo-1604328698692-f76ea9498e76
const COWORK = `${BASE}assets/photos/cowork.jpg`;
const IDENT_SETS = [[AVATAR], [], AI_PHOTOS, HALL_PHOTOS];

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fract(n) { return n - Math.floor(n); }
function rand(i, s) { return fract(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }

class Spring {
  constructor(v = 0) { this.x = v; this.v = 0; this.target = v; }
  set(v) { this.x = this.target = v; this.v = 0; }
  step(dt) {
    const k = 100;
    const d = 15;
    this.v += (-k * (this.x - this.target) - d * this.v) * dt;
    this.x += this.v * dt;
    return this.x;
  }
}

const KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 'w', 'h', 'blur', 'radius', 'opacity', 'ghost'];

function makeCard(parent, photo, video) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'card';
  if (video) el.dataset.video = '1';
  const ghost = document.createElement('img');
  ghost.className = 'ghost';
  ghost.alt = '';
  ghost.src = photo;
  const face = document.createElement('img');
  face.className = 'face';
  face.alt = '';
  face.src = photo;
  el.append(ghost, face);
  parent.append(el);
  const springs = {};
  KEYS.forEach((k) => { springs[k] = new Spring(k === 'opacity' ? 1 : 0); });
  return { el, ghost, face, springs, photo, video: !!video, ready: false };
}

function paintPhotos(cards, list, videoIndex = -1) {
  cards.forEach((card, i) => {
    const src = list[i % list.length];
    const crop = CROPS[Math.floor(i / list.length) % CROPS.length];
    const showVideo = i === videoIndex;
    card.el.dataset.video = showVideo ? '1' : '0';
    card.face.src = showVideo ? POSTER : src;
    card.ghost.src = showVideo ? POSTER : src;
    card.face.style.objectPosition = crop;
    card.ghost.style.objectPosition = crop;
  });
}

function applyCard(card, dt, snap) {
  const s = card.springs;
  const val = {};
  KEYS.forEach((k) => {
    if (snap || !card.ready) s[k].set(s[k].target);
    else s[k].step(dt);
    val[k] = s[k].x;
  });
  card.ready = true;
  const el = card.el;
  el.style.width = `${Math.max(0, val.w)}px`;
  el.style.height = `${Math.max(0, val.h)}px`;
  el.style.borderRadius = `${val.radius}px`;
  el.style.opacity = String(clamp(val.opacity, 0, 1));
  el.style.filter = val.blur > 0.4 ? `blur(${val.blur}px)` : 'none';
  el.style.zIndex = String(1000 + Math.round(val.z));
  const parX = lite ? 0 : pointer.x * 14;
  const parY = lite ? 0 : pointer.y * 8;
  el.style.transform = `translate3d(${val.x + parX}px, ${val.y + parY}px, ${val.z}px) translate(-50%, -50%) rotateX(${val.rx - pointer.y * 4}deg) rotateY(${val.ry + pointer.x * 5}deg) rotateZ(${val.rz}deg)`;
  card.ghost.style.transform = `translate3d(${val.ghost}px, 0, 0)`;
  card.ghost.style.opacity = Math.abs(val.ghost) > 2 ? String(Math.min(0.62, Math.abs(val.ghost) / 48)) : '0';
  el.style.pointerEvents = val.opacity < 0.15 || val.w < 24 ? 'none' : 'auto';
}

function aim(card, pose) {
  KEYS.forEach((k) => { card.springs[k].target = pose[k] ?? 0; });
}

const hidden = (x = 0, y = 0) => ({
  x, y, z: -600, rx: 0, ry: 0, rz: 0, w: 36, h: 52, blur: 0, radius: 8, opacity: 0, ghost: 0,
});

function heroPose(i, n, time, progress) {
  const count = Math.round(20 + progress * 12);
  if (i >= count) return hidden();
  const a = (i / count) * Math.PI * 2 + time * 0.62;
  const ringX = 500 + progress * 380;
  const ringY = 330 + progress * 200;
  const x = Math.sin(a) * ringX;
  const y = Math.cos(a) * ringY;
  const z = Math.cos(a) * 50;
  const moving = Math.abs(Math.cos(a));
  const streak = moving > 0.38;
  return {
    x,
    y,
    z,
    rx: Math.cos(a) * 7,
    ry: Math.sin(a) * -12,
    rz: Math.sin(a) * 16,
    w: 172,
    h: 236,
    blur: streak ? 4 + (moving - 0.38) * 22 : 0,
    radius: 5,
    opacity: 1,
    ghost: streak ? Math.cos(a) * (26 + moving * 34) : 0,
  };
}

function stageBox() {
  return { w: window.innerWidth * 0.46, h: window.innerHeight * 0.9 };
}

function orbitPose(i, time) {
  if (i >= 12) return hidden();
  const a = (i / 12) * Math.PI * 2 + time * 0.18;
  const rx = window.innerWidth * 0.36;
  const ry = window.innerHeight * 0.4;
  return {
    x: Math.cos(a) * rx,
    y: Math.sin(a) * ry,
    z: 20,
    rx: 0,
    ry: Math.sin(a) * 8,
    rz: 0,
    w: 108,
    h: 146,
    blur: 0,
    radius: 8,
    opacity: 1,
    ghost: 0,
  };
}

function beatPose(i, time) {
  if (i >= 6) return hidden();
  return {
    x: (i - 2.5) * 150,
    y: window.innerHeight * 0.36 + Math.sin(time * 0.8 + i) * 6,
    z: 12,
    rx: 0,
    ry: 0,
    rz: (i - 2.5) * 3,
    w: 108,
    h: 144,
    blur: 0,
    radius: 8,
    opacity: 1,
    ghost: 0,
  };
}

function layoutPose(name, i, n, time) {
  const box = stageBox();
  if (name === 'carousels') {
    const nArc = 9;
    if (i >= nArc) return hidden(0, 640);
    const u = fract(i / nArc + time * 0.04);
    const arc = u - 0.5;
    return {
      x: arc * box.w * 0.86,
      y: arc * arc * 560 - 90,
      z: 30 + (0.5 - Math.abs(arc)) * 90,
      rx: 0,
      ry: 0,
      rz: arc * -26,
      w: 158,
      h: 214,
      blur: 0,
      radius: 6,
      opacity: 1,
      ghost: 0,
    };
  }
  if (name === 'rings') {
    if (i >= 16) return hidden(0, 520);
    const t = (i / 16) * Math.PI * 2 + time * 0.22;
    return {
      x: Math.cos(t) * 230,
      y: Math.sin(t) * 230,
      z: i === 0 ? 40 : 0,
      rx: 0, ry: 0,
      rz: t * (180 / Math.PI) + 90,
      w: i === 0 ? 132 : 108,
      h: i === 0 ? 176 : 146,
      blur: 0, radius: 6, opacity: 1, ghost: 0,
    };
  }
  if (name === 'rolls') {
    if (i >= 4) return hidden((i % 2 ? 1 : -1) * 900, (rand(i, 3) - 0.5) * 400);
    const cardH = Math.round(Math.min(box.h * 0.34, 300));
    const cardW = Math.round(Math.min(box.w * 0.78, cardH * 1.72));
    const pitch = cardH + 20;
    const off = box.h / 2 + cardH / 2 + 24;
    const period = 3.2;
    const phase = time / period;
    const step = Math.floor(phase);
    const local = phase - step;
    const u = local > 0.64 ? (local - 0.64) / 0.36 : 0;
    const ease = u * u * (3 - 2 * u);
    const slot = ((i - (step % 4)) % 4 + 4) % 4;
    let y;
    if (slot === 0) y = -pitch / 2 - ease * pitch;
    else if (slot === 1) y = pitch / 2 - ease * pitch;
    else if (slot === 2) y = off - ease * (off - pitch / 2);
    else y = -off - ease * pitch;
    return {
      x: box.w * 0.04, y, z: 40 - slot,
      rx: 0, ry: 0, rz: 0,
      w: cardW, h: cardH, blur: 0, radius: 24,
      opacity: 1, ghost: 0,
    };
  }
  if (name === 'fields') {
    const count = 5;
    if (i >= count) return hidden((i % 2 ? 1 : -1) * (window.innerWidth * 0.72), ((i % 7) - 3) * 80);
    const slots = [
      [-0.5, -1],
      [0.5, -1],
      [-0.5, 0],
      [0.5, 0],
      [0, 1],
    ];
    const [col, row] = slots[i];
    const gapY = 20;
    const cardH = Math.round((window.innerHeight - 176 - gapY * 2) / 3);
    const cardW = Math.round(cardH * 0.75);
    const gapX = Math.round(Math.max(18, cardW * 0.12));
    return {
      x: col * (cardW + gapX) + window.innerWidth * 0.03,
      y: row * (cardH + gapY) + Math.sin(time * 0.55 + i) * 4,
      z: 20 - row * 4,
      rx: 0,
      ry: 0,
      rz: 0,
      w: cardW,
      h: cardH,
      blur: 0,
      radius: 16,
      opacity: 1,
      ghost: 0,
    };
  }
  if (name === 'reveals') {
    if (i > 2) return hidden(900, 0);
    const cardH = Math.round(Math.min(window.innerHeight * 0.62, 620));
    const cardW = Math.round(cardH * 0.76);
    const local = (time % 2.4) / 2.4;
    const u = local > 0.42 ? Math.min(1, (local - 0.42) / 0.38) : 0;
    const ease = u * u * (3 - 2 * u);
    if (i === 0) {
      return {
        x: 24, y: 8, z: 30, rx: 0, ry: 0, rz: 0,
        w: cardW, h: cardH, blur: 0, radius: 16, opacity: 1, ghost: 0,
      };
    }
    const cover = i === 1;
    return {
      x: 16 - (i - 1) * 14,
      y: cover ? 8 - ease * 180 : 20,
      z: cover ? 80 : 50,
      rx: 0, ry: 0, rz: 0,
      w: cardW, h: cardH, blur: 0, radius: 16,
      opacity: cover ? Math.max(0, 1 - ease * 1.8) : 1,
      ghost: 0,
    };
  }
  if (name === 'trails') {
  if (i >= 12) return hidden(box.w, (rand(i, 4) - 0.5) * box.h);
  const t = fract(i / 12 + time * 0.045);
  const x = (-0.42 + t * 1.05) * box.w;
  const y = Math.sin(t * Math.PI * 2) * box.h * 0.38;
  const near = 1 - t;
  return {
    x, y, z: near * 160,
    rx: 0, ry: 0, rz: Math.cos(t * Math.PI * 2) * 8,
    w: 96 + near * 150,
    h: 132 + near * 188,
    blur: t > 0.86 ? 3 : 0,
    radius: 8,
    opacity: 1,
    ghost: 0,
  };
  }
  return sparePose(i);
}

function sparePose(i) {
  const count = 6;
  if (i >= count) return hidden((i % 2 ? 1 : -1) * window.innerWidth * 0.7, ((i % 5) - 2) * 40);
  const col = i % 3;
  const row = Math.floor(i / 3);
  const cardH = Math.round(Math.min(window.innerHeight * 0.28, 260));
  const cardW = Math.round(cardH * 0.75);
  return {
    x: (col - 1) * (cardW + 18) + window.innerWidth * 0.03,
    y: (row - 0.5) * (cardH + 18),
    z: 24 - row * 8,
    rx: 0,
    ry: 0,
    rz: 0,
    w: cardW,
    h: cardH,
    blur: 0,
    radius: 14,
    opacity: 1,
    ghost: 0,
  };
}

const WORKS = [
  'assets/portfolio/crops/web-quietlab.webp',
  'assets/portfolio/crops/web-aetherion.webp',
  'assets/portfolio/crops/web-nature.webp',
  'assets/portfolio/crops/yingshi.webp',
  'assets/portfolio/crops/feishu.webp',
  'assets/portfolio/crops/avatar.webp',
];

const ID_LOOK = [
  { rx: -22, ry: 28, rz: -8, gapX: 104, gapY: 78, skew: 14, lift: 12, depth: 14 },
  { rx: -12, ry: 40, rz: -14, gapX: 96, gapY: 86, skew: 6, lift: 16, depth: 18 },
  { rx: -28, ry: 16, rz: 6, gapX: 112, gapY: 90, skew: 16, lift: 8, depth: 10 },
  { rx: -8, ry: 34, rz: -18, gapX: 100, gapY: 72, skew: 10, lift: 14, depth: 16 },
];

function gridPose(i, time, look, count, cols) {
  if (i >= count) return hidden(0, 700);
  const col = i % cols;
  const row = Math.floor(i / cols);
  return {
    x: (col - (cols - 1) / 2) * look.gapX + row * look.skew - 36,
    y: (row - 2.2) * look.gapY - col * look.lift + Math.sin(time * 0.65 + i * 0.45) * 9,
    z: (col - row) * look.depth,
    rx: look.rx,
    ry: look.ry,
    rz: look.rz,
    w: 112,
    h: 156,
    blur: 0,
    radius: 8,
    opacity: 1,
    ghost: 0,
  };
}

function closePose(i, time) {
  if (i >= 6) return hidden();
  const wobble = Math.sin(time * 0.8 + i) * 3;
  return {
    x: (rand(i, 1) - 0.5) * 160,
    y: -250 + (rand(i, 2) - 0.5) * 36 + wobble,
    z: 20 + i * 4,
    rx: (rand(i, 4) - 0.5) * 8,
    ry: (rand(i, 5) - 0.5) * 10,
    rz: (rand(i, 3) - 0.5) * 22,
    w: 92 + rand(i, 6) * 28,
    h: 122 + rand(i, 7) * 24,
    blur: 0,
    radius: 8,
    opacity: 1,
    ghost: 0,
  };
}

const pointer = { x: 0, y: 0 };
const flyStage = document.getElementById('fly');
const heroStage = document.getElementById('hero-stage');
const commStage = document.getElementById('community-stage');
const identStage = document.getElementById('ident-stage');
const opcStage = document.getElementById('opc-stage');
const closeStage = document.getElementById('close-stage');
const HERO_N = 32;
const COMM_N = 84;
const IDENT_N = 30;
const OPC_N = 24;
const CLOSE_N = 14;

const flyCards = lite ? [] : Array.from({ length: COMM_N }, (_, i) => makeCard(flyStage, OPC_PHOTOS[i % OPC_PHOTOS.length], i === 0));
const heroCards = [];
const commCards = flyCards;
const identCards = [];
const opcCards = [];
const closeCards = [];

let active = 0;
let prev = 0;
let switchedAt = 0;
let heroProgress = 0;
let page = -1;
let booted = false;

function shiftX(pose, dx) {
  pose.x += dx;
  return pose;
}

function pagePose(i, time, since) {
  if (page <= 0) return heroPose(i, COMM_N, time, 0.2);
  if (page === 1 || page === 2) return hidden((i % 2 ? 1 : -1) * 980, (i - 20) * 24);
  if (page === 3) return orbitPose(i, time);
  if (page === 4) return hidden((i % 2 ? 1 : -1) * 1100, -200);
  if (page === 5) return beatPose(i, time);
  if (isEventPage(page)) {
    const delay = i * 0.012;
    const name = since < delay ? EVENTS[prev].layout : EVENTS[active].layout;
    return shiftX(layoutPose(name, i, COMM_N, time), window.innerWidth * 0.22);
  }
  if (page === opcPage()) return hidden(0, 720);
  return closePose(i, time);
}

function pagePhotos(index) {
  if (index <= 0 || index === 5 || index === closePage()) return OPC_PHOTOS;
  if (index === 2) return SHOP_PHOTOS;
  if (index === 3) return AI_PHOTOS;
  if (isEventPage(index)) {
    const event = EVENTS[index - EVENT_START];
    return event.photos || EVENT_PHOTOS[event.layout] || [];
  }
  return [];
}

function setLayout(index) {
  const next = clamp(index, 0, EVENTS.length - 1);
  if (next === active && switchedAt) return;
  prev = active;
  active = next;
  switchedAt = performance.now();
  document.querySelectorAll('#menu li').forEach((li, i) => li.classList.toggle('active', i === active));
  const event = EVENTS[active];
  paintPhotos(commCards, EVENT_PHOTOS[event.layout], event.video ? 0 : -1);
}

function heroScroll() {
  const hero = document.getElementById('hero');
  const travel = hero.offsetHeight - window.innerHeight;
  heroProgress = clamp((window.scrollY - hero.offsetTop) / Math.max(1, travel), 0, 1);
  const shift = heroProgress * 70;
  const title = document.querySelector('.hero-left');
  if (!lite) title.style.transform = `translateY(calc(-50% - ${shift}vh))`;
  const fade = String(clamp(1 - heroProgress * 1.35, 0, 1));
  title.style.opacity = fade;
  document.querySelector('.hero-tags').style.opacity = fade;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.032, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  if (!lite) {
    const since = (now - switchedAt) / 1000;
    flyCards.forEach((card, i) => {
      const pose = pagePose(i, time, since);
      if (isEventPage(page) && EVENTS[active].layout === 'rolls' && Math.abs(pose.y - card.springs.y.x) > 240) {
        card.springs.y.set(pose.y);
      }
      aim(card, pose);
      applyCard(card, dt, false);
    });
  }
  requestAnimationFrame(frame);
}

function openLightbox(card) {
  const box = document.getElementById('lightbox');
  const img = box.querySelector('img');
  const video = box.querySelector('video');
  box.hidden = false;
  if (card.el.dataset.video === '1') {
    box.classList.add('show-video');
    img.removeAttribute('src');
    video.src = VIDEO;
    video.play().catch(() => {});
  } else {
    box.classList.remove('show-video');
    video.pause();
    video.removeAttribute('src');
    img.src = card.face.src;
  }
}

function closeLightbox() {
  const box = document.getElementById('lightbox');
  const video = box.querySelector('video');
  box.hidden = true;
  box.classList.remove('show-video');
  video.pause();
  video.removeAttribute('src');
}

function bindClicks(cards) {
  cards.forEach((card) => card.el.addEventListener('click', () => openLightbox(card)));
}

function buildMenu() {
  const menu = document.getElementById('menu');
  EVENTS.forEach((event, i) => {
    const li = document.createElement('li');
    if (i === 0) li.classList.add('active');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.label = event.name;
    btn.textContent = event.name;
    const go = () => showPage(EVENT_START + i);
    btn.addEventListener('mouseenter', go);
    btn.addEventListener('focus', go);
    btn.addEventListener('click', go);
    li.append(btn);
    menu.append(li);
  });
}

function paintMenu() {
  document.querySelectorAll('#menu li').forEach((li, i) => {
    li.classList.toggle('active', i === active);
    const btn = li.querySelector('button');
    btn.textContent = i === active ? `→ ${btn.dataset.label}` : btn.dataset.label;
  });
}

const _set = setLayout;
setLayout = (index) => { _set(index); paintMenu(); };

const INTEREST = {
  art: {
    kicker: '美术生',
    images: ['art-1.jpg', 'art-2.jpg', 'art-3.jpg'],
  },
  rap: {
    kicker: '说唱爱好者',
    images: ['rap-stage.jpg'],
  },
  podcast: {
    kicker: '播客主',
    title: '穷开心与富内耗',
    images: ['podcast-cover.jpg'],
  },
  game: {
    kicker: '游戏',
    videos: [
      { src: 'game-1.mp4', poster: 'game-1-poster.jpg' },
      { src: 'game-2.mp4', poster: 'game-2-poster.jpg' },
    ],
  },
};

let interestKind = '';
let interestIndex = 0;
let interestFocus = null;
let interestScroll = 0;

function interestUrl(file) {
  return `${BASE}interest/${file}`;
}

function interestBox() {
  return document.getElementById('interest-box');
}

function pauseInterestMedia() {
  interestBox().querySelectorAll('video').forEach((video) => {
    video.pause();
  });
}

function renderInterest() {
  const box = interestBox();
  const data = INTEREST[interestKind];
  const kicker = document.getElementById('interest-kicker');
  const heading = document.getElementById('interest-heading');
  const stage = box.querySelector('.interest-stage');
  const pager = box.querySelector('.interest-pager');
  pauseInterestMedia();
  kicker.textContent = data.kicker;
  heading.textContent = data.title || '';
  stage.replaceChildren();
  if (data.videos) {
    pager.hidden = true;
    const grid = document.createElement('div');
    grid.className = 'interest-videos';
    data.videos.forEach((item) => {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.poster = interestUrl(item.poster);
      video.src = interestUrl(item.src);
      grid.append(video);
    });
    stage.append(grid);
    return;
  }
  const images = data.images;
  const many = images.length > 1;
  pager.hidden = !many;
  if (many) {
    interestIndex = Math.max(0, Math.min(images.length - 1, interestIndex));
    pager.querySelector('[data-dir="-1"]').disabled = interestIndex === 0;
    pager.querySelector('[data-dir="1"]').disabled = interestIndex === images.length - 1;
    pager.querySelector('.interest-count').textContent = `${interestIndex + 1} / ${images.length}`;
  }
  const img = document.createElement('img');
  img.src = interestUrl(images[many ? interestIndex : 0]);
  img.alt = data.title || data.kicker;
  stage.append(img);
}

function openInterest(kind, opener) {
  interestKind = kind;
  interestIndex = 0;
  interestFocus = opener || document.activeElement;
  interestScroll = window.scrollY;
  const box = interestBox();
  box.hidden = false;
  document.body.classList.add('interest-lock');
  renderInterest();
  box.querySelector('.interest-close').focus();
}

function closeInterest() {
  const box = interestBox();
  if (box.hidden) return;
  pauseInterestMedia();
  box.hidden = true;
  document.body.classList.remove('interest-lock');
  window.scrollTo(0, interestScroll);
  if (interestFocus && interestFocus.focus) interestFocus.focus();
}

function stepInterest(dir) {
  if (interestKind !== 'art') return;
  interestIndex += dir;
  renderInterest();
}

function bindInterest(root) {
  if (!root) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const button = root.querySelector('.portrait-hit');
  const tags = root.querySelector('.interest-tags');
  const hint = root.querySelector('.portrait-hint');
  let opened = false;
  let busy = false;

  const showTags = (animate) => {
    tags.hidden = false;
    const nodes = [...tags.querySelectorAll('.interest-tag')];
    if (!animate) {
      gsap.set(nodes, { y: 0, opacity: 1, rotation: 0 });
      return;
    }
    const spins = [-7, 5, -4, 6];
    const rests = [-3, 2, -2, 3];
    gsap.fromTo(nodes, {
      y: root.classList.contains('lite-portrait') ? -28 : -64,
      opacity: 0,
      rotation: (index) => spins[index],
    }, {
      y: 0,
      opacity: 1,
      rotation: (index) => rests[index],
      duration: 0.92,
      stagger: 0.07,
      ease: 'bounce.out',
    });
  };

  const finishOpen = () => {
    root.classList.remove('jolt', 'jolt-soft');
    if (opened) return;
    opened = true;
    button.classList.add('used');
    if (hint) hint.hidden = true;
    showTags(!reduce);
    busy = false;
  };

  if (reduce) {
    button.classList.add('used');
    if (hint) hint.hidden = true;
    root.classList.add('interest-held');
    showTags(false);
    opened = true;
  }

  button.addEventListener('click', () => {
    if (reduce || busy) return;
    root.classList.add('interest-held');
    if (!opened) {
      busy = true;
      root.classList.add('jolt');
      const done = (event) => {
        if (event && event.target !== root && event.target !== button) return;
        if (event && event.animationName && !String(event.animationName).includes('snow-jolt')) return;
        root.removeEventListener('animationend', done);
        finishOpen();
      };
      root.addEventListener('animationend', done);
      window.setTimeout(() => {
        root.removeEventListener('animationend', done);
        finishOpen();
      }, 900);
      return;
    }
    root.classList.remove('jolt-soft');
    void root.offsetWidth;
    root.classList.add('jolt-soft');
    window.setTimeout(() => root.classList.remove('jolt-soft'), 500);
  });

  tags.querySelectorAll('.interest-tag').forEach((tag) => {
    tag.addEventListener('click', (event) => {
      event.stopPropagation();
      openInterest(tag.dataset.interest, tag);
    });
  });
}

function buildFallback() {
  const hero = document.getElementById('hero-fallback');
  const grid = document.createElement('div');
  grid.className = 'fallback-grid';
  HALL_PHOTOS.slice(0, 4).forEach((src) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    grid.append(img);
  });
  hero.append(grid);
  const root = document.getElementById('event-fallback');
  EVENTS.forEach((event) => {
    const block = document.createElement('section');
    block.className = 'event-block';
    block.innerHTML = `<h3>${event.name}</h3><p>${event.note}</p>`;
    const row = document.createElement('div');
    row.className = 'fallback-grid';
    if (event.video) {
      const v = document.createElement('video');
      v.src = VIDEO;
      v.poster = POSTER;
      v.controls = true;
      v.playsInline = true;
      row.append(v);
    }
    EVENT_PHOTOS[event.layout].forEach((src) => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = event.name;
      row.append(img);
    });
    block.append(row);
    root.append(block);
  });
  const identRoot = document.getElementById('ident-fallback');
  [
    ['应届毕业大学生', '2026 年毕业于湖南涉外经济学院，环境 / 园林景观设计专业。'],
    ['创业者', '23 岁，在长沙创业，运营阅方咖啡。'],
    ['AI 深度使用者', 'AI 电影级网页交互设计、AI Agent / Vibe Coding 玩家、飞书多维表格重度用户。日常工作伙伴主要是一群 AI 队友。'],
    ['人才会客厅主理人', '长沙人才会客厅（湖南国际商务中心），阅方运营团队运营主理人。'],
  ].forEach(([title, text], i) => {
    const block = document.createElement('section');
    block.className = 'ident-block';
    block.innerHTML = `<h2>${title}</h2><p>${text}</p>`;
    if (i === 0) {
      const clone = document.getElementById('interest-portrait').cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.add('lite-portrait');
      clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      block.append(clone);
      bindInterest(clone);
    } else if (i === 1) {
      block.append(document.querySelector('.side-poster').cloneNode(true));
    } else {
      const row = document.createElement('div');
      row.className = 'fallback-grid';
      IDENT_SETS[i].slice(0, 4).forEach((src) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = title;
        row.append(img);
      });
      block.append(row);
    }
    identRoot.append(block);
  });
  document.getElementById('opc-fallback').innerHTML = '<h2>2027<br>阅见OPC社区</h2><p>基于人才会客厅，和阅见社群结合。不只是工作，也把吃喝玩乐带进去。现在先把社群做起来，社区明年落地。</p>';
  document.getElementById('close-fallback').innerHTML = '<h2>一起玩点真的</h2><p>见天地、见众生、见自己</p><p><a href="mailto:tan490050@gmail.com">tan490050@gmail.com</a></p>';
  if (lite) {
    const opc = document.getElementById('opc');
    opc.style.backgroundImage = `linear-gradient(180deg, rgba(17,17,17,.28), rgba(17,17,17,.78)), url("${COWORK}")`;
  }
}

function splitLines() {
  document.querySelectorAll('[data-split]').forEach((el) => {
    const chars = [...el.textContent];
    el.textContent = '';
    chars.forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.style.display = 'inline-block';
      s.style.filter = 'blur(18px)';
      s.style.opacity = '0';
      el.append(s);
      const fromRight = chars.length - 1 - i;
      gsap.to(s, {
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.62,
        delay: 0.12 + fromRight * 0.058,
        ease: 'power3.out',
      });
    });
  });
}

function introBlocking() {
  const intro = document.getElementById('intro');
  return intro && !intro.classList.contains('out');
}

function finishBoot(animateHero) {
  const loader = document.getElementById('loader');
  if (loader) loader.style.display = 'none';
  booted = true;
  if (animateHero) document.querySelectorAll('#hero [data-split]').forEach((el) => revealChars(el));
}

const RUB_AT = 37 / 12;
const RESUME_AT = 50 / 12;
const RUB_CHANGES = 6;

function bootIntro() {
  const intro = document.getElementById('intro');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skip = new URLSearchParams(location.search).has('nointro');
  if (!intro || reduce || skip) {
    if (intro) intro.remove();
    finishBoot(!reduce);
    return;
  }

  const loader = document.getElementById('loader');
  if (loader) loader.style.display = 'none';
  const video = document.getElementById('intro-video');
  const startBtn = document.getElementById('intro-start');
  const skipBtn = document.getElementById('intro-skip');
  const rub = document.getElementById('intro-rub');
  const rubFrame = document.getElementById('intro-rub-frame');
  const rubA = document.getElementById('intro-rub-a');
  const rubB = document.getElementById('intro-rub-b');
  const hint = document.getElementById('intro-rub-hint');
  const dots = [...rub.querySelectorAll('i')];
  let started = false;
  let stallTimer = 0;
  let lastTime = 0;
  let lastAdvance = 0;
  let phase = 'idle';
  let rubDone = false;
  let rubChanges = 0;
  let rubDir = 0;
  let rubAnchor = null;
  let idleX = null;
  let nudgeTimer = 0;
  let advanceTimer = 0;
  let audioCtx = null;
  let audioReady = null;
  let squeakBuffers = [];
  let bedBuffer = null;
  let bedSource = null;

  const clearIdle = () => {
    clearTimeout(nudgeTimer);
    clearTimeout(advanceTimer);
    hint.classList.remove('nudge');
  };

  const stopBed = () => {
    if (!bedSource) return;
    try { bedSource.stop(); } catch (err) { /* already stopped */ }
    bedSource = null;
  };

  const closeIntro = () => {
    if (!intro || intro.classList.contains('out')) return;
    phase = 'done';
    clearInterval(stallTimer);
    clearIdle();
    stopBed();
    window.removeEventListener('pointermove', onRubPointer);
    video.pause();
    intro.classList.add('out');
    finishBoot(false);
    setTimeout(() => intro.remove(), 650);
    window.removeEventListener('keydown', onKey);
  };

  const armStall = () => {
    lastTime = video.currentTime;
    lastAdvance = performance.now();
    clearInterval(stallTimer);
    stallTimer = setInterval(() => {
      if (phase === 'rub' || video.ended || intro.classList.contains('out')) return;
      if (video.currentTime > lastTime + 0.05) {
        lastTime = video.currentTime;
        lastAdvance = performance.now();
        return;
      }
      if (performance.now() - lastAdvance > 4000) closeIntro();
    }, 250);
  };

  const ensureAudio = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  };

  const prepareAudio = () => {
    const ctx = ensureAudio();
    if (!ctx || audioReady) return audioReady;
    const urls = [...Array(6)].map((_, i) => `${BASE}assets/video/squeak-${i}.wav`).concat(`${BASE}assets/video/rub-bed.wav`);
    audioReady = Promise.all(urls.map(async (url) => {
      const raw = await fetch(url).then((res) => res.arrayBuffer());
      return ctx.decodeAudioData(raw);
    })).then((buffers) => {
      squeakBuffers = buffers.slice(0, 6);
      bedBuffer = buffers[6];
    }).catch(() => {});
    return audioReady;
  };

  const playSqueak = (index) => {
    const ctx = ensureAudio();
    const buffer = squeakBuffers[Math.min(index, squeakBuffers.length - 1)];
    if (!ctx || !buffer) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = 0.7;
    source.connect(gain).connect(ctx.destination);
    source.start();
  };

  const startBed = () => {
    const ctx = ensureAudio();
    if (!ctx || !bedBuffer || bedSource) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = bedBuffer;
    source.loop = true;
    gain.gain.value = 0.18;
    source.connect(gain).connect(ctx.destination);
    source.start();
    bedSource = source;
  };

  const showPose = (dir) => {
    const right = dir > 0;
    rubA.classList.toggle('on', !right);
    rubB.classList.toggle('on', right);
  };

  const paintDots = () => {
    const cycles = Math.floor(rubChanges / 2);
    dots.forEach((dot, i) => dot.classList.toggle('on', i < cycles));
    rub.dataset.changes = String(rubChanges);
    rub.dataset.cycles = String(cycles);
  };

  const armIdle = () => {
    clearIdle();
    nudgeTimer = setTimeout(() => {
      if (phase === 'rub') hint.classList.add('nudge');
    }, 8000);
    advanceTimer = setTimeout(() => {
      if (phase === 'rub') resumeAfterRub();
    }, 20000);
  };

  const resumeAfterRub = () => {
    if (phase !== 'rub') return;
    phase = 'resume';
    rubDone = true;
    clearIdle();
    stopBed();
    window.removeEventListener('pointermove', onRubPointer);
    paintDots();
    const go = () => {
      if (phase !== 'resume') return;
      phase = 'play';
      rub.hidden = true;
      const pending = video.play();
      if (pending && pending.catch) pending.catch(() => closeIntro());
      armStall();
    };
    video.addEventListener('seeked', go, { once: true });
    const failsafe = setTimeout(go, 700);
    video.addEventListener('seeked', () => clearTimeout(failsafe), { once: true });
    try { video.currentTime = RESUME_AT; } catch (err) { clearTimeout(failsafe); go(); }
  };

  const enterRub = () => {
    if (phase !== 'play' || rubDone) return;
    phase = 'rub';
    clearInterval(stallTimer);
    video.pause();
    showPose(0);
    rubFrame.style.transform = 'translateX(0px)';
    rub.hidden = false;
    paintDots();
    armIdle();
    const ready = prepareAudio();
    if (ready && ready.then) ready.then(() => { if (phase === 'rub') startBed(); });
    else startBed();
    window.addEventListener('pointermove', onRubPointer);
  };

  const onRubPointer = (event) => {
    if (phase !== 'rub') return;
    if (event.target.closest && event.target.closest('#intro-skip')) return;
    const x = event.clientX;
    const shift = Math.max(-7, Math.min(7, (x / intro.clientWidth - 0.5) * 14));
    rubFrame.style.transform = `translateX(${shift.toFixed(2)}px)`;
    if (idleX == null || Math.abs(x - idleX) > 12) {
      idleX = x;
      armIdle();
    }
    if (rubAnchor == null) {
      rubAnchor = x;
      return;
    }
    const dx = x - rubAnchor;
    const limit = Math.max(40, intro.clientWidth * 0.04);
    let next = 0;
    if (dx >= limit) next = 1;
    else if (dx <= -limit) next = -1;
    else return;
    if (next === rubDir) {
      rubAnchor = x;
      return;
    }
    rubDir = next;
    rubAnchor = x;
    rubChanges += 1;
    showPose(next);
    playSqueak(rubChanges - 1);
    paintDots();
    armIdle();
    if (rubChanges >= RUB_CHANGES) resumeAfterRub();
  };

  const watchPlay = () => {
    if (phase !== 'play' || rubDone || intro.classList.contains('out')) return;
    if (video.currentTime >= RUB_AT) enterRub();
    else requestAnimationFrame(watchPlay);
  };

  const begin = () => {
    if (started || intro.classList.contains('out')) return;
    started = true;
    startBtn.hidden = true;
    prepareAudio();
    try { video.currentTime = 0; } catch (err) { /* seek before metadata is ready */ }
    video.muted = false;
    const pending = video.play();
    const stuck = setTimeout(() => {
      if (!intro.classList.contains('out') && phase !== 'rub' && video.paused && !video.ended) closeIntro();
    }, 4000);
    const startedOk = () => {
      clearTimeout(stuck);
      phase = 'play';
      armStall();
      watchPlay();
    };
    if (pending && pending.then) pending.then(startedOk).catch(() => { clearTimeout(stuck); closeIntro(); });
    else startedOk();
  };

  const onKey = (event) => {
    if (!introBlocking()) return;
    if (event.key === 'Tab') return;
    event.preventDefault();
    event.stopPropagation();
    begin();
  };

  video.addEventListener('ended', closeIntro);
  video.addEventListener('error', closeIntro);
  video.addEventListener('timeupdate', () => {
    if (phase === 'play' && !rubDone && video.currentTime >= RUB_AT) enterRub();
  });
  skipBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    closeIntro();
  });
  intro.addEventListener('pointerdown', (event) => {
    if (event.target.closest('#intro-skip')) return;
    if (phase === 'rub') {
      rubAnchor = event.clientX;
      return;
    }
    begin();
  });
  window.addEventListener('keydown', onKey);
  [rubA, rubB].forEach((img) => { if (!img.complete) img.loading = 'eager'; });
  video.load();
}

function identityIndex() {
  const el = document.getElementById('identities');
  const travel = Math.max(1, el.offsetHeight - window.innerHeight);
  const p = clamp((window.scrollY - el.offsetTop) / travel, 0, 0.9999);
  return Math.min(3, Math.floor(p * 4));
}

function revealChars(el) {
  const raw = el.dataset.raw || el.innerHTML;
  el.dataset.raw = raw;
  el.innerHTML = '';
  raw.split(/<br\s*\/?>/i).forEach((part, pi) => {
    if (pi) el.append(document.createElement('br'));
    [...part].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.style.display = 'inline-block';
      s.style.filter = 'blur(14px)';
      s.style.opacity = '0';
      el.append(s);
      gsap.to(s, {
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.45,
        delay: 0.04 + (part.length - 1 - i) * 0.042,
        ease: 'power3.out',
      });
    });
  });
}

function pageFromScroll() {
  const y = window.scrollY + window.innerHeight * 0.35;
  const ident = document.getElementById('identities');
  const comm = document.getElementById('community');
  const opc = document.getElementById('opc');
  const close = document.getElementById('close');
  if (y < ident.offsetTop) return 0;
  if (y < comm.offsetTop) return 1 + identityIndex();
  if (y < opc.offsetTop) return EVENT_START + active;
  if (y < close.offsetTop) return opcPage();
  return closePage();
}

function sectionIdFor(index) {
  if (index <= 0) return 'hero';
  if (index >= 1 && index <= 4) return 'identities';
  if (index === 5) return 'beat';
  if (isEventPage(index)) return 'community';
  if (index === opcPage()) return 'opc';
  return 'close';
}

function backdropName(index) {
  if (index === 4) return 'photo-hall';
  if (index === opcPage()) return 'photo-opc';
  if (isEventPage(index)) return 'dark';
  return 'light';
}

function showPage(index) {
  if (lite) {
    document.getElementById(sectionIdFor(clamp(index, 0, lastPage())))?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const next = clamp(index, 0, lastPage());
  if (next === page) return;
  page = next;
  document.querySelectorAll('main > section').forEach((section) => section.classList.remove('on'));
  const ident = document.getElementById('identities');
  ident.classList.remove('lay-left', 'lay-right', 'lay-orbit', 'lay-bleed');
  document.getElementById(sectionIdFor(page)).classList.add('on');
  const backdrop = document.getElementById('backdrop');
  backdrop.className = backdropName(page);
  const hallShot = `${BASE}assets/photos/179dc240d900c83a37d30bab82ce397d.webp`;
  if (page === 4) backdrop.style.backgroundImage = `linear-gradient(90deg, rgba(17,17,17,.84), rgba(17,17,17,.28) 68%), url("${hallShot}")`;
  else if (page === opcPage()) backdrop.style.backgroundImage = `linear-gradient(180deg, rgba(17,17,17,.62), rgba(17,17,17,0) 22%), linear-gradient(100deg, rgba(17,17,17,.84) 0%, rgba(17,17,17,.5) 34%, rgba(17,17,17,.16) 68%), url("${COWORK}")`;
  else backdrop.style.backgroundImage = '';
  document.body.classList.toggle('dark', page === 4 || isEventPage(page) || page === opcPage());
  if (page >= 1 && page <= 4) {
    ident.classList.add(['lay-left', 'lay-right', 'lay-orbit', 'lay-bleed'][page - 1]);
    document.querySelectorAll('.ident-panel').forEach((panel, i) => panel.classList.toggle('show', i === page - 1));
    const title = document.querySelector(`.ident-panel[data-i="${page - 1}"] h2`);
    if (title) revealChars(title);
  }
  if (isEventPage(page)) {
    const ev = page - EVENT_START;
    if (ev !== active || !switchedAt) {
      prev = active;
      active = ev;
      switchedAt = performance.now();
    }
    paintMenu();
  }
  const photos = pagePhotos(page);
  const videoOn = isEventPage(page) && EVENTS[page - EVENT_START].video;
  if (photos.length) paintPhotos(flyCards, photos, videoOn ? 0 : -1);
  if (page === 0 && booted) document.querySelectorAll('#hero [data-split]').forEach((el) => revealChars(el));
  if (page === 5) revealChars(document.querySelector('#beat h2'));
  if (page === opcPage()) revealChars(document.querySelector('#opc h2'));
  if (page === closePage()) revealChars(document.getElementById('close-title'));
}

function bindPaging() {
  let lock = 0;
  const step = (dir) => {
    const now = performance.now();
    if (now < lock) return;
    lock = now + 680;
    showPage(page + dir);
  };
  window.addEventListener('wheel', (e) => {
    if (introBlocking()) { e.preventDefault(); return; }
    if (!document.getElementById('lightbox').hidden || !interestBox().hidden) { e.preventDefault(); return; }
    if (lite) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) < 16) return;
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (introBlocking()) return;
    const box = document.getElementById('lightbox');
    const interest = interestBox();
    if (!interest.hidden) {
      if (e.key === 'Escape') closeInterest();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (interestKind === 'art') stepInterest(e.key === 'ArrowRight' ? 1 : -1);
        e.preventDefault();
      }
      if (e.key === 'Tab') {
        const nodes = [...interest.querySelectorAll('button, video, a[href]')].filter((el) => !el.disabled && !el.closest('[hidden]'));
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (first && e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (last && !e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (!box.hidden) {
      if (e.key === 'Escape') closeLightbox();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
    e.preventDefault();
    const down = e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ';
    step(down ? 1 : -1);
  });
}

document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox').addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') closeLightbox();
});
interestBox().addEventListener('click', (event) => {
  if (event.target.id === 'interest-box') closeInterest();
});
interestBox().querySelector('.interest-close').addEventListener('click', closeInterest);
interestBox().querySelector('.interest-pager').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  stepInterest(Number(button.dataset.dir));
});

buildMenu();
paintMenu();
buildFallback();
bindInterest(document.getElementById('interest-portrait'));
bindClicks(heroCards);
bindClicks(commCards);
bindClicks(identCards);
bindClicks(opcCards);
bindClicks(closeCards);
showPage(0);
bindPaging();
const PAGE_LINKS = { '#hero': 0, '#identities': 1, '#community': EVENT_START, '#opc': opcPage(), '#close': closePage() };
document.querySelectorAll('.nav a, .pill-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (lite) return;
    const href = link.getAttribute('href');
    if (!(href in PAGE_LINKS)) return;
    event.preventDefault();
    showPage(PAGE_LINKS[href]);
  });
});
const cursor = document.getElementById('cursor');
window.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX / window.innerWidth - 0.5;
  pointer.y = event.clientY / window.innerHeight - 0.5;
  cursor.style.left = `${event.clientX}px`;
  cursor.style.top = `${event.clientY}px`;
  cursor.classList.toggle('hot', event.target.closest('.card, .side-poster, .portrait-hit, .interest-tag, #interest-box button'));
  const tilt = document.querySelector('.side-tilt');
  if (tilt) {
    tilt.style.setProperty('--px', pointer.x.toFixed(3));
    tilt.style.setProperty('--py', pointer.y.toFixed(3));
  }
});
bootIntro();
window.addEventListener('scroll', heroScroll, { passive: true });
heroScroll();
requestAnimationFrame(frame);

window.__setLayout = (index) => showPage(EVENT_START + index);
window.__showPage = showPage;
window.__layout = () => active;

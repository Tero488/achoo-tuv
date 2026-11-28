import './style.css';
import { gsap } from 'gsap';

const BASE = import.meta.env.BASE_URL;

const EVENTS = [
  { name: '胆小鬼之夜', note: '观影', layout: 'carousels' },
  { name: '非正式客厅音乐会', note: '客厅里的音乐会', layout: 'rings', video: true },
  { name: '紫定不凡', note: 'MBTI 紫人局', layout: 'rolls' },
  { name: '三口入定', note: '品茶局', layout: 'fields' },
  { name: '今晚必须拼完', note: '拼图桌游', layout: 'reveals' },
  { name: '合影税已缴', note: '大合影', layout: 'trails' },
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

const lite = window.matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)').matches
  || new URLSearchParams(location.search).has('lite');
if (lite) document.body.classList.add('lite');

const srcOf = (id) => `${BASE}assets/photos/${id}.webp`;
const POSTER = `${BASE}assets/video/poster.webp`;
const VIDEO = `${BASE}assets/video/event.mp4`;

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
  return { el, ghost, springs, photo, video: !!video, ready: false };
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
  el.style.transform = `translate3d(${val.x}px, ${val.y}px, ${val.z}px) translate(-50%, -50%) rotateX(${val.rx}deg) rotateY(${val.ry}deg) rotateZ(${val.rz}deg)`;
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
  const count = Math.round(16 + progress * 16);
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
  const r = commStage.getBoundingClientRect();
  return { w: r.width || 720, h: r.height || 900 };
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
      z: 100 - Math.abs(arc) * 40,
      rx: 0,
      ry: arc * 14,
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
    const sx = rand(i, 1);
    const sy = rand(i, 2);
    const sz = rand(i, 3);
    const cluster = i < 8;
    const drift = Math.sin(time * 0.28 + i) * 5;
    const far = !cluster;
    const speck = far && i % 5 !== 0;
    const w = cluster ? 96 + sx * 64 : speck ? 9 + sz * 16 : 26 + sz * 22;
    return {
      x: (cluster ? (sx - 0.42) * box.w * 0.28 : (-1.05 + sx * 1.52) * box.w) + drift,
      y: cluster ? (sy - 0.5) * box.h * 0.38 : (sy - 0.5) * box.h * 0.94,
      z: cluster ? 160 + sz * 30 : -40 - sz * 260,
      rx: (sy - 0.5) * 6,
      ry: (sx - 0.5) * 8,
      rz: (sx - 0.5) * (cluster ? 7 : 18),
      w,
      h: w * (cluster ? 1.32 : 1.38),
      blur: cluster ? 0 : speck ? 3 + sz * 4 : 2,
      radius: cluster ? 7 : 2,
      opacity: 1,
      ghost: 0,
    };
  }
  if (name === 'reveals') {
    if (i > 2) return hidden(900, 0);
    if (i === 0) {
      return {
        x: 24, y: 8, z: 30, rx: 0, ry: 0, rz: 0,
        w: 520, h: 680, blur: 0, radius: 16, opacity: 1, ghost: 0,
      };
    }
    const local = (time % 2.2) / 2.2;
    const cover = i === 1;
    const lift = cover && local > 0.45 ? ((local - 0.45) / 0.55) * 760 : 0;
    return {
      x: 16 - (i - 1) * 18,
      y: i === 2 ? 18 : -lift,
      z: cover ? 80 : 55,
      rx: 0, ry: 0, rz: 0,
      w: 520, h: 680, blur: 0, radius: 16,
      opacity: cover && local > 0.45 ? 1 - (local - 0.45) * 0.3 : 1,
      ghost: 0,
    };
  }
  if (i >= 12) return hidden(box.w, (rand(i, 4) - 0.5) * box.h);
  const t = fract(i / 12 + time * 0.045);
  const x = (-0.42 + t * 1.05) * box.w;
  const y = Math.sin(t * Math.PI * 2) * box.h * 0.3;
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

const heroStage = document.getElementById('hero-stage');
const commStage = document.getElementById('community-stage');
const HERO_N = 32;
const COMM_N = 84;

const heroCards = Array.from({ length: HERO_N }, (_, i) => makeCard(heroStage, srcOf(PHOTOS[i % PHOTOS.length]), false));
const commCards = Array.from({ length: COMM_N }, (_, i) => {
  const video = i === 0;
  return makeCard(commStage, video ? POSTER : srcOf(PHOTOS[i % PHOTOS.length]), video);
});

let active = 0;
let prev = 0;
let switchedAt = 0;
let heroProgress = 0;

function setLayout(index) {
  const next = clamp(index, 0, EVENTS.length - 1);
  if (next === active) return;
  prev = active;
  active = next;
  switchedAt = performance.now();
  document.querySelectorAll('#menu li').forEach((li, i) => li.classList.toggle('active', i === active));
}

function heroScroll() {
  const hero = document.getElementById('hero');
  const travel = hero.offsetHeight - window.innerHeight;
  heroProgress = clamp((window.scrollY - hero.offsetTop) / Math.max(1, travel), 0, 1);
  const shift = heroProgress * 70;
  document.querySelector('.hero-left').style.transform = `translateY(calc(-50% - ${shift}vh))`;
  document.querySelector('.hero-right').style.transform = `translateY(calc(-50% - ${shift}vh))`;
  const fade = String(clamp(1 - heroProgress * 1.35, 0, 1));
  document.querySelector('.hero-left').style.opacity = fade;
  document.querySelector('.hero-right').style.opacity = fade;
  document.querySelector('.hero-tags').style.opacity = fade;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.032, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  if (!lite) {
    heroCards.forEach((card, i) => {
      aim(card, heroPose(i, HERO_N, time, heroProgress));
      applyCard(card, dt, false);
    });
    const since = (now - switchedAt) / 1000;
    commCards.forEach((card, i) => {
      const delay = i * 0.02;
      const name = since < delay ? EVENTS[prev].layout : EVENTS[active].layout;
      const pose = layoutPose(name, i, COMM_N, time);
      if (name === 'rolls' && Math.abs(pose.y - card.springs.y.x) > 240) card.springs.y.set(pose.y);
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
  if (card.video) {
    box.classList.add('show-video');
    img.removeAttribute('src');
    video.src = VIDEO;
    video.play().catch(() => {});
  } else {
    box.classList.remove('show-video');
    video.pause();
    video.removeAttribute('src');
    img.src = card.photo;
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
    btn.addEventListener('mouseenter', () => setLayout(i));
    btn.addEventListener('focus', () => setLayout(i));
    btn.addEventListener('click', () => setLayout(i));
    li.append(btn);
    menu.append(li);
  });
}

function paintMenu() {
  document.querySelectorAll('#menu li').forEach((li, i) => {
    const btn = li.querySelector('button');
    btn.textContent = i === active ? `→ ${btn.dataset.label}` : btn.dataset.label;
  });
}

const _set = setLayout;
setLayout = (index) => { _set(index); paintMenu(); };

function buildFallback() {
  const hero = document.getElementById('hero-fallback');
  const grid = document.createElement('div');
  grid.className = 'fallback-grid';
  PHOTOS.slice(0, 6).forEach((id) => {
    const img = document.createElement('img');
    img.src = srcOf(id);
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
    PHOTOS.slice(0, 4).forEach((id) => {
      const img = document.createElement('img');
      img.src = srcOf(id);
      img.alt = event.name;
      row.append(img);
    });
    block.append(row);
    root.append(block);
  });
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

function bootLoader() {
  const loader = document.getElementById('loader');
  const count = loader.querySelector('.loader-count');
  let n = 0;
  const timer = setInterval(() => {
    n += 17;
    if (n >= 100) {
      n = 100;
      clearInterval(timer);
      loader.classList.add('out');
      setTimeout(() => { loader.style.display = 'none'; }, 420);
      splitLines();
    }
    count.textContent = String(n);
  }, 30);
}

function bindPaging() {
  let lock = 0;
  const community = document.getElementById('community');
  const inCommunity = () => {
    const r = community.getBoundingClientRect();
    return r.top < window.innerHeight * 0.45 && r.bottom > window.innerHeight * 0.55;
  };
  window.addEventListener('wheel', (e) => {
    if (!document.getElementById('lightbox').hidden) return;
    if (!inCommunity()) return;
    e.preventDefault();
    const now = performance.now();
    if (now < lock || Math.abs(e.deltaY) < 16) return;
    lock = now + 420;
    setLayout(active + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  document.addEventListener('keydown', (e) => {
    const box = document.getElementById('lightbox');
    if (!box.hidden) {
      if (e.key === 'Escape') closeLightbox();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) return;
    e.preventDefault();
    const down = e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ';
    if (inCommunity()) setLayout(active + (down ? 1 : -1));
    else if (down) community.scrollIntoView({ behavior: 'smooth' });
    else document.getElementById('hero').scrollIntoView({ behavior: 'smooth' });
  });
}

document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox').addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') closeLightbox();
});

buildMenu();
paintMenu();
buildFallback();
bindClicks(heroCards);
bindClicks(commCards);
bindPaging();
bootLoader();
window.addEventListener('scroll', heroScroll, { passive: true });
heroScroll();
requestAnimationFrame(frame);

window.__setLayout = setLayout;
window.__layout = () => active;

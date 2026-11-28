/**
 * 啊湫 TuV 个人演讲网站
 * 主题：景观建筑 × AI 科幻 — 从土地长出AI
 * 地层下潜交互系统
 */

import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
  enableWebGL: true,
  enableCustomCursor: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  performanceMode: false,
};

// ============================================
// PHOTO EVENT MAPPING
// ============================================

// Sorted by looking at each photo. Names marked 自拟 are not in the brief.
const PHOTO_EVENTS = [
  {
    name: '胆小鬼之夜',
    note: '观影',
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
    video: true,
  },
  {
    name: '紫定不凡',
    note: 'MBTI 紫人局',
    photos: [
      '67ce0e4d3195844f97d252b67b712747',
      '026364834b2d84fcf8f6cb8f1646bfc8',
    ],
  },
  {
    name: '三口入定',
    note: '品茶局',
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
    photos: ['ea1846fec5de6ac97911ebebf99d9a5e'],
  },
  {
    name: '合影税已缴',
    note: '大合影',
    photos: [
      '4c9747e4a51714d9139a4eda114025e9',
      'c169c50bc06d8908f6a6b985cc870ef4',
      '089c55f21e75469362b341e7379e0667',
    ],
  },
];

// WebGL Detection
function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
}

const hasWebGL = detectWebGL();
if (!hasWebGL) {
  document.body.classList.add('no-webgl');
  CONFIG.enableWebGL = false;
}

// ============================================
// CUSTOM CURSOR WITH LEAF TRAIL
// ============================================

class CustomCursor {
  constructor() {
    if (!CONFIG.enableCustomCursor) {
      document.body.style.cursor = 'auto';
      return;
    }

    this.cursor = document.getElementById('custom-cursor');
    this.trailCanvas = document.getElementById('cursor-trail');
    this.ctx = this.trailCanvas.getContext('2d');
    
    this.cursorPos = { x: 0, y: 0 };
    this.targetPos = { x: 0, y: 0 };
    this.trail = [];
    this.maxTrailLength = 14;
    
    this.init();
  }

  init() {
    this.trailCanvas.width = window.innerWidth;
    this.trailCanvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      this.trailCanvas.width = window.innerWidth;
      this.trailCanvas.height = window.innerHeight;
    });

    document.addEventListener('mousemove', (e) => {
      this.targetPos.x = e.clientX;
      this.targetPos.y = e.clientY;
      
      this.trail.push({
        x: e.clientX,
        y: e.clientY,
        life: 1.0
      });
      
      if (this.trail.length > this.maxTrailLength) {
        this.trail.shift();
      }
    });

    document.addEventListener('mousedown', () => {
      this.cursor.style.width = '6px';
      this.cursor.style.height = '6px';
    });

    document.addEventListener('mouseup', () => {
      this.cursor.style.width = '10px';
      this.cursor.style.height = '10px';
    });

    this.animate();
  }

  animate() {
    this.cursorPos.x += (this.targetPos.x - this.cursorPos.x) * 0.2;
    this.cursorPos.y += (this.targetPos.y - this.cursorPos.y) * 0.2;

    this.cursor.style.left = `${this.cursorPos.x}px`;
    this.cursor.style.top = `${this.cursorPos.y}px`;

    // Draw trail (contour dots fading)
    this.ctx.clearRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);
    
    this.trail.forEach((point) => {
      point.life -= 0.045;
      
      if (point.life > 0) {
        const size = 1.4 * point.life;
        this.ctx.fillStyle = `rgba(231, 225, 214, ${point.life * 0.55})`;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
        this.ctx.fill();
      }
    });
    
    this.trail = this.trail.filter(p => p.life > 0);

    requestAnimationFrame(() => this.animate());
  }
}

// ============================================
// 3D SCENE WITH PLANT HERO
// ============================================

class ThreeScene {
  constructor() {
    if (!CONFIG.enableWebGL) return;

    this.canvas = document.getElementById('webgl-canvas');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.plantHero = null;
    this.terrain = null;
    this.mousePos = { x: 0, y: 0 };
    this.targetMousePos = { x: 0, y: 0 };
    this.time = 0;
    this.scrollProgress = 0;
    this.clicks = 0;

    this.init();
  }

  init() {
    this.setupScene();
    this.createTerrain();
    this.createPlantHero();
    this.setupLights();
    this.setupEventListeners();
    this.animate();
  }

  setupScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x070706, 0.028);

    this.camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.camera.position.set(0, 14, 24);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: window.devicePixelRatio < 2,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
  }

  heightAt(x, z) {
    return Math.sin(x * 0.11) * Math.cos(z * 0.08) * 1.6
      + Math.sin(x * 0.035 + z * 0.04) * 0.9;
  }

  createTerrain() {
    const size = 46;
    const seg = 42;
    const step = size / seg;
    const origin = -size / 2;
    const sample = (ix, iz) => this.heightAt(origin + ix * step, origin + iz * step);
    const lines = [];

    for (let level = -2.2; level <= 2.2; level += 0.38) {
      for (let iz = 0; iz < seg; iz++) {
        for (let ix = 0; ix < seg; ix++) {
          const x0 = origin + ix * step;
          const z0 = origin + iz * step;
          const c = [
            sample(ix, iz) - level,
            sample(ix + 1, iz) - level,
            sample(ix + 1, iz + 1) - level,
            sample(ix, iz + 1) - level,
          ];
          const corners = [
            [x0, z0],
            [x0 + step, z0],
            [x0 + step, z0 + step],
            [x0, z0 + step],
          ];
          const pts = [];
          for (let e = 0; e < 4; e++) {
            const a = c[e];
            const b = c[(e + 1) % 4];
            if (a * b < 0) {
              const t = a / (a - b);
              const p0 = corners[e];
              const p1 = corners[(e + 1) % 4];
              pts.push([p0[0] + (p1[0] - p0[0]) * t, level, p0[1] + (p1[1] - p0[1]) * t]);
            }
          }
          if (pts.length >= 2) {
            lines.push(...pts[0], ...pts[1]);
            if (pts.length === 4) lines.push(...pts[2], ...pts[3]);
          }
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const contours = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({
      color: 0xcfc6b6,
      transparent: true,
      opacity: 0.38,
    }));
    contours.position.y = 8;
    this.land = new THREE.Group();
    this.land.add(contours);

    const dustCount = 2800;
    const dust = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const x = (Math.random() - 0.5) * size;
      const z = (Math.random() - 0.5) * size;
      dust[i * 3] = x;
      dust[i * 3 + 1] = this.heightAt(x, z);
      dust[i * 3 + 2] = z;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
    const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0xb7b1a4,
      size: 1.35,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.45,
    }));
    dustPoints.position.y = 8;
    this.land.add(dustPoints);

    const strataColors = ['#3d342b', '#2c241d', '#241c17', '#1a1512', '#100e0c'];
    strataColors.forEach((hex, i) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = hex;
      ctx.fillRect(0, 0, 256, 128);
      for (let n = 0; n < 1800; n++) {
        const g = 30 + Math.random() * 50;
        ctx.fillStyle = `rgba(${g}, ${g - 8}, ${g - 16}, 0.22)`;
        ctx.fillRect(Math.random() * 256, Math.random() * 128, 2, 1);
      }
      ctx.strokeStyle = 'rgba(20, 14, 10, 0.55)';
      ctx.lineWidth = 1;
      for (let n = 0; n < 5; n++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 256, 0);
        ctx.bezierCurveTo(80, 30, 160, 80, Math.random() * 256, 128);
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 1);
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(34, 1.15, 14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 })
      );
      slab.position.set(0, 5.2 - i * 3.1, -1);
      this.land.add(slab);
    });

    this.scene.add(this.land);
  }

  createPlantHero() {
    const group = new THREE.Group();
    const verts = [];
    const grow = (x, y, z, yaw, pitch, depth, len) => {
      if (depth < 0) return;
      const dx = Math.cos(pitch) * Math.sin(yaw) * len;
      const dy = Math.sin(pitch) * len;
      const dz = Math.cos(pitch) * Math.cos(yaw) * len;
      verts.push(x, y, z, x + dx, y + dy, z + dz);
      grow(x + dx, y + dy, z + dz, yaw + 0.55, pitch - 0.42, depth - 1, len * 0.72);
      grow(x + dx, y + dy, z + dz, yaw - 0.62, pitch - 0.28, depth - 1, len * 0.66);
    };
    grow(0, 0, 0, 0.15, 1.2, 5, 1.7);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    group.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0xe7e1d6,
      transparent: true,
      opacity: 0.8,
    })));

    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 3.2;
      positions[i * 3 + 1] = 3.2 + Math.random() * 2.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    group.add(new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0xc6e36a,
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.55,
    })));

    group.position.set(7.5, 8, 0);
    this.plantHero = group;
    this.scene.add(group);
  }

  setupLights() {
    this.scene.add(new THREE.AmbientLight(0xc8c2b4, 0.35));
    const rim = new THREE.DirectionalLight(0xf0ebe2, 1.1);
    rim.position.set(-8, 18, 10);
    this.scene.add(rim);
    const fill = new THREE.PointLight(0x8d9a78, 0.35, 40);
    fill.position.set(6, 10, 6);
    this.scene.add(fill);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onResize());
    
    document.addEventListener('mousemove', (e) => {
      this.targetMousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.targetMousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // Easter egg: click to make plant dance
    document.addEventListener('click', () => {
      if (!this.plantHero || this.blooming) return;
      this.blooming = true;
      gsap.to(this.plantHero.rotation, {
        y: this.plantHero.rotation.y + 0.7,
        duration: 2.4,
        ease: 'power3.out',
        onComplete: () => { this.blooming = false; },
      });
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  update(scrollProgress) {
    this.time += 0.01;
    this.scrollProgress = scrollProgress;

    // Smooth mouse following
    this.mousePos.x += (this.targetMousePos.x - this.mousePos.x) * 0.1;
    this.mousePos.y += (this.targetMousePos.y - this.mousePos.y) * 0.1;

    if (this.plantHero && !this.blooming) {
      const aim = this.mousePos.x * 0.35;
      this.plantHero.rotation.y += (aim - this.plantHero.rotation.y) * 0.04;
      const breath = 1 + Math.sin(this.time * 0.7) * 0.018;
      this.plantHero.scale.set(breath, breath, breath);
    }
    if (this.land) this.land.rotation.y = Math.sin(this.time * 0.08) * 0.08;

    const fogA = new THREE.Color(0x121614);
    const fogB = new THREE.Color(0x070706);
    if (this.scene.fog) this.scene.fog.color.copy(fogA).lerp(fogB, scrollProgress);

    const targetY = 14 - scrollProgress * 30;
    const targetZ = 24 - scrollProgress * 8;
    const targetX = this.mousePos.x * 1.4;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.018;
    this.camera.position.z += (targetZ - this.camera.position.z) * 0.018;
    this.camera.position.x += (targetX - this.camera.position.x) * 0.018;
    this.camera.lookAt(this.mousePos.x * 1.5, this.camera.position.y - 3.5, 0);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    const scrollY = window.pageYOffset;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const scrollProgress = Math.min(scrollY / maxScroll, 1);
    
    this.update(scrollProgress);
    this.renderer.render(this.scene, this.camera);
  }
}

// ============================================
// PHOTO GALLERY
// ============================================

class PhotoGallery {
  constructor() {
    this.container = document.getElementById('photoGallery');
    this.modal = document.getElementById('photo-modal');
    this.modalImage = this.modal.querySelector('.modal-image');
    this.modalVideo = this.modal.querySelector('.modal-video');
    this.modalCaption = this.modal.querySelector('.modal-caption');
    this.closeBtn = this.modal.querySelector('.modal-close');
    this.prevBtn = this.modal.querySelector('.modal-prev');
    this.nextBtn = this.modal.querySelector('.modal-next');
    
    this.photos = [];
    this.currentIndex = 0;
    
    this.init();
  }

  init() {
    this.loadPhotos();
    this.setupModal();
  }

  loadPhotos() {
    PHOTO_EVENTS.forEach((event) => {
      const block = document.createElement('section');
      block.className = 'event-block';
      const start = this.photos.length;

      const head = document.createElement('h4');
      head.className = 'event-heading';
      head.innerHTML = `${event.name}<small>${event.note}</small>`;
      block.appendChild(head);

      const row = document.createElement('div');
      row.className = 'event-row';

      (event.photos || []).forEach((id) => {
        const photo = {
          id,
          event: event.name,
          src: `${import.meta.env.BASE_URL}assets/photos/${id}.webp`,
          groupStart: start,
        };
        const index = this.photos.length;
        this.photos.push(photo);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card';
        card.innerHTML = `
          <img src="${photo.src}" alt="${event.name}" loading="lazy">
          <div class="photo-overlay"><span class="event-name">${event.name}</span></div>
        `;
        card.addEventListener('click', () => this.openModal(index));
        row.appendChild(card);
      });

      if (event.video) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card video-card';
        card.innerHTML = `
          <img src="${import.meta.env.BASE_URL}assets/video/poster.webp" alt="${event.name}">
          <div class="photo-overlay"><span class="event-name">${event.name}</span><span class="play-mark">播放</span></div>
        `;
        card.addEventListener('click', () => this.openVideoModal(event.name));
        row.appendChild(card);
      }

      const groupEnd = this.photos.length - 1;
      for (let i = start; i < this.photos.length; i++) {
        this.photos[i].groupStart = start;
        this.photos[i].groupEnd = groupEnd;
      }

      block.appendChild(row);
      this.container.appendChild(block);
    });
  }

  setupModal() {
    this.closeBtn.addEventListener('click', () => this.closeModal());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.closeModal();
    });
    
    this.prevBtn.addEventListener('click', () => this.navigate(-1));
    this.nextBtn.addEventListener('click', () => this.navigate(1));
    
    document.addEventListener('keydown', (e) => {
      if (!this.modal.classList.contains('active')) return;
      
      if (e.key === 'Escape') this.closeModal();
      if (e.key === 'ArrowLeft') this.navigate(-1);
      if (e.key === 'ArrowRight') this.navigate(1);
    });
  }

  openModal(index) {
    this.currentIndex = index;
    const photo = this.photos[index];
    
    this.modalImage.src = photo.src;
    this.modalImage.alt = photo.event;
    this.modalCaption.textContent = photo.event;
    
    this.modalImage.classList.add('active');
    this.modalVideo.classList.remove('active');
    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  openVideoModal(title = '非正式客厅音乐会') {
    this.modalVideo.src = `${import.meta.env.BASE_URL}assets/video/event.mp4`;
    this.modalCaption.textContent = title;
    
    this.modalVideo.classList.add('active');
    this.modalImage.classList.remove('active');
    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    this.modalVideo.play().catch(() => {});
  }

  closeModal() {
    this.modal.classList.remove('active');
    this.modalVideo.pause();
    this.modalVideo.src = '';
    this.modalImage.src = '';
    this.modalImage.classList.remove('active');
    this.modalVideo.classList.remove('active');
    document.body.style.overflow = '';
  }

  navigate(direction) {
    if (this.modalVideo.classList.contains('active')) return;
    const photo = this.photos[this.currentIndex];
    let next = this.currentIndex + direction;
    if (next < photo.groupStart) next = photo.groupEnd;
    if (next > photo.groupEnd) next = photo.groupStart;
    this.openModal(next);
  }
}

// ============================================
// SCROLL MANAGEMENT
// ============================================

class ScrollManager {
  constructor() {
    this.screens = document.querySelectorAll('.screen');
    this.currentScreen = 0;
    this.isScrolling = false;

    this.init();
  }

  init() {
    this.setupIntersectionObserver();
    this.setupKeyboardNavigation();
    this.setupSmoothScroll();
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
        : layer === 'underground' ? 'underground'
        : layer.includes('bedrock') ? 'bedrock'
        : 'soil';
      document.querySelectorAll('#depth-rail span').forEach((el) => {
        el.classList.toggle('active', el.dataset.depth === depth);
      });
    };
    window.addEventListener('scroll', () => this.syncScreen(), { passive: true });
    this.syncScreen();
  }

  setupIntersectionObserver() {
    const options = {
      threshold: 0.5,
      rootMargin: '0px',
    };

    const depthOf = (screen) => {
      const layer = screen.dataset.layer || '';
      if (layer === 'surface') return 'surface';
      if (layer === 'underground') return 'underground';
      if (layer.includes('bedrock')) return 'bedrock';
      return 'soil';
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.currentScreen = Array.from(this.screens).indexOf(entry.target);
          const depth = depthOf(entry.target);
          document.querySelectorAll('#depth-rail span').forEach((el) => {
            el.classList.toggle('active', el.dataset.depth === depth);
          });
        }
      });
    }, options);

    this.screens.forEach((screen) => observer.observe(screen));
  }

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (this.isScrolling) return;
      if (document.getElementById('photo-modal').classList.contains('active')) return;

      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          e.preventDefault();
          this.scrollToScreen(this.currentScreen + 1);
          break;
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          this.scrollToScreen(this.currentScreen - 1);
          break;
        case 'Home':
          e.preventDefault();
          this.scrollToScreen(0);
          break;
        case 'End':
          e.preventDefault();
          this.scrollToScreen(this.screens.length - 1);
          break;
      }
    });
  }

  setupSmoothScroll() {
    let lastScrollTime = 0;
    const scrollDelay = 700;

    window.addEventListener('wheel', (e) => {
      if (document.getElementById('photo-modal').classList.contains('active')) return;
      this.syncScreen();
      const screen = this.screens[this.currentScreen];
      if (!screen) return;
      const rect = screen.getBoundingClientRect();
      const goingDown = e.deltaY > 0;
      const atBottom = rect.bottom <= window.innerHeight + 24;
      const atTop = rect.top >= -24;
      if (goingDown && !atBottom) return;
      if (!goingDown && !atTop) return;

      const now = Date.now();
      if (now - lastScrollTime < scrollDelay || Math.abs(e.deltaY) < 40) return;
      lastScrollTime = now;
      e.preventDefault();
      this.scrollToScreen(this.currentScreen + (goingDown ? 1 : -1));
    }, { passive: false });
  }

  scrollToScreen(index) {
    const targetIndex = Math.max(0, Math.min(index, this.screens.length - 1));
    if (targetIndex === this.currentScreen) return;

    this.isScrolling = true;
    this.currentScreen = targetIndex;

    const targetScreen = this.screens[targetIndex];
    targetScreen.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
      this.isScrolling = false;
    }, 1000);
  }
}

// ============================================
// PARTICLE BURST (Final Screen)
// ============================================

class ParticleBurst {
  constructor() {
    this.container = document.getElementById('particleBurst');
    this.particles = [];
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.container.appendChild(this.canvas);
    
    this.init();
  }

  init() {
    // Check if we're at the closing section
    const closingSection = document.getElementById('closing');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !this.triggered) {
          this.trigger();
          this.triggered = true;
        }
      });
    }, { threshold: 0.5 });
    
    observer.observe(closingSection);
  }

  trigger() {
    // Create burst particles
    for (let i = 0; i < 100; i++) {
      this.particles.push({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        life: 1.0,
        size: Math.random() * 2.2 + 0.6,
      });
    }
    
    this.animate();
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3; // Gravity
      p.life -= 0.02;
      
      if (p.life > 0) {
        this.ctx.fillStyle = `rgba(231, 225, 214, ${p.life * 0.85})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, Math.min(p.size, 3.2) * p.life, 0, Math.PI * 2);
        this.ctx.fill();
      }
    });
    
    this.particles = this.particles.filter(p => p.life > 0);
    
    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.animate());
    }
  }
}

// ============================================
// LOADING SCREEN
// ============================================

function hideLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  const progress = loadingScreen.querySelector('.loader-progress');
  
  let currentProgress = 0;
  const interval = setInterval(() => {
    currentProgress += 34;
    if (currentProgress >= 100) {
      currentProgress = 100;
      clearInterval(interval);
      loadingScreen.classList.add('hidden');
    }
    progress.style.width = `${currentProgress}%`;
  }, 40);
}

// ============================================
// INITIALIZATION
// ============================================

function init() {
  console.log('🌱 啊湫 TuV 个人演讲网站');
  console.log('主题：景观建筑 × AI 科幻');
  
  new CustomCursor();
  new ThreeScene();
  new ScrollManager();
  new PhotoGallery();
  new ParticleBurst();
  
  if (document.readyState === 'complete') hideLoadingScreen();
  else window.addEventListener('load', () => hideLoadingScreen());

  console.log('✅ 网站初始化完成');
  console.log('WebGL:', CONFIG.enableWebGL ? 'Enabled' : 'Disabled (Fallback)');
  console.log('Custom Cursor:', CONFIG.enableCustomCursor ? 'Enabled' : 'Disabled');
}

init();

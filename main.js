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

const PHOTO_EVENTS = {
  '胆小鬼之夜': [
    '67ce0e4d3195844f97d252b67b712747',
    '3733204327204f11b8cda22c31fceb98',
    'b712c5c9c4c93b4754fb766e0ad924de'
  ],
  '非正式客厅音乐会': [
    '026364834b2d84fcf8f6cb8f1646bfc8',
    '4c9747e4a51714d9139a4eda114025e9',
    '50db9dcedb3426367ece6424dec653bd'
  ],
  '紫定不凡': [
    '13cbd61bd88e0f0d613a2bc19a461fe4',
    '06682a9131301860049b5a9c46430993',
    'ea1846fec5de6ac97911ebebf99d9a5e'
  ],
  '午后清茶雅集': [
    '089c55f21e75469362b341e7379e0667',
    '179dc240d900c83a37d30bab82ce397d',
    '1ae7279dc06fe4588100ab120d521674'
  ],
  '拼图桌游欢聚夜': [
    '346e08d383d606369bd6d500ca1f2984',
    'ad51df84146755723ced0a9983ce98bf',
    'c169c50bc06d8908f6a6b985cc870ef4'
  ],
  '阅见集体留影': [
    'd39282fcdd9378e9dfd65a863a8929c2',
    'ee0e896cf3dbfde0e1403a121008016b',
    '0219a19af7c94fc81231aa221c532f6d'
  ]
};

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
    this.maxTrailLength = 20;
    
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
      this.cursor.style.width = '32px';
      this.cursor.style.height = '32px';
    });

    document.addEventListener('mouseup', () => {
      this.cursor.style.width = '24px';
      this.cursor.style.height = '24px';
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
    
    this.trail.forEach((point, index) => {
      point.life -= 0.05;
      
      if (point.life > 0) {
        const size = 4 * point.life;
        this.ctx.fillStyle = `rgba(208, 255, 0, ${point.life * 0.6})`;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw contour ring
        this.ctx.strokeStyle = `rgba(208, 255, 0, ${point.life * 0.3})`;
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, size + 4, 0, Math.PI * 2);
        this.ctx.stroke();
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
    this.scene.fog = new THREE.FogExp2(0x0a0a08, 0.012);

    this.camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 15, 25);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: window.devicePixelRatio < 2,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0a08, 0.3);
  }

  createTerrain() {
    const geometry = new THREE.PlaneGeometry(120, 120, 80, 80);
    const material = new THREE.MeshStandardMaterial({
      color: 0x4a7c59,
      wireframe: false,
      flatShading: true,
      transparent: true,
      opacity: 0.6,
    });

    this.terrain = new THREE.Mesh(geometry, material);
    this.terrain.rotation.x = -Math.PI / 2;
    this.terrain.position.y = -8;
    
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const wave = Math.sin(x * 0.08) * Math.cos(y * 0.08) * 3;
      positions.setZ(i, wave);
    }
    geometry.computeVertexNormals();

    this.scene.add(this.terrain);

    // Add wireframe overlay
    const wireframeGeo = geometry.clone();
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0xd0ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const wireframe = new THREE.Mesh(wireframeGeo, wireframeMat);
    wireframe.rotation.x = -Math.PI / 2;
    wireframe.position.y = -7.9;
    this.scene.add(wireframe);
  }

  createPlantHero() {
    // Create a stylized 3D plant from geometric shapes
    const plantGroup = new THREE.Group();

    // Stem
    const stemGeo = new THREE.CylinderGeometry(0.3, 0.4, 8, 8);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x4a7c59,
      emissive: 0xd0ff00,
      emissiveIntensity: 0.1,
    });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = 4;
    plantGroup.add(stem);

    // Leaves
    const leafGeo = new THREE.SphereGeometry(1.5, 8, 8);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x4a7c59,
      emissive: 0xd0ff00,
      emissiveIntensity: 0.2,
    });

    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const angle = (i / 5) * Math.PI * 2;
      const height = 3 + i * 1.5;
      leaf.position.set(
        Math.cos(angle) * 2,
        height,
        Math.sin(angle) * 2
      );
      leaf.scale.set(1, 0.3, 1);
      plantGroup.add(leaf);
    }

    // Flower on top
    const flowerGeo = new THREE.SphereGeometry(1, 8, 8);
    const flowerMat = new THREE.MeshStandardMaterial({
      color: 0xffeb3b,
      emissive: 0xd0ff00,
      emissiveIntensity: 0.4,
    });
    const flower = new THREE.Mesh(flowerGeo, flowerMat);
    flower.position.y = 10;
    plantGroup.add(flower);

    plantGroup.position.set(8, 0, 0);
    this.plantHero = plantGroup;
    this.scene.add(plantGroup);
  }

  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xd0ff00, 2, 100);
    pointLight.position.set(0, 20, 10);
    this.scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0xffeb3b, 1, 80);
    pointLight2.position.set(-15, 15, -10);
    this.scene.add(pointLight2);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onResize());
    
    document.addEventListener('mousemove', (e) => {
      this.targetMousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.targetMousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // Easter egg: click to make plant dance
    document.addEventListener('click', () => {
      if (this.plantHero) {
        this.clicks++;
        gsap.to(this.plantHero.rotation, {
          y: this.plantHero.rotation.y + Math.PI * 2,
          duration: 1,
          ease: 'elastic.out(1, 0.3)',
        });
        
        gsap.to(this.plantHero.scale, {
          x: 1.2,
          y: 1.2,
          z: 1.2,
          duration: 0.3,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut',
        });

        if (this.clicks % 5 === 0) {
          console.log('🌱 Plant is happy! Clicks:', this.clicks);
        }
      }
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

    // Plant hero follows mouse
    if (this.plantHero) {
      this.plantHero.rotation.y = this.mousePos.x * 0.3;
      this.plantHero.rotation.x = this.mousePos.y * 0.2;
      
      // Breathing animation
      const breathScale = 1 + Math.sin(this.time * 2) * 0.05;
      this.plantHero.scale.y = breathScale;
      
      // Gentle sway
      this.plantHero.position.x = 8 + Math.sin(this.time) * 0.5;
    }

    // Terrain animation
    if (this.terrain) {
      const positions = this.terrain.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const wave = Math.sin(x * 0.08 + this.time * 2) * 
                     Math.cos(y * 0.08 + this.time * 2) * 3;
        positions.setZ(i, wave);
      }
      positions.needsUpdate = true;
    }

    // Camera dive through strata based on scroll
    const targetY = 15 - scrollProgress * 60;
    const targetZ = 25 - scrollProgress * 40;
    const targetX = this.mousePos.x * 3;
    
    this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
    this.camera.position.z += (targetZ - this.camera.position.z) * 0.05;
    this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
    
    this.camera.lookAt(
      this.mousePos.x * 5,
      -scrollProgress * 15,
      0
    );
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
    // Build photo array from events
    for (const [eventName, photoIds] of Object.entries(PHOTO_EVENTS)) {
      photoIds.forEach(id => {
        this.photos.push({
          id,
          event: eventName,
          src: `/assets/photos/${id}.webp`,
          type: 'image'
        });
      });
    }

    // Render photo cards
    this.photos.forEach((photo, index) => {
      const card = document.createElement('div');
      card.className = 'photo-card';
      card.innerHTML = `
        <img src="${photo.src}" alt="${photo.event}" loading="lazy">
        <div class="photo-overlay">
          <span class="event-name">${photo.event}</span>
        </div>
      `;
      card.addEventListener('click', () => this.openModal(index));
      this.container.appendChild(card);
    });

    // Add video card
    const videoCard = document.createElement('div');
    videoCard.className = 'photo-card';
    videoCard.innerHTML = `
      <video src="/assets/video/event.mp4" muted loop playsinline></video>
      <div class="photo-overlay">
        <span class="event-name">活动精彩瞬间</span>
      </div>
    `;
    videoCard.addEventListener('click', () => this.openVideoModal());
    this.container.appendChild(videoCard);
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

  openVideoModal() {
    this.modalVideo.src = '/assets/video/event.mp4';
    this.modalCaption.textContent = '活动精彩瞬间';
    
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
    
    this.currentIndex += direction;
    if (this.currentIndex < 0) this.currentIndex = this.photos.length - 1;
    if (this.currentIndex >= this.photos.length) this.currentIndex = 0;
    
    this.openModal(this.currentIndex);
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
  }

  setupIntersectionObserver() {
    const options = {
      threshold: 0.5,
      rootMargin: '0px',
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.currentScreen = Array.from(this.screens).indexOf(entry.target);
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
    const scrollDelay = 1000;

    window.addEventListener('wheel', (e) => {
      const now = Date.now();
      if (now - lastScrollTime < scrollDelay) return;

      if (Math.abs(e.deltaY) > 50) {
        lastScrollTime = now;
        const direction = e.deltaY > 0 ? 1 : -1;
        this.scrollToScreen(this.currentScreen + direction);
      }
    }, { passive: true });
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
        size: Math.random() * 8 + 2,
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
        this.ctx.fillStyle = `rgba(208, 255, 0, ${p.life})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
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
    currentProgress += Math.random() * 15;
    if (currentProgress >= 100) {
      currentProgress = 100;
      clearInterval(interval);
      
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
      }, 300);
    }
    progress.style.width = `${currentProgress}%`;
  }, 100);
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
  
  window.addEventListener('load', () => {
    hideLoadingScreen();
  });

  console.log('✅ 网站初始化完成');
  console.log('WebGL:', CONFIG.enableWebGL ? 'Enabled' : 'Disabled (Fallback)');
  console.log('Custom Cursor:', CONFIG.enableCustomCursor ? 'Enabled' : 'Disabled');
}

init();

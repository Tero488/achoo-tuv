/**
 * PERSONAL TALK WEBSITE - TAN JINFENG / TuV
 * Main JavaScript Module
 * Theme: Landscape Architecture × AI Sci-Fi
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
  cursorTrailPoints: 20,
  idleAnimationSpeed: 0.001,
  mouseInfluence: 0.1,
  performanceMode: false,
};

// ============================================
// WEBGL DETECTION & FALLBACK
// ============================================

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
// CUSTOM CURSOR
// ============================================

class CustomCursor {
  constructor() {
    if (!CONFIG.enableCustomCursor) {
      document.body.style.cursor = 'auto';
      return;
    }

    this.cursor = document.getElementById('custom-cursor');
    this.trail = document.getElementById('cursor-trail');
    this.cursorPos = { x: 0, y: 0 };
    this.trailPos = { x: 0, y: 0 };
    this.targetPos = { x: 0, y: 0 };
    
    this.init();
  }

  init() {
    document.addEventListener('mousemove', (e) => {
      this.targetPos.x = e.clientX;
      this.targetPos.y = e.clientY;
    });

    document.addEventListener('mousedown', () => {
      this.cursor.style.width = '30px';
      this.cursor.style.height = '30px';
      this.cursor.style.borderWidth = '3px';
    });

    document.addEventListener('mouseup', () => {
      this.cursor.style.width = '20px';
      this.cursor.style.height = '20px';
      this.cursor.style.borderWidth = '2px';
    });

    this.animate();
  }

  animate() {
    this.cursorPos.x += (this.targetPos.x - this.cursorPos.x) * 0.2;
    this.cursorPos.y += (this.targetPos.y - this.cursorPos.y) * 0.2;
    
    this.trailPos.x += (this.targetPos.x - this.trailPos.x) * 0.1;
    this.trailPos.y += (this.targetPos.y - this.trailPos.y) * 0.1;

    this.cursor.style.left = `${this.cursorPos.x}px`;
    this.cursor.style.top = `${this.cursorPos.y}px`;
    
    this.trail.style.left = `${this.trailPos.x}px`;
    this.trail.style.top = `${this.trailPos.y}px`;

    requestAnimationFrame(() => this.animate());
  }
}

// ============================================
// 3D SCENE WITH THREE.JS
// ============================================

class ThreeScene {
  constructor() {
    if (!CONFIG.enableWebGL) return;

    this.canvas = document.getElementById('webgl-canvas');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.terrain = null;
    this.particles = null;
    this.mousePos = { x: 0, y: 0 };
    this.targetMousePos = { x: 0, y: 0 };
    this.time = 0;
    this.scrollProgress = 0;

    this.init();
  }

  init() {
    this.setupScene();
    this.createTerrain();
    this.createParticles();
    this.setupLights();
    this.setupEventListeners();
    this.animate();
  }

  setupScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0e14, 0.015);

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 10, 20);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: window.devicePixelRatio < 2,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0e14, 0);
  }

  createTerrain() {
    const geometry = new THREE.PlaneGeometry(100, 100, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0xd0ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
      emissive: 0xd0ff00,
      emissiveIntensity: 0.2,
    });

    this.terrain = new THREE.Mesh(geometry, material);
    this.terrain.rotation.x = -Math.PI / 2;
    this.terrain.position.y = -5;
    
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const wave = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 2;
      positions.setZ(i, wave);
    }
    geometry.computeVertexNormals();

    this.scene.add(this.terrain);
  }

  createParticles() {
    const particleCount = 1000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

      const color = new THREE.Color(0xd0ff00);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xd0ff00, 2, 100);
    pointLight.position.set(0, 20, 10);
    this.scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0xffeb3b, 1, 100);
    pointLight2.position.set(-20, 10, -10);
    this.scene.add(pointLight2);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onResize());
    
    document.addEventListener('mousemove', (e) => {
      this.targetMousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.targetMousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    document.addEventListener('click', () => {
      if (this.particles) {
        gsap.to(this.particles.rotation, {
          y: this.particles.rotation.y + Math.PI * 0.5,
          duration: 1,
          ease: 'elastic.out(1, 0.5)',
        });
      }
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  update(scrollProgress) {
    this.time += CONFIG.idleAnimationSpeed;
    this.scrollProgress = scrollProgress;

    this.mousePos.x += (this.targetMousePos.x - this.mousePos.x) * CONFIG.mouseInfluence;
    this.mousePos.y += (this.targetMousePos.y - this.mousePos.y) * CONFIG.mouseInfluence;

    if (this.terrain) {
      const positions = this.terrain.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const wave = Math.sin(x * 0.1 + this.time * 10) * 
                     Math.cos(y * 0.1 + this.time * 10) * 2;
        positions.setZ(i, wave);
      }
      positions.needsUpdate = true;
      this.terrain.rotation.z = this.time * 0.5;
    }

    if (this.particles) {
      this.particles.rotation.y = this.time * 2;
      const positions = this.particles.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i);
        positions.setY(i, y + Math.sin(this.time * 10 + i) * 0.01);
      }
      positions.needsUpdate = true;
    }

    const targetY = 10 - scrollProgress * 50;
    const targetZ = 20 - scrollProgress * 30;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
    this.camera.position.z += (targetZ - this.camera.position.z) * 0.05;
    
    this.camera.position.x += this.mousePos.x * 2;
    this.camera.lookAt(
      this.mousePos.x * 5,
      -scrollProgress * 10,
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
// SCROLL MANAGEMENT
// ============================================

class ScrollManager {
  constructor() {
    this.screens = document.querySelectorAll('.screen');
    this.currentScreen = 0;
    this.isScrolling = false;
    this.scrollTimeout = null;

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
          entry.target.classList.add('visible');
          this.currentScreen = Array.from(this.screens).indexOf(entry.target);
        }
      });
    }, options);

    this.screens.forEach((screen) => observer.observe(screen));
  }

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (this.isScrolling) return;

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

    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      this.isScrolling = false;
    }, 1000);
  }
}

// ============================================
// MEDIA MODAL
// ============================================

class MediaModal {
  constructor() {
    this.modal = document.getElementById('media-modal');
    this.modalImage = this.modal.querySelector('.modal-image');
    this.modalVideo = this.modal.querySelector('.modal-video');
    this.closeBtn = this.modal.querySelector('.modal-close');

    this.init();
  }

  init() {
    document.querySelectorAll('.photo-item').forEach((item) => {
      item.addEventListener('click', () => this.open(item));
    });

    this.closeBtn.addEventListener('click', () => this.close());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal.classList.contains('active')) {
        this.close();
      }
    });
  }

  open(item) {
    const isVideo = item.classList.contains('video-item');
    
    if (isVideo) {
      const video = item.querySelector('video');
      this.modalVideo.src = video.src;
      this.modalVideo.classList.add('active');
      this.modalImage.classList.remove('active');
      this.modalVideo.play().catch(() => {
        // Video not loaded, ignore
      });
    } else {
      const img = item.querySelector('img');
      this.modalImage.src = img.src;
      this.modalImage.alt = img.alt;
      this.modalImage.classList.add('active');
      this.modalVideo.classList.remove('active');
    }

    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.modal.classList.remove('active');
    this.modalVideo.pause();
    this.modalVideo.src = '';
    this.modalImage.src = '';
    this.modalImage.classList.remove('active');
    this.modalVideo.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// ============================================
// LAZY LOADING
// ============================================

function setupLazyLoading() {
  const images = document.querySelectorAll('img[loading="lazy"]');
  const videos = document.querySelectorAll('video');

  if ('loading' in HTMLImageElement.prototype) {
    images.forEach((img) => {
      img.src = img.src;
    });
  } else {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.src;
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach((img) => imageObserver.observe(img));
  }

  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting) {
        video.play().catch(() => {
          // Video not loaded or autoplay blocked, ignore
        });
      } else {
        video.pause();
      }
    });
  });

  videos.forEach((video) => videoObserver.observe(video));
}

// ============================================
// PLACEHOLDER QR CODES
// ============================================

function generatePlaceholderQR() {
  const qrFrames = document.querySelectorAll('.qr-frame img');
  
  qrFrames.forEach((img, index) => {
    if (!img.src || img.src.includes('qr-wechat.png') || img.src.includes('qr-group.png')) {
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 200, 200);
      
      ctx.fillStyle = '#d0ff00';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const text = index === 0 ? '微信二维码\n占位符' : '社群二维码\n占位符';
      const lines = text.split('\n');
      lines.forEach((line, i) => {
        ctx.fillText(line, 100, 90 + i * 25);
      });
      
      ctx.strokeStyle = '#d0ff00';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 180, 180);
      
      for (let i = 0; i < 50; i++) {
        const size = 5 + Math.random() * 10;
        ctx.fillRect(
          20 + Math.random() * 160,
          20 + Math.random() * 160,
          size,
          size
        );
      }
      
      img.src = canvas.toDataURL();
    }
  });
}

// ============================================
// PLACEHOLDER PHOTOS
// ============================================

function generatePlaceholderPhotos() {
  const photoItems = document.querySelectorAll('.photo-item:not(.video-item) img');
  
  photoItems.forEach((img, index) => {
    if (img.src.includes('placeholder-')) {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');
      
      const gradient = ctx.createLinearGradient(0, 0, 800, 600);
      gradient.addColorStop(0, '#1a2332');
      gradient.addColorStop(0.5, '#2a3f5f');
      gradient.addColorStop(1, '#1a2332');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 800, 600);
      
      ctx.fillStyle = 'rgba(208, 255, 0, 0.1)';
      for (let i = 0; i < 100; i++) {
        ctx.beginPath();
        ctx.arc(
          Math.random() * 800,
          Math.random() * 600,
          Math.random() * 50,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      
      ctx.fillStyle = '#d0ff00';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`活动照片 ${index + 1}`, 400, 250);
      
      ctx.font = '24px Arial';
      ctx.fillStyle = '#8a9ba8';
      const eventName = img.alt || '活动照片';
      ctx.fillText(eventName, 400, 320);
      
      ctx.strokeStyle = 'rgba(208, 255, 0, 0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        ctx.strokeRect(
          50 + i * 70,
          100,
          60,
          400
        );
      }
      
      img.src = canvas.toDataURL();
    }
  });
}

// ============================================
// VIDEO PLACEHOLDER
// ============================================

function setupVideoPlaceholder() {
  const videoItem = document.querySelector('.video-item video');
  if (videoItem && (!videoItem.src || videoItem.src.includes('event.mp4'))) {
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#0a0e14';
    ctx.fillRect(0, 0, 1920, 1080);
    
    ctx.fillStyle = 'rgba(208, 255, 0, 0.05)';
    for (let i = 0; i < 50; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * 1920,
        Math.random() * 1080,
        Math.random() * 100,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    
    ctx.fillStyle = '#d0ff00';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('活动视频占位符', 960, 540);
    
    ctx.font = '36px Arial';
    ctx.fillStyle = '#8a9ba8';
    ctx.fillText('请替换为真实视频文件', 960, 640);
    
    videoItem.poster = canvas.toDataURL();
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
  console.log('🚀 Initializing TuV Personal Talk Website...');
  
  generatePlaceholderQR();
  generatePlaceholderPhotos();
  setupVideoPlaceholder();
  
  new CustomCursor();
  new ThreeScene();
  new ScrollManager();
  new MediaModal();
  
  setupLazyLoading();
  
  window.addEventListener('load', () => {
    hideLoadingScreen();
    document.querySelector('#opening').classList.add('visible');
  });

  console.log('✅ Website initialized successfully!');
  console.log('WebGL:', CONFIG.enableWebGL ? 'Enabled' : 'Disabled (Fallback mode)');
  console.log('Custom Cursor:', CONFIG.enableCustomCursor ? 'Enabled' : 'Disabled');
}

init();

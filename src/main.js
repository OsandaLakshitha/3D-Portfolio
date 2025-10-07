import './styles/main.css';
import { Scene3D } from './js/scene';
import { ParticleSystem } from './js/particles';
import { Animations } from './js/animations';
import { LoadingScreen } from './js/loader';
import { AudioManager } from './js/audio';
import { ThemeSwitcher } from './js/themeSwitch';

// Initialize loading screen
const loader = new LoadingScreen();

// Simulate loading
let progress = 0;
const loadingInterval = setInterval(() => {
  progress += Math.random() * 15;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loadingInterval);
    setTimeout(() => {
      loader.complete();
      initializeApp();
    }, 500);
  }
  loader.updateProgress(progress);
}, 100);

function initializeApp() {
  // Initialize audio
  const audio = new AudioManager();

  // Initialize theme switcher
  const themeSwitcher = new ThemeSwitcher();

  // Initialize 3D Scene
  const scene3D = new Scene3D();
  const particles = new ParticleSystem(scene3D.scene);
  const animations = new Animations();

  // Track scroll and mouse
  let scrollY = window.scrollY;
  let mouseX = 0;
  let mouseY = 0;
  let lastSection = 0;

  let lastTime = performance.now();
  let frames = 0;

  function updateFPS() {
    const currentTime = performance.now();
    frames++;
    
    if (currentTime >= lastTime + 1000) {
      const fps = Math.round((frames * 1000) / (currentTime - lastTime));
      const fpsElement = document.getElementById('fps-value');
      if (fpsElement) {
        fpsElement.textContent = fps;
        fpsElement.style.color = fps >= 50 ? '#06b6d4' : fps >= 30 ? '#fbbf24' : '#ef4444';
      }
      frames = 0;
      lastTime = currentTime;
    }
    
    requestAnimationFrame(updateFPS);
  }

  updateFPS();

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    
    // Play sound on section change
    const currentSection = Math.floor(scrollY / window.innerHeight);
    if (currentSection !== lastSection) {
      audio.playSectionSound();
      lastSection = currentSection;
    }
  });

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Animation loop
  function animate() {
    particles.animate(scrollY, mouseX, mouseY);
    scene3D.animate(scrollY);
    requestAnimationFrame(animate);
  }

  animate();

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      audio.playClickSound();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      audio.playClickSound();
      const navLinks = document.querySelector('.md\\:block');
      navLinks.classList.toggle('hidden');
    });
  }

  // Add hover sounds to all interactive elements
  document.querySelectorAll('a, button, .project-card, .skill-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      audio.playHoverSound();
    });
  });

  // Custom glowing cursor
  const cursor = document.createElement('div');
  cursor.className = 'fixed w-8 h-8 rounded-full pointer-events-none z-50 hidden md:block';
  cursor.style.background = 'radial-gradient(circle, rgba(6,182,212,0.8) 0%, rgba(6,182,212,0) 70%)';
  cursor.style.transform = 'translate(-50%, -50%)';
  cursor.style.transition = 'width 0.3s, height 0.3s';
  document.body.appendChild(cursor);

  const cursorDot = document.createElement('div');
  cursorDot.className = 'fixed w-2 h-2 bg-cyan-400 rounded-full pointer-events-none z-50 hidden md:block';
  cursorDot.style.transform = 'translate(-50%, -50%)';
  document.body.appendChild(cursorDot);

  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursorDot.style.left = e.clientX + 'px';
    cursorDot.style.top = e.clientY + 'px';
  });

  // Expand cursor on hover
  document.querySelectorAll('a, button, .project-card, .skill-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '60px';
      cursor.style.height = '60px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '32px';
      cursor.style.height = '32px';
    });
  });

  // Easter egg - Konami code
  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIndex = 0;

  document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konamiCode.length) {
        activateEasterEgg();
        konamiIndex = 0;
      }
    } else {
      konamiIndex = 0;
    }
  });

  function activateEasterEgg() {
    audio.createBeep(1000, 0.5, 'square');
    
    // Create celebration effect
    const celebration = document.createElement('div');
    celebration.className = 'fixed inset-0 z-[999] pointer-events-none flex items-center justify-center';
    celebration.innerHTML = `
      <div class="text-9xl animate-bounce">
        🎉 EASTER EGG! 🎉
      </div>
    `;
    document.body.appendChild(celebration);
    
    setTimeout(() => {
      celebration.remove();
    }, 3000);
    
    // Add rainbow effect to all objects
    scene3D.objects.forEach(({ mesh }) => {
      if (mesh.material && mesh.material.color) {
        setInterval(() => {
          mesh.material.color.setHSL(Math.random(), 1, 0.5);
        }, 100);
      }
    });
  }

  console.log('%c🚀 3D Portfolio Loaded!', 'font-size: 20px; color: #06b6d4; font-weight: bold;');
  console.log('%c💡 Try the Konami code: ↑ ↑ ↓ ↓ ← → ← → B A', 'font-size: 14px; color: #a855f7;');
}
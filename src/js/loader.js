import * as THREE from 'three';
import { gsap } from 'gsap';

export class LoadingScreen {
  constructor() {
    this.loadingContainer = null;
    this.progress = 0;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.cube = null;
    
    this.createLoadingScreen();
    this.create3DLoader();
  }

  createLoadingScreen() {
    this.loadingContainer = document.createElement('div');
    this.loadingContainer.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black';
    this.loadingContainer.innerHTML = `
      <div class="text-center">
        <div id="loader-canvas" class="mb-8"></div>
        <div class="text-6xl font-black gradient-text mb-4">LOADING</div>
        <div class="w-64 h-2 bg-white/10 rounded-full overflow-hidden">
          <div id="progress-bar" class="h-full bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 w-0 transition-all duration-300"></div>
        </div>
        <div id="progress-text" class="text-2xl text-gray-400 mt-4 font-semibold">0%</div>
      </div>
    `;
    document.body.appendChild(this.loadingContainer);
  }

  create3DLoader() {
    // Create mini 3D scene for loader
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    this.camera.position.z = 3;

    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    this.renderer.setSize(300, 300);
    this.renderer.setClearColor(0x000000, 0);
    
    document.getElementById('loader-canvas').appendChild(this.renderer.domElement);

    // Create spinning cube
    const geometry = new THREE.IcosahedronGeometry(1, 0);
    const material = new THREE.MeshPhongMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.5,
      wireframe: true
    });
    this.cube = new THREE.Mesh(geometry, material);
    this.scene.add(this.cube);

    // Add lights
    const light1 = new THREE.PointLight(0x06b6d4, 1);
    light1.position.set(5, 5, 5);
    this.scene.add(light1);

    const light2 = new THREE.PointLight(0xa855f7, 1);
    light2.position.set(-5, -5, 5);
    this.scene.add(light2);

    this.animate3DLoader();
  }

  animate3DLoader() {
    requestAnimationFrame(() => this.animate3DLoader());
    
    if (this.cube) {
      this.cube.rotation.x += 0.01;
      this.cube.rotation.y += 0.01;
      this.renderer.render(this.scene, this.camera);
    }
  }

  updateProgress(progress) {
    this.progress = progress;
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (progressText) {
      progressText.textContent = `${Math.round(progress)}%`;
    }
  }

  complete() {
    gsap.to(this.loadingContainer, {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        this.loadingContainer.remove();
      }
    });
  }
}
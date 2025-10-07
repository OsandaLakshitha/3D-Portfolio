import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = null;
    this.particleVelocities = [];
    this.createParticles();
    
    window.addEventListener('themeChange', (e) => {
      this.updateTheme(e.detail);
    });
  }

  createParticles() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 3000;
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);
    const sizesArray = new Float32Array(particlesCount);

    const colors = [
      new THREE.Color(0x06b6d4),
      new THREE.Color(0xa855f7),
      new THREE.Color(0xec4899)
    ];

    for (let i = 0; i < particlesCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 50;
      posArray[i + 1] = (Math.random() - 0.5) * 100;
      posArray[i + 2] = (Math.random() - 0.5) * 50;

      const color = colors[Math.floor(Math.random() * colors.length)];
      colorsArray[i] = color.r;
      colorsArray[i + 1] = color.g;
      colorsArray[i + 2] = color.b;

      sizesArray[i / 3] = Math.random() * 0.1 + 0.05;

      this.particleVelocities.push({
        x: (Math.random() - 0.5) * 0.02,
        y: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.02
      });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));
    particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizesArray, 1));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    this.particles = new THREE.Points(particlesGeometry, particlesMaterial);
    this.scene.add(this.particles);
  }

  updateTheme(theme) {
    if (!this.particles) return;

    const colors = this.particles.geometry.attributes.color.array;
    const themeColors = theme.colors.map(c => new THREE.Color(c));

    for (let i = 0; i < colors.length; i += 3) {
      const color = themeColors[Math.floor(Math.random() * themeColors.length)];
      colors[i] = color.r;
      colors[i + 1] = color.g;
      colors[i + 2] = color.b;
    }

    this.particles.geometry.attributes.color.needsUpdate = true;
  }

  animate(scrollY, mouseX = 0, mouseY = 0) {
    if (this.particles) {
      const positions = this.particles.geometry.attributes.position.array;

      for (let i = 0; i < positions.length; i += 3) {
        positions[i] += this.particleVelocities[i / 3].x;
        positions[i + 1] += this.particleVelocities[i / 3].y;
        positions[i + 2] += this.particleVelocities[i / 3].z;

        if (Math.abs(positions[i]) > 25) this.particleVelocities[i / 3].x *= -1;
        if (Math.abs(positions[i + 1]) > 50) this.particleVelocities[i / 3].y *= -1;
        if (Math.abs(positions[i + 2]) > 25) this.particleVelocities[i / 3].z *= -1;

        const dx = positions[i] - mouseX * 10;
        const dy = positions[i + 1] - mouseY * 10;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 5) {
          positions[i] += dx * 0.01;
          positions[i + 1] += dy * 0.01;
        }
      }

      this.particles.geometry.attributes.position.needsUpdate = true;
      this.particles.rotation.y = scrollY * 0.0002;
    }
  }
}
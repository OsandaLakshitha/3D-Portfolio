import * as THREE from 'three';

export class CursorTrail {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.particles = [];
    this.maxParticles = 50;
    this.mouse = new THREE.Vector2();
    this.mouse3D = new THREE.Vector3();
    
    this.init();
  }

  init() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      
      this.addParticle();
    });
  }

  addParticle() {
    // Convert 2D mouse to 3D position
    this.mouse3D.set(
      this.mouse.x * 10,
      this.mouse.y * 10,
      0
    );
    this.mouse3D.unproject(this.camera);

    const geometry = new THREE.SphereGeometry(0.1, 8, 8);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(Math.random(), 1, 0.5),
      transparent: true,
      opacity: 1
    });

    const particle = new THREE.Mesh(geometry, material);
    particle.position.copy(this.mouse3D);
    particle.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 0.1,
      (Math.random() - 0.5) * 0.1,
      (Math.random() - 0.5) * 0.1
    );

    this.scene.add(particle);
    this.particles.push(particle);

    if (this.particles.length > this.maxParticles) {
      const oldParticle = this.particles.shift();
      this.scene.remove(oldParticle);
      oldParticle.geometry.dispose();
      oldParticle.material.dispose();
    }
  }

  animate() {
    this.particles.forEach((particle, index) => {
      particle.position.add(particle.velocity);
      particle.material.opacity -= 0.02;
      particle.scale.multiplyScalar(0.95);

      if (particle.material.opacity <= 0) {
        this.scene.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        this.particles.splice(index, 1);
      }
    });
  }
}
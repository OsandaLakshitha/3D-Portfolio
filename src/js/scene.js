import * as THREE from 'three';
import { PostProcessing } from './postprocessing';
import { Starfield } from './starfield';
import { CursorTrail } from './cursorTrail';
// REMOVED: import { HologramEffect } from './hologram';

export class Scene3D {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    
    this.objects = [];
    this.lights = [];
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.currentSection = 0;
    this.postProcessing = null;
    this.starfield = null;
    this.cursorTrail = null;
    // REMOVED: this.hologram = null;
    
    this.init();
  }

  init() {
    // Setup renderer
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    document.getElementById('canvas-container').appendChild(this.renderer.domElement);

    // Camera position
    this.camera.position.z = 8;
    this.camera.position.y = 0;

    // Add post-processing
    this.postProcessing = new PostProcessing(this.renderer, this.scene, this.camera);

    // Add starfield
    this.starfield = new Starfield(this.scene);

    // Add cursor trail
    this.cursorTrail = new CursorTrail(this.scene, this.camera);

    // REMOVED: this.hologram = new HologramEffect(this.scene);

    // Add lights
    this.addLights();

    // Add 3D elements for each section
    this.createHeroSection();
    this.createAboutSection();
    this.createProjectsSection();
    this.createSkillsSection();

    // Handle resize
    window.addEventListener('resize', () => this.onResize());

    // Mouse interaction
    this.addMouseInteraction();

    // Listen for theme changes
    window.addEventListener('themeChange', (e) => {
      this.updateTheme(e.detail);
    });
  }

  addLights() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);

    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    // Colored point lights
    const pointLight1 = new THREE.PointLight(0x06b6d4, 3, 50);
    pointLight1.position.set(10, 10, 10);
    pointLight1.userData.colorIndex = 0;
    this.scene.add(pointLight1);
    this.lights.push(pointLight1);

    const pointLight2 = new THREE.PointLight(0xa855f7, 3, 50);
    pointLight2.position.set(-10, -10, 10);
    pointLight2.userData.colorIndex = 1;
    this.scene.add(pointLight2);
    this.lights.push(pointLight2);

    const pointLight3 = new THREE.PointLight(0xec4899, 3, 50);
    pointLight3.position.set(0, 10, -10);
    pointLight3.userData.colorIndex = 2;
    this.scene.add(pointLight3);
    this.lights.push(pointLight3);

    // Add animated light
    this.animatedLight = new THREE.PointLight(0x00ff00, 2, 30);
    this.animatedLight.userData.colorIndex = 0;
    this.scene.add(this.animatedLight);
    this.lights.push(this.animatedLight);
  }

  createHeroSection() {
    const group = new THREE.Group();
    group.position.y = 0;

    // Create large central sphere
    const sphereGeometry = new THREE.SphereGeometry(2, 64, 64);
    const sphereMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      metalness: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.8,
      envMapIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.1
    });
    
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);

    // Add orbiting rings
    for (let i = 0; i < 3; i++) {
      const ringGeometry = new THREE.TorusGeometry(3 + i * 0.5, 0.05, 16, 100);
      const ringMaterial = new THREE.MeshStandardMaterial({
        color: [0x06b6d4, 0xa855f7, 0xec4899][i],
        emissive: [0x06b6d4, 0xa855f7, 0xec4899][i],
        emissiveIntensity: 0.5
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = Math.PI / 2 + (i * Math.PI / 6);
      ring.rotation.y = i * Math.PI / 4;
      group.add(ring);
      
      this.objects.push({
        mesh: ring,
        rotationSpeed: { x: 0.001, y: 0.002 + i * 0.001, z: 0.001 },
        type: 'ring'
      });
    }

    // Add floating crystals
    for (let i = 0; i < 8; i++) {
      const crystalGeometry = new THREE.OctahedronGeometry(0.3, 0);
      const crystalMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.8,
        roughness: 0.2,
        transparent: true,
        opacity: 0.9,
        emissive: [0x06b6d4, 0xa855f7, 0xec4899][i % 3],
        emissiveIntensity: 0.5
      });
      const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
      
      const angle = (i / 8) * Math.PI * 2;
      const radius = 5;
      crystal.position.x = Math.cos(angle) * radius;
      crystal.position.z = Math.sin(angle) * radius;
      crystal.position.y = Math.sin(i) * 2;
      
      group.add(crystal);
      
      this.objects.push({
        mesh: crystal,
        rotationSpeed: { x: 0.02, y: 0.02, z: 0.02 },
        floatOffset: i,
        type: 'crystal'
      });
    }

    this.objects.push({
      mesh: sphere,
      rotationSpeed: { x: 0.001, y: 0.003, z: 0 },
      type: 'hero-sphere'
    });

    this.heroGroup = group;
    this.scene.add(group);
  }

  createAboutSection() {
    const group = new THREE.Group();
    group.position.y = -15;

    // Create large rotating torus knot
    const torusKnotGeometry = new THREE.TorusKnotGeometry(2, 0.6, 200, 32);
    const torusKnotMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xa855f7,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    });
    const torusKnot = new THREE.Mesh(torusKnotGeometry, torusKnotMaterial);
    torusKnot.castShadow = true;
    group.add(torusKnot);

    // Add particle system around it
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 500;
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i += 3) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3 + Math.random() * 2;
      positions[i] = Math.cos(angle) * radius;
      positions[i + 1] = (Math.random() - 0.5) * 4;
      positions[i + 2] = Math.sin(angle) * radius;

      colors[i] = Math.random();
      colors[i + 1] = Math.random();
      colors[i + 2] = Math.random();
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    group.add(particles);

    this.objects.push({
      mesh: torusKnot,
      rotationSpeed: { x: 0.005, y: 0.01, z: 0.003 },
      type: 'about-torus'
    });

    this.objects.push({
      mesh: particles,
      rotationSpeed: { x: 0, y: 0.002, z: 0 },
      type: 'about-particles'
    });

    this.aboutGroup = group;
    this.scene.add(group);
  }

  createProjectsSection() {
    const group = new THREE.Group();
    group.position.y = -30;

    const projects = [
      { color: 0x06b6d4, position: { x: -4, y: 2, z: 0 } },
      { color: 0xa855f7, position: { x: 0, y: 0, z: 2 } },
      { color: 0xec4899, position: { x: 4, y: -2, z: 0 } }
    ];

    projects.forEach((project, index) => {
      const cardGeometry = new THREE.BoxGeometry(2.5, 3.5, 0.1);
      const cardMaterial = new THREE.MeshPhysicalMaterial({
        color: project.color,
        metalness: 0.7,
        roughness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        side: THREE.DoubleSide
      });
      const card = new THREE.Mesh(cardGeometry, cardMaterial);
      card.position.set(project.position.x, project.position.y, project.position.z);
      card.castShadow = true;
      card.receiveShadow = true;
      card.userData.index = index;
      card.userData.isProjectCard = true;

      const edges = new THREE.EdgesGeometry(cardGeometry);
      const lineMaterial = new THREE.LineBasicMaterial({ 
        color: 0xffffff,
        linewidth: 2
      });
      const wireframe = new THREE.LineSegments(edges, lineMaterial);
      card.add(wireframe);

      group.add(card);

      this.objects.push({
        mesh: card,
        rotationSpeed: { x: 0.002, y: 0.003, z: 0.001 },
        originalRotation: { x: card.rotation.x, y: card.rotation.y, z: card.rotation.z },
        type: 'project-card'
      });
    });

    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array([
      -4, 2, 0,
      0, 0, 2,
      0, 0, 2,
      4, -2, 0
    ]);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.3
    });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    group.add(lines);

    this.projectsGroup = group;
    this.scene.add(group);
  }

  createSkillsSection() {
    const group = new THREE.Group();
    group.position.y = -45;

    const skills = [
      { name: 'React', color: 0x61dafb },
      { name: 'Three.js', color: 0x000000 },
      { name: 'Node.js', color: 0x339933 },
      { name: 'TypeScript', color: 0x3178c6 },
      { name: 'Next.js', color: 0xffffff },
      { name: 'Tailwind', color: 0x06b6d4 },
    ];

    const helixRadius = 3;
    const helixHeight = 8;
    const segmentCount = skills.length;

    skills.forEach((skill, i) => {
      const angle = (i / segmentCount) * Math.PI * 4;
      const y = (i / segmentCount) * helixHeight - helixHeight / 2;

      const sphereGeometry = new THREE.SphereGeometry(0.4, 32, 32);
      const sphereMaterial = new THREE.MeshPhysicalMaterial({
        color: skill.color,
        metalness: 0.8,
        roughness: 0.2,
        emissive: skill.color,
        emissiveIntensity: 0.3
      });
      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      
      sphere.position.x = Math.cos(angle) * helixRadius;
      sphere.position.y = y;
      sphere.position.z = Math.sin(angle) * helixRadius;
      sphere.castShadow = true;
      sphere.userData.skillName = skill.name;

      group.add(sphere);

      this.objects.push({
        mesh: sphere,
        rotationSpeed: { x: 0.01, y: 0.01, z: 0.01 },
        orbitAngle: angle,
        orbitRadius: helixRadius,
        orbitY: y,
        type: 'skill-sphere'
      });
    });

    const helixCurve1 = new THREE.CatmullRomCurve3(
      skills.map((skill, i) => {
        const angle = (i / segmentCount) * Math.PI * 4;
        const y = (i / segmentCount) * helixHeight - helixHeight / 2;
        return new THREE.Vector3(
          Math.cos(angle) * helixRadius,
          y,
          Math.sin(angle) * helixRadius
        );
      })
    );

    const helixGeometry = new THREE.TubeGeometry(helixCurve1, 100, 0.05, 8, false);
    const helixMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.6
    });
    const helix = new THREE.Mesh(helixGeometry, helixMaterial);
    group.add(helix);

    this.skillsGroup = group;
    this.scene.add(group);
  }

  addMouseInteraction() {
    window.addEventListener('mousemove', (event) => {
      this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      const projectCards = this.objects
        .filter(obj => obj.type === 'project-card')
        .map(obj => obj.mesh);

      const intersects = this.raycaster.intersectObjects(projectCards);

      projectCards.forEach(card => {
        card.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      });

      if (intersects.length > 0) {
        intersects[0].object.scale.lerp(new THREE.Vector3(1.2, 1.2, 1.2), 0.1);
        document.body.style.cursor = 'pointer';
      } else {
        document.body.style.cursor = 'default';
      }
    });

    window.addEventListener('click', () => {
      const projectCards = this.objects
        .filter(obj => obj.type === 'project-card')
        .map(obj => obj.mesh);

      const intersects = this.raycaster.intersectObjects(projectCards);

      if (intersects.length > 0) {
        const card = intersects[0].object;
        card.rotation.y += Math.PI;
      }
    });
  }

  updateTheme(theme) {
    console.log('🎨 Switching theme to:', theme.name, theme.colors);
    
    // Update all lights
    this.lights.forEach((light, index) => {
      const colorIndex = light.userData.colorIndex || index % theme.colors.length;
      light.color.setHex(theme.colors[colorIndex]);
    });

    // Update all objects
    this.objects.forEach(({ mesh, type }) => {
      if (!mesh.material) return;

      const randomColorIndex = Math.floor(Math.random() * theme.colors.length);
      const newColor = theme.colors[randomColorIndex];

      if (mesh.material.color) {
        mesh.material.color.setHex(newColor);
      }

      if (mesh.material.emissive) {
        mesh.material.emissive.setHex(newColor);
      }

      if (mesh.children && mesh.children.length > 0) {
        mesh.children.forEach(child => {
          if (child.material && child.material.color) {
            child.material.color.setHex(newColor);
          }
        });
      }
    });

    this.createThemeChangeEffect();
  }

  createThemeChangeEffect() {
    const flash = document.createElement('div');
    flash.className = 'fixed inset-0 z-[60] pointer-events-none';
    flash.style.background = 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 70%)';
    flash.style.opacity = '0';
    document.body.appendChild(flash);

    flash.style.transition = 'opacity 0.3s';
    setTimeout(() => {
      flash.style.opacity = '1';
      setTimeout(() => {
        flash.style.opacity = '0';
        setTimeout(() => flash.remove(), 300);
      }, 100);
    }, 10);
  }

  updateCameraForSection(scrollY) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = scrollY / maxScroll;
    
    this.camera.position.y = -scrollProgress * 50;
    this.camera.rotation.z = Math.sin(scrollProgress * Math.PI) * 0.05;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    if (this.postProcessing) {
      this.postProcessing.resize();
    }
  }

  animate(scrollY) {
    requestAnimationFrame(() => this.animate(scrollY));

    this.updateCameraForSection(scrollY);

    this.objects.forEach(({ mesh, rotationSpeed, floatOffset, type, orbitAngle, orbitRadius, orbitY }) => {
      if (rotationSpeed) {
        mesh.rotation.x += rotationSpeed.x;
        mesh.rotation.y += rotationSpeed.y;
        mesh.rotation.z += rotationSpeed.z;
      }

      if (type === 'crystal' && floatOffset !== undefined) {
        mesh.position.y += Math.sin(Date.now() * 0.001 + floatOffset) * 0.01;
      }

      if (type === 'skill-sphere' && orbitAngle !== undefined) {
        const time = Date.now() * 0.001;
        const newAngle = orbitAngle + time * 0.2;
        mesh.position.x = Math.cos(newAngle) * orbitRadius;
        mesh.position.z = Math.sin(newAngle) * orbitRadius;
      }
    });

    const time = Date.now() * 0.001;
    this.animatedLight.position.x = Math.sin(time) * 10;
    this.animatedLight.position.z = Math.cos(time) * 10;
    this.animatedLight.position.y = Math.sin(time * 0.5) * 5;

    if (this.starfield) this.starfield.animate();
    if (this.cursorTrail) this.cursorTrail.animate();
    // REMOVED: if (this.hologram) this.hologram.animate(Date.now());

    if (this.postProcessing) {
      this.postProcessing.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
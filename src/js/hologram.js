import * as THREE from 'three';

export class HologramEffect {
  constructor(scene) {
    this.scene = scene;
    this.hologram = null;
    this.createHologram();
  }

  createHologram() {
    // Holographic shader material
    const vertexShader = `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float time;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        // Scan lines
        float scanline = sin(vUv.y * 100.0 + time * 5.0) * 0.5 + 0.5;
        
        // Fresnel effect
        vec3 viewDirection = normalize(cameraPosition - vPosition);
        float fresnel = pow(1.0 - dot(viewDirection, vNormal), 3.0);
        
        // Color
        vec3 color = vec3(0.0, 1.0, 1.0);
        
        // Combine effects
        vec3 finalColor = color * (fresnel + scanline * 0.3);
        float alpha = fresnel * 0.8 + scanline * 0.2;
        
        gl_FragColor = vec4(finalColor, alpha);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time: { value: 0 }
      },
      transparent: true,
      side: THREE.DoubleSide
    });

    const geometry = new THREE.TorusGeometry(1, 0.4, 16, 100);
    this.hologram = new THREE.Mesh(geometry, material);
    this.hologram.position.set(6, -8, 2);
    
    this.scene.add(this.hologram);
  }

  animate(time) {
    if (this.hologram) {
      this.hologram.material.uniforms.time.value = time * 0.001;
      this.hologram.rotation.x += 0.01;
      this.hologram.rotation.y += 0.01;
    }
  }
}
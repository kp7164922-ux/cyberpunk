/* ==========================================================================
   SCENE MANAGER - THREE.JS WEBGL RENDERER & CAMERA SYSTEM
   ========================================================================== */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.140.0/three.module.js';

export class SceneManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    
    // Core Three.js Setup
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });

    // Camera State
    this.baseFov = 65;
    this.targetFov = 65;
    this.cameraOffset = new THREE.Vector3(0, 3.5, 9); // Behind & above hovercraft
    this.shakeIntensity = 0;

    this.init();
  }

  init() {
    // Renderer Options
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // Atmospheric Fog (Seamless Horizon Transition)
    this.scene.background = new THREE.Color(0x09021a);
    this.scene.fog = new THREE.FogExp2(0x09021a, 0.015);

    // Initial Camera Positioning
    this.camera.position.copy(this.cameraOffset);
    this.camera.lookAt(0, 1, -10);

    // Lighting Setup
    this.setupLighting();

    // Window Resize Event
    window.addEventListener('resize', () => this.onWindowResize());
  }

  setupLighting() {
    // Ambient Atmosphere Light
    const ambientLight = new THREE.AmbientLight(0x3b156b, 0.8);
    this.scene.add(ambientLight);

    // Directional Sun Light (Magenta Glow)
    const sunLight = new THREE.DirectionalLight(0xff007f, 1.5);
    sunLight.position.set(0, 20, -100);
    this.scene.add(sunLight);

    // Dynamic Player Track Light (Cyan Glow)
    this.playerLight = new THREE.PointLight(0x00f0ff, 2, 25);
    this.playerLight.position.set(0, 3, 0);
    this.scene.add(this.playerLight);
  }

  // Camera Motion & FOV Warp Update
  updateCamera(playerPosition, isBoosting, delta) {
    // Smoothly follow player craft X position with subtle tilt
    const targetX = playerPosition.x * 0.7;
    const targetY = playerPosition.y + this.cameraOffset.y;
    const targetZ = playerPosition.z + this.cameraOffset.z;

    this.camera.position.x += (targetX - this.camera.position.x) * 0.1;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.1;
    this.camera.position.z += (targetZ - this.camera.position.z) * 0.1;

    // Camera Shake on Collision / Boost
    if (this.shakeIntensity > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - delta * 2.5);
    }

    // Dynamic FOV (Warp Speed effect during Nitro Boost)
    this.targetFov = isBoosting ? 82 : 65;
    if (Math.abs(this.camera.fov - this.targetFov) > 0.1) {
      this.camera.fov += (this.targetFov - this.camera.fov) * delta * 5;
      this.camera.updateProjectionMatrix();
    }

    // Camera Focus Point
    const lookTarget = new THREE.Vector3(
      playerPosition.x * 0.4,
      playerPosition.y + 0.5,
      playerPosition.z - 15
    );
    this.camera.lookAt(lookTarget);

    // Keep cyan point light locked near player craft
    this.playerLight.position.set(playerPosition.x, playerPosition.y + 2, playerPosition.z - 2);
  }

  triggerCameraShake(intensity = 0.4) {
    this.shakeIntensity = intensity;
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}

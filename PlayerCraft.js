/* ==========================================================================
   PLAYER CRAFT - 3D HOVERJET MODEL, PARTICLES & STEERING PHYSICS
   ========================================================================== */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.140.0/three.module.js';

export class PlayerCraft {
  constructor(scene) {
    this.scene = scene;
    
    // Transform State
    this.position = new THREE.Vector3(0, 1.2, 0);
    this.targetX = 0;
    this.moveSpeed = 16;
    this.xBound = 5.2;

    // Craft Group
    this.mesh = new THREE.Group();
    
    // Shield Dome
    this.hasShield = false;
    this.shieldMesh = null;

    // Thruster Particle System
    this.particles = [];

    this.init();
  }

  init() {
    this.createHovercraftModel();
    this.createShieldDome();
    this.createThrusterParticleEngine();
    
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  // Procedural 3D Cyber Hoverjet Model
  createHovercraftModel() {
    // Materials
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x120a2e,
      roughness: 0.3,
      metalness: 0.9,
      emissive: 0x21004a
    });

    const cyanNeonMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const pinkNeonMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
    
    const cockpitMat = new THREE.MeshPhysicalMaterial({
      color: 0x00f0ff,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9,
      opacity: 0.8,
      transparent: true
    });

    // Main Fuselage (Center Core)
    const bodyGeo = new THREE.ConeGeometry(0.9, 3.2, 5);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.rotation.x = -Math.PI / 2;
    this.mesh.add(bodyMesh);

    // Glass Cockpit Canopy
    const cockpitGeo = new THREE.SphereGeometry(0.55, 16, 16);
    cockpitGeo.scale(0.8, 0.6, 1.4);
    const cockpitMesh = new THREE.Mesh(cockpitGeo, cockpitMat);
    cockpitMesh.position.set(0, 0.3, -0.2);
    this.mesh.add(cockpitMesh);

    // Left Swept Wing
    const wingGeo = new THREE.BoxGeometry(2.2, 0.08, 1.2);
    const leftWing = new THREE.Mesh(wingGeo, bodyMat);
    leftWing.position.set(-1.2, 0, 0.4);
    leftWing.rotation.y = -0.3;
    this.mesh.add(leftWing);

    // Left Wing Neon Tip
    const leftTipGeo = new THREE.BoxGeometry(0.1, 0.15, 1.2);
    const leftTip = new THREE.Mesh(leftTipGeo, cyanNeonMat);
    leftTip.position.set(-2.3, 0, 0.4);
    this.mesh.add(leftTip);

    // Right Swept Wing
    const rightWing = new THREE.Mesh(wingGeo, bodyMat);
    rightWing.position.set(1.2, 0, 0.4);
    rightWing.rotation.y = 0.3;
    this.mesh.add(rightWing);

    // Right Wing Neon Tip
    const rightTip = new THREE.Mesh(leftTipGeo, pinkNeonMat);
    rightTip.position.set(2.3, 0, 0.4);
    this.mesh.add(rightTip);

    // Twin Rear Jet Engines
    const engineGeo = new THREE.CylinderGeometry(0.35, 0.4, 1.0, 12);
    
    const leftEngine = new THREE.Mesh(engineGeo, bodyMat);
    leftEngine.rotation.x = Math.PI / 2;
    leftEngine.position.set(-0.6, 0.05, 1.2);
    this.mesh.add(leftEngine);

    const rightEngine = new THREE.Mesh(engineGeo, bodyMat);
    rightEngine.rotation.x = Math.PI / 2;
    rightEngine.position.set(0.6, 0.05, 1.2);
    this.mesh.add(rightEngine);

    // Glowing Engine Nozzles
    const nozzleGeo = new THREE.CylinderGeometry(0.25, 0.3, 0.2, 12);
    const nozzleMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    
    const leftNozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    leftNozzle.rotation.x = Math.PI / 2;
    leftNozzle.position.set(-0.6, 0.05, 1.7);
    this.mesh.add(leftNozzle);

    const rightNozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    rightNozzle.rotation.x = Math.PI / 2;
    rightNozzle.position.set(0.6, 0.05, 1.7);
    this.mesh.add(rightNozzle);
  }

  // Glowing Shield Matrix Visual Dome
  createShieldDome() {
    const shieldGeo = new THREE.SphereGeometry(2.4, 24, 24);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0xff007f,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldMesh.visible = false;
    this.mesh.add(this.shieldMesh);
  }

  setShieldActive(active) {
    this.hasShield = active;
    if (this.shieldMesh) {
      this.shieldMesh.visible = active;
    }
  }

  // Particle Stream Engine for Jet Exhaust
  createThrusterParticleEngine() {
    const particleCount = 40;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
      positions[i * 3 + 2] = 1.8 + Math.random() * 2.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.25,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.particleSystem = new THREE.Points(geo, mat);
    this.mesh.add(this.particleSystem);
  }

  // Controls & Update
  steer(direction, delta) {
    // direction: -1 (left), +1 (right)
    this.targetX += direction * this.moveSpeed * delta;
    this.targetX = Math.max(-this.xBound, Math.min(this.xBound, this.targetX));
  }

  update(delta, isBoosting) {
    // Smooth Interpolation to target X
    const dx = this.targetX - this.mesh.position.x;
    this.mesh.position.x += dx * 12 * delta;

    // Bank/Roll Rotation into Turns
    const targetRoll = -dx * 0.35;
    this.mesh.rotation.z += (targetRoll - this.mesh.rotation.z) * 8 * delta;

    // Hover Bobbing (Pitch & Up/Down)
    const time = Date.now() * 0.003;
    this.mesh.position.y = this.position.y + Math.sin(time) * 0.12;
    this.mesh.rotation.x = Math.cos(time * 0.8) * 0.03;

    // Rotate Shield Mesh
    if (this.hasShield && this.shieldMesh) {
      this.shieldMesh.rotation.y += delta * 2;
    }

    // Animate Thruster Exhaust Particles
    const positions = this.particleSystem.geometry.attributes.position.array;
    const speedMult = isBoosting ? 2.5 : 1.0;
    
    for (let i = 0; i < positions.length / 3; i++) {
      positions[i * 3 + 2] += delta * 12 * speedMult;
      if (positions[i * 3 + 2] > 4.5) {
        positions[i * 3] = (Math.random() - 0.5) * (isBoosting ? 1.2 : 0.6);
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
        positions[i * 3 + 2] = 1.8;
      }
    }
    this.particleSystem.geometry.attributes.position.needsUpdate = true;
    
    // Update particle color/size based on Boost
    this.particleSystem.material.color.setHex(isBoosting ? 0xffe600 : 0x00f0ff);
  }

  reset() {
    this.targetX = 0;
    this.mesh.position.set(0, this.position.y, 0);
    this.mesh.rotation.set(0, 0, 0);
    this.setShieldActive(false);
  }
}

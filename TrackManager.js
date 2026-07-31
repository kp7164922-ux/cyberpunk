/* ==========================================================================
   TRACK MANAGER - ENDLESS PROCEDURAL TRACK & SYNTHWAVE HORIZON
   ========================================================================== */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.140.0/three.module.js';

export class TrackManager {
  constructor(scene) {
    this.scene = scene;
    
    // Track Geometry Configuration
    this.trackWidth = 14;
    this.chunkLength = 60;
    this.totalChunks = 6;
    this.chunks = [];

    // Movement & Speed
    this.gridOffsetZ = 0;

    this.init();
  }

  init() {
    this.createRetroSun();
    this.createTrackChunks();
    this.createCyberCityScenery();
  }

  // Giant Synthwave Sun Backdrop
  createRetroSun() {
    const sunGroup = new THREE.Group();
    sunGroup.position.set(0, 18, -200);

    // Glowing Sun Disc
    const sunGeo = new THREE.CircleGeometry(32, 64);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xff007f,
      side: THREE.DoubleSide
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunGroup.add(sunMesh);

    // Sun Horizon Sunburst Rings
    const ringGeo = new THREE.RingGeometry(33, 35, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe600, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    sunGroup.add(ringMesh);

    this.scene.add(sunGroup);
  }

  // Create Recyclable Track Segments
  createTrackChunks() {
    // Grid Material with Emissive Glow
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Draw Dark Purple Grid Tile
    ctx.fillStyle = '#0a031a';
    ctx.fillRect(0, 0, 256, 256);
    
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 256, 256);

    ctx.strokeStyle = '#9d00ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, 0); ctx.lineTo(128, 256);
    ctx.moveTo(0, 128); ctx.lineTo(256, 128);
    ctx.stroke();

    const gridTexture = new THREE.CanvasTexture(canvas);
    gridTexture.wrapS = THREE.RepeatWrapping;
    gridTexture.wrapT = THREE.RepeatWrapping;
    gridTexture.repeat.set(1, 6);
    this.gridTexture = gridTexture;

    for (let i = 0; i < this.totalChunks; i++) {
      const chunkGroup = new THREE.Group();
      const zPos = -i * this.chunkLength;

      // Floor Plane
      const floorGeo = new THREE.PlaneGeometry(this.trackWidth, this.chunkLength);
      const floorMat = new THREE.MeshStandardMaterial({
        map: gridTexture,
        roughness: 0.2,
        metalness: 0.8,
        emissive: 0x09021a
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = 0;
      chunkGroup.add(floorMesh);

      // Glowing Side Rails (Left & Right Neon Beams)
      const railGeo = new THREE.CylinderGeometry(0.2, 0.2, this.chunkLength, 8);
      
      const leftRailMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const leftRail = new THREE.Mesh(railGeo, leftRailMat);
      leftRail.rotation.x = Math.PI / 2;
      leftRail.position.set(-this.trackWidth / 2, 0.2, 0);
      chunkGroup.add(leftRail);

      const rightRailMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
      const rightRail = new THREE.Mesh(railGeo, rightRailMat);
      rightRail.rotation.x = Math.PI / 2;
      rightRail.position.set(this.trackWidth / 2, 0.2, 0);
      chunkGroup.add(rightRail);

      // Sci-Fi Archway on every 2nd chunk
      if (i % 2 === 0) {
        const arch = this.createCyberArch();
        arch.position.set(0, 0, -this.chunkLength / 2);
        chunkGroup.add(arch);
      }

      chunkGroup.position.z = zPos;
      this.scene.add(chunkGroup);
      this.chunks.push(chunkGroup);
    }
  }

  createCyberArch() {
    const archGroup = new THREE.Group();
    const archMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    // Top Beam
    const topGeo = new THREE.BoxGeometry(this.trackWidth + 2, 0.4, 0.6);
    const topMesh = new THREE.Mesh(topGeo, archMat);
    topMesh.position.y = 7;
    archGroup.add(topMesh);

    // Left Pillar
    const pillarGeo = new THREE.BoxGeometry(0.6, 7, 0.6);
    const leftPillar = new THREE.Mesh(pillarGeo, archMat);
    leftPillar.position.set(-this.trackWidth / 2 - 0.7, 3.5, 0);
    archGroup.add(leftPillar);

    // Right Pillar
    const rightPillar = new THREE.Mesh(pillarGeo, archMat);
    rightPillar.position.set(this.trackWidth / 2 + 0.7, 3.5, 0);
    archGroup.add(rightPillar);

    return archGroup;
  }

  // Distant Cyberpunk Skyscrapers
  createCyberCityScenery() {
    const cityGroup = new THREE.Group();
    const buildingMat = new THREE.MeshStandardMaterial({
      color: 0x0a041c,
      wireframe: true,
      emissive: 0x240046
    });

    for (let i = 0; i < 30; i++) {
      const height = Math.random() * 40 + 20;
      const width = Math.random() * 8 + 6;
      const geo = new THREE.BoxGeometry(width, height, width);
      const building = new THREE.Mesh(geo, buildingMat);

      const side = Math.random() > 0.5 ? 1 : -1;
      const posX = side * (Math.random() * 30 + 25);
      const posZ = -Math.random() * 250;

      building.position.set(posX, height / 2, posZ);
      cityGroup.add(building);
    }

    this.scene.add(cityGroup);
  }

  // Dynamic Movement & Recycling Chunks
  update(speed, delta) {
    const moveDistance = speed * delta;
    this.gridOffsetZ += moveDistance * 0.05;
    if (this.gridTexture) {
      this.gridTexture.offset.y = this.gridOffsetZ % 1;
    }

    // Scroll chunks towards camera
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      chunk.position.z += moveDistance;

      // Recycle chunk when it moves behind camera
      if (chunk.position.z > 30) {
        let furthestZ = 0;
        for (let j = 0; j < this.chunks.length; j++) {
          if (this.chunks[j].position.z < furthestZ) {
            furthestZ = this.chunks[j].position.z;
          }
        }
        chunk.position.z = furthestZ - this.chunkLength;
      }
    }
  }
}

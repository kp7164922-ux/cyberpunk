/* ==========================================================================
   OBSTACLE MANAGER - PROCEDURAL SPAWNER & ITEM ENGINE
   ========================================================================== */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.140.0/three.module.js';

export class ObstacleManager {
  constructor(scene) {
    this.scene = scene;

    this.activeObstacles = [];
    this.activeItems = [];
    this.spawnTimer = 0;
    this.spawnInterval = 1.6; // Seconds between spawns

    // Available Lanes (-4.2, 0, 4.2 X positions)
    this.lanes = [-4.2, 0, 4.2];

    this.initMaterials();
  }

  initMaterials() {
    // Obstacle Materials
    this.wallMat = new THREE.MeshStandardMaterial({
      color: 0xff004c,
      roughness: 0.1,
      metalness: 0.8,
      emissive: 0x990022,
      transparent: true,
      opacity: 0.85
    });

    this.droneMat = new THREE.MeshBasicMaterial({ color: 0xffe600, wireframe: true });
    this.droneCoreMat = new THREE.MeshBasicMaterial({ color: 0xff004c });

    // Power-Up Materials
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    this.shieldMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
    this.nitroMat = new THREE.MeshBasicMaterial({ color: 0xffe600 });
    this.magnetMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });
  }

  // --- SPAWN LOGIC ---

  update(speed, delta, playerPos, isMagnetActive) {
    // Update Active Obstacles
    for (let i = this.activeObstacles.length - 1; i >= 0; i--) {
      const obs = this.activeObstacles[i];
      obs.mesh.position.z += speed * delta;

      // Rotation animations
      if (obs.type === 'drone') {
        obs.mesh.rotation.y += delta * 3;
        obs.mesh.rotation.x += delta * 2;
      }

      // Recycle past player
      if (obs.mesh.position.z > 15) {
        this.scene.remove(obs.mesh);
        this.activeObstacles.splice(i, 1);
      }
    }

    // Update Active Power-up Items
    for (let i = this.activeItems.length - 1; i >= 0; i--) {
      const item = this.activeItems[i];
      item.mesh.position.z += speed * delta;
      item.mesh.rotation.y += delta * 4; // Continuous rotate

      // Magnet Pulse Effect
      if (isMagnetActive && item.type === 'datacore' && item.mesh.position.z > -40) {
        const dx = playerPos.x - item.mesh.position.x;
        item.mesh.position.x += dx * 8 * delta;
      }

      // Recycle past player
      if (item.mesh.position.z > 15) {
        this.scene.remove(item.mesh);
        this.activeItems.splice(i, 1);
      }
    }

    // Timer Spawning
    this.spawnTimer += delta;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnWave();
    }
  }

  spawnWave() {
    // Pick 1 or 2 occupied lanes
    const availableLanes = [...this.lanes];
    const laneIndex = Math.floor(Math.random() * availableLanes.length);
    const chosenLane = availableLanes.splice(laneIndex, 1)[0];

    // Spawn Obstacle or Item
    const rand = Math.random();
    if (rand < 0.65) {
      this.spawnObstacle(chosenLane);
    } else {
      this.spawnPowerUp(chosenLane);
    }

    // Chance to spawn item in free lane
    if (availableLanes.length > 0 && Math.random() < 0.5) {
      const freeLane = availableLanes[Math.floor(Math.random() * availableLanes.length)];
      this.spawnPowerUp(freeLane);
    }
  }

  spawnObstacle(xPos) {
    const obstacleGroup = new THREE.Group();
    const typeRand = Math.random();
    let obsType = 'wall';

    if (typeRand < 0.6) {
      // Cyber Barrier Wall
      obsType = 'wall';
      const geo = new THREE.BoxGeometry(3.6, 2.8, 0.6);
      const mesh = new THREE.Mesh(geo, this.wallMat);
      mesh.position.y = 1.4;
      obstacleGroup.add(mesh);
    } else {
      // Rotating Drone Core
      obsType = 'drone';
      const outerGeo = new THREE.OctahedronGeometry(1.2, 0);
      const outerMesh = new THREE.Mesh(outerGeo, this.droneMat);
      obstacleGroup.add(outerMesh);

      const innerGeo = new THREE.SphereGeometry(0.5, 12, 12);
      const innerMesh = new THREE.Mesh(innerGeo, this.droneCoreMat);
      obstacleGroup.add(innerMesh);

      obstacleGroup.position.y = 1.4;
    }

    obstacleGroup.position.set(xPos, obstacleGroup.position.y, -140);
    this.scene.add(obstacleGroup);

    this.activeObstacles.push({
      mesh: obstacleGroup,
      type: obsType,
      radius: 1.5
    });
  }

  spawnPowerUp(xPos) {
    const itemGroup = new THREE.Group();
    const typeRand = Math.random();
    let itemType = 'datacore';
    let mat = this.coreMat;

    if (typeRand < 0.6) {
      itemType = 'datacore';
      mat = this.coreMat;
      const geo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      const mesh = new THREE.Mesh(geo, mat);
      itemGroup.add(mesh);
    } else if (typeRand < 0.75) {
      itemType = 'shield';
      mat = this.shieldMat;
      const geo = new THREE.IcosahedronGeometry(0.7, 0);
      const mesh = new THREE.Mesh(geo, mat);
      itemGroup.add(mesh);
    } else if (typeRand < 0.9) {
      itemType = 'nitro';
      mat = this.nitroMat;
      const geo = new THREE.ConeGeometry(0.6, 1.2, 5);
      const mesh = new THREE.Mesh(geo, mat);
      itemGroup.add(mesh);
    } else {
      itemType = 'magnet';
      mat = this.magnetMat;
      const geo = new THREE.TorusGeometry(0.5, 0.2, 8, 16);
      const mesh = new THREE.Mesh(geo, mat);
      itemGroup.add(mesh);
    }

    itemGroup.position.set(xPos, 1.2, -140);
    this.scene.add(itemGroup);

    this.activeItems.push({
      mesh: itemGroup,
      type: itemType,
      radius: 1.1
    });
  }

  removeItem(item) {
    const idx = this.activeItems.indexOf(item);
    if (idx !== -1) {
      this.scene.remove(item.mesh);
      this.activeItems.splice(idx, 1);
    }
  }

  reset() {
    this.activeObstacles.forEach(obs => this.scene.remove(obs.mesh));
    this.activeItems.forEach(item => this.scene.remove(item.mesh));
    this.activeObstacles = [];
    this.activeItems = [];
    this.spawnTimer = 0;
  }
}

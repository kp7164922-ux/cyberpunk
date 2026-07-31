/* ==========================================================================
   CYBERPUNK NEON RUNNER 3D - MAIN GAME ENTRY POINT
   ========================================================================== */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.140.0/three.module.js';
import { SceneManager } from './engine/SceneManager.js';
import { TrackManager } from './engine/TrackManager.js';
import { PlayerCraft } from './gameplay/PlayerCraft.js';
import { ObstacleManager } from './gameplay/ObstacleManager.js';
import { GameSystem, GAME_STATE } from './gameplay/GameSystem.js';
import { UIManager } from './ui/UIManager.js';
import { audioEngine } from './audio/AudioEngine.js';

class CyberpunkGame {
  constructor() {
    this.clock = new THREE.Clock();
    
    // Core Managers
    this.sceneManager = new SceneManager('game-canvas');
    this.trackManager = new TrackManager(this.sceneManager.scene);
    this.playerCraft = new PlayerCraft(this.sceneManager.scene);
    this.obstacleManager = new ObstacleManager(this.sceneManager.scene);
    
    this.gameSystem = new GameSystem();
    this.uiManager = new UIManager(this.gameSystem);

    // Inputs State
    this.keys = { left: false, right: false };

    this.init();
  }

  init() {
    this.setupInputListeners();
    
    // Reset handler when starting/restarting game
    this.gameSystem.addStateChangeListener(state => {
      if (state === GAME_STATE.PLAYING && this.clock.elapsedTime > 0.5) {
        // Reset gameplay objects
        this.playerCraft.reset();
        this.obstacleManager.reset();
      }
    });

    // Kick off animation loop
    this.animate();
  }

  setupInputListeners() {
    // Keyboard Controls
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;

      if (e.code === 'Space') {
        e.preventDefault();
        this.gameSystem.triggerNitroBoost(this.uiManager);
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.gameSystem.state === GAME_STATE.PLAYING) {
          this.gameSystem.pauseRun();
        } else if (this.gameSystem.state === GAME_STATE.PAUSED) {
          this.gameSystem.resumeRun();
        }
      }
    });

    window.addEventListener('keyup', e => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
    });

    // Touch & Pointer Steering for Mobile / Mouse Drag
    let isPointerDown = false;
    let startX = 0;

    window.addEventListener('pointerdown', e => {
      if (this.gameSystem.state === GAME_STATE.PLAYING) {
        isPointerDown = true;
        startX = e.clientX;
      }
    });

    window.addEventListener('pointermove', e => {
      if (isPointerDown && this.gameSystem.state === GAME_STATE.PLAYING) {
        const deltaX = e.clientX - startX;
        if (deltaX < -15) {
          this.keys.left = true;
          this.keys.right = false;
        } else if (deltaX > 15) {
          this.keys.right = true;
          this.keys.left = false;
        } else {
          this.keys.left = false;
          this.keys.right = false;
        }
      }
    });

    window.addEventListener('pointerup', () => {
      isPointerDown = false;
      this.keys.left = false;
      this.keys.right = false;
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(0.1, this.clock.getDelta());

    if (this.gameSystem.state === GAME_STATE.PLAYING) {
      // 1. Process Steering Inputs
      if (this.keys.left) this.playerCraft.steer(-1, delta);
      if (this.keys.right) this.playerCraft.steer(1, delta);

      // 2. Update Gameplay Logic & Collisions
      this.gameSystem.update(delta, this.playerCraft, this.obstacleManager, this.sceneManager, this.uiManager);

      // 3. Move Endless Track Chunks
      const effectiveSpeed = this.gameSystem.isNitroBoosting ? 
        this.gameSystem.currentSpeed * 1.8 : 
        this.gameSystem.currentSpeed;
        
      this.trackManager.update(effectiveSpeed, delta);

      // 4. Update Hovercraft Physics & Exhaust
      this.playerCraft.update(delta, this.gameSystem.isNitroBoosting);

      // 5. Update Camera Position & FOV Warp
      this.sceneManager.updateCamera(this.playerCraft.mesh.position, this.gameSystem.isNitroBoosting, delta);

      // 6. Update Telemetry HUD
      this.uiManager.updateHUD(this.gameSystem, this.playerCraft);
    } else {
      // Slow idle camera drift during Start / Game Over screen
      this.playerCraft.update(delta, false);
      this.trackManager.update(10, delta);
      this.sceneManager.updateCamera(this.playerCraft.mesh.position, false, delta);
    }

    // Render 3D Scene
    this.sceneManager.render();
  }
}

// Start Game Instance on DOM Content Loaded
window.addEventListener('DOMContentLoaded', () => {
  new CyberpunkGame();
});

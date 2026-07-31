/* ==========================================================================
   GAME SYSTEM - COLLISION ENGINE, SCORE TRACKING & DIFFICULTY CURVE
   ========================================================================== */

import { audioEngine } from '../audio/AudioEngine.js';

export const GAME_STATE = {
  START: 'START',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER'
};

export class GameSystem {
  constructor() {
    this.state = GAME_STATE.START;

    // Metrics
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('cyberpunk_high_score') || '0', 10);
    this.multiplier = 1;
    this.distance = 0;
    this.datacoresCollected = 0;

    // Speed Progression
    this.baseSpeed = 35;
    this.currentSpeed = 35;
    this.maxSpeed = 75;
    this.speedRecord = 35;

    // Meters & Power-Up Durations
    this.nitroCharge = 0; // 0 to 100%
    this.isNitroBoosting = false;
    this.nitroTimer = 0;

    this.isMagnetActive = false;
    this.magnetTimer = 0;

    this.onStateChangeCallbacks = [];
  }

  startRun() {
    this.state = GAME_STATE.PLAYING;
    this.score = 0;
    this.multiplier = 1;
    this.distance = 0;
    this.datacoresCollected = 0;
    this.currentSpeed = this.baseSpeed;
    this.speedRecord = this.baseSpeed;
    this.nitroCharge = 0;
    this.isNitroBoosting = false;
    this.isMagnetActive = false;

    audioEngine.startSynthwaveBassline();
    this.notifyStateChange();
  }

  pauseRun() {
    if (this.state === GAME_STATE.PLAYING) {
      this.state = GAME_STATE.PAUSED;
      audioEngine.stopSynthwaveBassline();
      this.notifyStateChange();
    }
  }

  resumeRun() {
    if (this.state === GAME_STATE.PAUSED) {
      this.state = GAME_STATE.PLAYING;
      audioEngine.startSynthwaveBassline();
      this.notifyStateChange();
    }
  }

  endRun(sceneManager, uiManager) {
    this.state = GAME_STATE.GAMEOVER;
    audioEngine.stopSynthwaveBassline();
    audioEngine.playExplosion();

    sceneManager.triggerCameraShake(0.8);
    uiManager.triggerHitFlash();

    // Check High Score
    if (this.score > this.highScore) {
      this.highScore = Math.floor(this.score);
      localStorage.setItem('cyberpunk_high_score', this.highScore.toString());
    }

    this.notifyStateChange();
  }

  // Active Update Loop
  update(delta, playerCraft, obstacleManager, sceneManager, uiManager) {
    if (this.state !== GAME_STATE.PLAYING) return;

    // 1. Ramp Speed & Distance
    this.currentSpeed = Math.min(this.maxSpeed, this.currentSpeed + delta * 0.5);
    const effectiveSpeed = this.isNitroBoosting ? this.currentSpeed * 1.8 : this.currentSpeed;
    
    if (effectiveSpeed > this.speedRecord) {
      this.speedRecord = effectiveSpeed;
    }

    this.distance += effectiveSpeed * delta * 0.1;
    this.score += effectiveSpeed * delta * this.multiplier * 0.5;

    // 2. Nitro Boost Active Timer
    if (this.isNitroBoosting) {
      this.nitroTimer -= delta;
      this.nitroCharge = Math.max(0, (this.nitroTimer / 5.0) * 100);
      if (this.nitroTimer <= 0) {
        this.isNitroBoosting = false;
        uiManager.setSpeedBoostOverlay(false);
      }
    }

    // 3. Magnet Active Timer
    if (this.isMagnetActive) {
      this.magnetTimer -= delta;
      if (this.magnetTimer <= 0) {
        this.isMagnetActive = false;
      }
    }

    // 4. Update Obstacles & Items
    obstacleManager.update(effectiveSpeed, delta, playerCraft.mesh.position, this.isMagnetActive);

    // 5. Collision Checks
    const playerPos = playerCraft.mesh.position;

    // A. Check Obstacles
    for (let i = obstacleManager.activeObstacles.length - 1; i >= 0; i--) {
      const obs = obstacleManager.activeObstacles[i];
      const dist = playerPos.distanceTo(obs.mesh.position);

      if (dist < obs.radius + 0.6) {
        if (this.isNitroBoosting) {
          // Smash obstacle effortlessly during hyper nitro!
          obstacleManager.scene.remove(obs.mesh);
          obstacleManager.activeObstacles.splice(i, 1);
          sceneManager.triggerCameraShake(0.3);
          audioEngine.playExplosion();
          this.score += 500;
        } else if (playerCraft.hasShield) {
          // Break Shield Matrix
          playerCraft.setShieldActive(false);
          obstacleManager.scene.remove(obs.mesh);
          obstacleManager.activeObstacles.splice(i, 1);
          sceneManager.triggerCameraShake(0.4);
          uiManager.triggerHitFlash();
          audioEngine.playShieldPowerUp();
        } else {
          // Player Crash!
          this.endRun(sceneManager, uiManager);
          return;
        }
      }
    }

    // B. Check Power-up Items
    for (let i = obstacleManager.activeItems.length - 1; i >= 0; i--) {
      const item = obstacleManager.activeItems[i];
      const dist = playerPos.distanceTo(item.mesh.position);

      if (dist < item.radius + 0.8) {
        this.handleItemPickup(item, playerCraft, uiManager);
        obstacleManager.removeItem(item);
      }
    }
  }

  // Trigger Nitro Boost manually if charge is 100%
  triggerNitroBoost(uiManager) {
    if (this.state === GAME_STATE.PLAYING && this.nitroCharge >= 100 && !this.isNitroBoosting) {
      this.isNitroBoosting = true;
      this.nitroTimer = 5.0; // 5 seconds hyper boost
      audioEngine.playNitroBoost();
      uiManager.setSpeedBoostOverlay(true);
    }
  }

  handleItemPickup(item, playerCraft, uiManager) {
    switch (item.type) {
      case 'datacore':
        this.datacoresCollected++;
        this.score += 1000 * this.multiplier;
        this.multiplier = Math.min(8, this.multiplier + 1);
        // Build nitro meter slightly on core collect
        if (!this.isNitroBoosting) {
          this.nitroCharge = Math.min(100, this.nitroCharge + 15);
        }
        audioEngine.playCollectCore();
        break;

      case 'shield':
        playerCraft.setShieldActive(true);
        audioEngine.playShieldPowerUp();
        break;

      case 'nitro':
        this.nitroCharge = 100; // Instantly ready
        audioEngine.playNitroBoost();
        break;

      case 'magnet':
        this.isMagnetActive = true;
        this.magnetTimer = 8.0; // 8 seconds magnet pulse
        audioEngine.playCollectCore();
        break;
    }
  }

  addStateChangeListener(callback) {
    this.onStateChangeCallbacks.push(callback);
  }

  notifyStateChange() {
    this.onStateChangeCallbacks.forEach(cb => cb(this.state));
  }
}

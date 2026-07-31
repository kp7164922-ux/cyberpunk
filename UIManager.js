/* ==========================================================================
   UI MANAGER - HUD TELEMETRY & SCREEN CONTROLLER
   ========================================================================== */

import { GAME_STATE } from '../gameplay/GameSystem.js';
import { audioEngine } from '../audio/AudioEngine.js';

export class UIManager {
  constructor(gameSystem) {
    this.gameSystem = gameSystem;

    // Screens
    this.startScreen = document.getElementById('start-screen');
    this.hud = document.getElementById('hud');
    this.pauseScreen = document.getElementById('pause-screen');
    this.gameOverScreen = document.getElementById('game-over-screen');
    this.fxOverlay = document.getElementById('fx-overlay');

    // HUD Elements
    this.hudScore = document.getElementById('hud-score');
    this.hudMultiplier = document.getElementById('hud-multiplier');
    this.hudSpeed = document.getElementById('hud-speed');
    this.hudShieldBar = document.getElementById('hud-shield-bar');
    this.hudShieldText = document.getElementById('hud-shield-text');
    this.hudNitroBar = document.getElementById('hud-nitro-bar');
    this.hudNitroText = document.getElementById('hud-nitro-text');
    this.hudPowerups = document.getElementById('hud-powerups');

    // Stats
    this.startHighScore = document.getElementById('start-high-score');
    this.goScore = document.getElementById('go-score');
    this.goHighScore = document.getElementById('go-high-score');
    this.goDistance = document.getElementById('go-distance');
    this.goCores = document.getElementById('go-cores');
    this.goMaxSpeed = document.getElementById('go-max-speed');

    this.initEvents();
  }

  initEvents() {
    // Start Button
    document.getElementById('btn-start').addEventListener('click', () => {
      audioEngine.init();
      audioEngine.playClick();
      this.gameSystem.startRun();
    });

    // Resume Button
    document.getElementById('btn-resume').addEventListener('click', () => {
      audioEngine.playClick();
      this.gameSystem.resumeRun();
    });

    // Pause Restart Button
    document.getElementById('btn-restart-pause').addEventListener('click', () => {
      audioEngine.playClick();
      this.gameSystem.startRun();
    });

    // Audio Toggle Button
    const audioBtn = document.getElementById('btn-audio-toggle');
    audioBtn.addEventListener('click', () => {
      const isMuted = audioEngine.toggleMute();
      audioBtn.textContent = `AUDIO: ${isMuted ? 'OFF' : 'ON'}`;
      audioEngine.playClick();
    });

    // Retry / Re-launch Button
    document.getElementById('btn-retry').addEventListener('click', () => {
      audioEngine.playClick();
      this.gameSystem.startRun();
    });

    // Main Menu Button
    document.getElementById('btn-menu').addEventListener('click', () => {
      audioEngine.playClick();
      this.gameSystem.state = GAME_STATE.START;
      this.gameSystem.notifyStateChange();
    });

    // Listen to Game System State Changes
    this.gameSystem.addStateChangeListener(state => this.onStateChange(state));

    // Update Start High Score
    this.updateStartHighScore();
  }

  updateStartHighScore() {
    this.startHighScore.textContent = this.formatScore(this.gameSystem.highScore);
  }

  onStateChange(state) {
    // Hide all screens
    this.startScreen.classList.add('hidden');
    this.hud.classList.add('hidden');
    this.pauseScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');

    switch (state) {
      case GAME_STATE.START:
        this.updateStartHighScore();
        this.startScreen.classList.remove('hidden');
        break;

      case GAME_STATE.PLAYING:
        this.hud.classList.remove('hidden');
        break;

      case GAME_STATE.PAUSED:
        this.hud.classList.remove('hidden');
        this.pauseScreen.classList.remove('hidden');
        break;

      case GAME_STATE.GAMEOVER:
        this.populateGameOverStats();
        this.gameOverScreen.classList.remove('hidden');
        break;
    }
  }

  updateHUD(gameSystem, playerCraft) {
    if (gameSystem.state !== GAME_STATE.PLAYING && gameSystem.state !== GAME_STATE.PAUSED) return;

    // Score & Multiplier
    this.hudScore.textContent = this.formatScore(Math.floor(gameSystem.score));
    this.hudMultiplier.textContent = `x${gameSystem.multiplier}`;

    // Speed Display (Scale unit for display)
    const displaySpeed = Math.floor(gameSystem.isNitroBoosting ? gameSystem.currentSpeed * 6.5 : gameSystem.currentSpeed * 4.2);
    this.hudSpeed.textContent = displaySpeed;

    // Shield Bar
    const shieldActive = playerCraft.hasShield;
    this.hudShieldBar.style.width = shieldActive ? '100%' : '0%';
    this.hudShieldText.textContent = shieldActive ? 'ACTIVE' : 'DEPLETED';
    this.hudShieldText.style.color = shieldActive ? 'var(--neon-pink)' : '#666';

    // Nitro Bar
    this.hudNitroBar.style.width = `${gameSystem.nitroCharge}%`;
    if (gameSystem.isNitroBoosting) {
      this.hudNitroText.textContent = 'HYPER BOOST ACTIVE!';
      this.hudNitroText.style.color = 'var(--neon-yellow)';
    } else if (gameSystem.nitroCharge >= 100) {
      this.hudNitroText.textContent = 'READY [SPACE]';
      this.hudNitroText.style.color = 'var(--neon-cyan)';
    } else {
      this.hudNitroText.textContent = `${Math.floor(gameSystem.nitroCharge)}% CHARGING`;
      this.hudNitroText.style.color = '#888';
    }

    // Powerup Badges
    this.updatePowerupBadges(gameSystem);
  }

  updatePowerupBadges(gameSystem) {
    this.hudPowerups.innerHTML = '';
    
    if (gameSystem.isMagnetActive) {
      const badge = document.createElement('div');
      badge.className = 'powerup-badge';
      badge.textContent = `MAGNET PULSE (${Math.ceil(gameSystem.magnetTimer)}s)`;
      this.hudPowerups.appendChild(badge);
    }
  }

  populateGameOverStats() {
    this.goScore.textContent = this.formatScore(Math.floor(this.gameSystem.score));
    this.goHighScore.textContent = this.formatScore(this.gameSystem.highScore);
    this.goDistance.textContent = `${Math.floor(this.gameSystem.distance * 10)}m`;
    this.goCores.textContent = this.gameSystem.datacoresCollected;
    this.goMaxSpeed.textContent = `${Math.floor(this.gameSystem.speedRecord * 4.5)} km/h`;
  }

  triggerHitFlash() {
    this.fxOverlay.classList.add('hit-flash');
    setTimeout(() => this.fxOverlay.classList.remove('hit-flash'), 250);
  }

  setSpeedBoostOverlay(active) {
    if (active) {
      this.fxOverlay.classList.add('speed-boost');
    } else {
      this.fxOverlay.classList.remove('speed-boost');
    }
  }

  formatScore(num) {
    return num.toString().padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
}

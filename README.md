# 🏎️ Cyberpunk Neon Runner 3D

> High-speed 3D synthwave endless runner game built with **Three.js**, **WebGL**, **Web Audio API**, and **Vanilla CSS Glassmorphism**.

![Cyberpunk Neon Runner](https://img.shields.io/badge/Status-Playable-00f0ff?style=for-the-badge)
![Three.js](https://img.shields.io/badge/Three.js-v0.140.0-ff007f?style=for-the-badge)
![WebGL](https://img.shields.io/badge/WebGL-60_FPS-ffe600?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-9d00ff?style=for-the-badge)

---

## 🎮 Game Overview

Pilot your high-speed 3D hovercraft down an endless neon grid track! Avoid Cyber Barriers and rogue Octagonal Drones, collect Data Cores to build up your score multiplier (up to **x8**), activate **Shield Matrix** protection, and unleash **Hyper Nitro Boost** to smash through obstacles at supersonic speeds!

---

## 🌟 Key Features

* **3D WebGL Graphics Engine**: Emissive neon wireframes, atmospheric exponential fog, dynamic camera tilt/shake, and a retro synthwave horizon sun.
* **Hovercraft Flight Physics**: Banking wing-tip rotation into turns with twin-engine particle thruster exhaust streams.
* **Procedural Track & Scenery**: Endless recycling grid track with side rails, archways, and wireframe skyscraper backdrops.
* **Procedural Web Audio Synth**: Built-in 80s synthwave bassline synthesizer and retro sound effects (thruster hums, shield power-ups, nitro boost WHOOSH, explosion crashes).
* **Power-Ups & Items**:
  * 💎 **Data Core**: +1,000 score & boosts multiplier up to **x8**.
  * 🛡️ **Shield Matrix**: Grants 1-hit protection dome.
  * ⚡ **Nitro Boost**: 5 seconds of hyper-speed invincibility & screen warp.
  * 🧲 **Magnet Core**: Pulls nearby Data Cores to hovercraft.
* **Glassmorphism Telemetry HUD**: Speedometer, distance counter, score display, active power-up timers, and local high score tracking (`localStorage`).

---

## 🕹️ Controls

| Control | Action |
| :--- | :--- |
| <kbd>A</kbd> / <kbd>D</kbd> or <kbd>←</kbd> / <kbd>→</kbd> | Steer Left / Right |
| <kbd>SPACE</kbd> | Activate Hyper Nitro Boost (when 100% full) |
| <kbd>ESC</kbd> or <kbd>P</kbd> | Pause Game / Toggle Audio |
| **Touch / Mouse Drag** | Swipe left or right to steer |

---

## 🛠️ Project Structure

```
├── index.html                 # Game canvas viewport & UI overlays
├── style.css                  # Cyberpunk dark theme & HUD styling
├── server.js                  # Node static HTTP server for local testing
└── src/
    ├── main.js                # Game initialization & render loop
    ├── audio/
    │   └── AudioEngine.js     # Web Audio API synthesizer
    ├── engine/
    │   ├── SceneManager.js    # Three.js scene, camera & lighting
    │   └── TrackManager.js    # Endless track generator & sun backdrop
    ├── gameplay/
    │   ├── PlayerCraft.js     # 3D hoverjet craft & thruster particles
    │   ├── ObstacleManager.js # Cyber walls, drones & item spawner
    │   └── GameSystem.js      # Collision engine, score & speed curve
    └── ui/
        └── UIManager.js       # HUD telemetry & overlay manager
```

---

## 🚀 How to Run Locally

1. Clone or download this repository.
2. Open terminal in the project directory and run:
   ```bash
   node server.js
   ```
3. Open your browser to:
   ```
   http://localhost:3000
   ```

---

## 📜 License

Distributed under the MIT License. Feel free to fork, modify, and build your own game features!

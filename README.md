# HYDRA-198X: BATTLESTATION CO-OP RAID

![Gameplay](docs/gameplay_10s.gif)

**GAME OVER 2026 Game Jam  Decentraland SDK 7**

A 5-minute co-op final-boss raid. You are not a hero  you are a battlestation gunner behind a heavy 80s periscope, facing a giant cyber-hydra in the stratosphere.

---

## Table of Contents
1. [Prototype Status](#prototype-status)
2. [Gameplay Loop](#gameplay-loop)
3. [Controls](#controls)
4. [Scene Layout](#scene-layout)
5. [Implemented Features](#implemented-features)
6. [Project Structure](#project-structure)
7. [Build & Run](#build--run)
8. [Audio](#audio)
9. [Credits](#credits)
10. [Design Docs](#design-docs)
11. [Backlog](#backlog)

---

## Prototype Status

**Playable prototype**  solo and co-op skeleton are in place. The full 5-minute loop is playable with primitive/low-poly assets and placeholder UI.

---

## Gameplay Loop

1. Spawn directly behind a battlestation turret, Hydra already visible.
2. `E` toggles periscope (first-person) view with inertial reticle lag.
3. Destroy all three heads together to expose the core.
4. Heads stay down for 20s, then return with +25% armor.
5. When all heads are down, the core opens; burn it before the timer hits `00:00`.
6. Dragon's Breath is telegraphed  drop the periscope and raise the shield.
7. If your turret dies, you spend 60s in the spectral Limbo balcony.

---

## Controls

| Action | Input |
|---|---|
| Toggle periscope | `E` (`IA_ACTION_3`) |
| Fire turret | `Left Click` in periscope |
| Raise/refresh shield | `Right Mouse` (`IA_SECONDARY`) |
| Debug tuning panel | `F4` (`IA_ACTION_4`) |

---

## Scene Layout

- **Parcels:** 55 (80m  80m), base `0,0`
- **Center:** `(40, 40)`
- **Neutral Zone / Firing Platform:** `(40, 0.5, 32)`
- **Turrets:** `(24/40/56, 1.2, 32)`
- **Boss Arena:** `(40, 0.5, 48)`
- **Hydra heads:** `(28/40/52, 9/5/9, 48)`
- **Core:** `(40, 8.5, 48)`
- **Limbo:** `(68, 6, 28)`

---

## Implemented Features

- [x] 5-minute countdown timer with victory/defeat states
- [x] 3 battlestation turrets with GLB models (`assets/models/turret.glb`)
- [x] Periscope first-person toggle via `CameraModeArea`
- [x] Inertial/lagging reticle (`periscope.ts`)
- [x] Hitscan shooting with head/core ray-sphere collisions
- [x] Dynamic damage scaling for JIP (`session.damageScale`)
- [x] Player enter/leave tracking (`onEnterScene` / `onLeaveScene`)
- [x] Shield bubble with cooldown (`battlestation.ts`)
- [x] 3 regenerating low-poly hydra heads (`assets/models/hydra_head.glb`)
- [x] Low-poly pulsing core (`assets/models/hydra_core.glb`)
- [x] Telegraphed Dragon's Breath AOE + projectile attacks
- [x] 60-second Penalty Limbo with auto-redeploy
- [x] Victory cascade explosions + `MISSION ACCOMPLISHED` overlay
- [x] Play Again restart button
- [x] Shot / hit / accuracy tracking
- [x] Debug tuning panel (`F4`)
- [x] Freesound-sourced 8-file SFX pack with pitch jitter
- [x] Billboarded zone labels and 55 grass ground

---

## Project Structure

```
src/
  index.ts                  Entry point and system registration
  config.ts                 Scene layout + live-tunable tuning values
  core/events.ts            Typed event emitters
  core/audio.ts             Audio bus (8 SFX, pitch jitter, loops)
  core/vfx.ts               Particle burst helpers
  state/session.ts          Player/JIP state, timer, limbo, stats
  entities/arena.ts         Ground, deck, boss platform, side structures, pylons, labels
  entities/hydra.ts         Hydra heads + core logic, regen, reset
  entities/battlestation.ts Turret stations, health, shields
  systems/periscope.ts      Periscope toggle + inertial aim reticle
  systems/combat.ts         Hitscan fire + damage scaling + stats
  systems/bossAI.ts         Telegraphed Dragon Breath / projectile attacks
  systems/limbo.ts          60s penalty limbo and respawn
  systems/gameLoop.ts       Session timer, phases, restart
  net/sync.ts               syncEntity + MessageBus scaffold for shared boss state
  ui/hud.tsx                React-ECS HUD, end overlays, debug panel
assets/
  models/                   Low-poly hydra, core, pylon, turret, BMG arena assets
  audio/                    Final 8 SFX files
docs/
  gameplay_10s.gif          Prototype gameplay clip
```

---

## Build & Run

```bash
npm install
npm run build
npm start
```

Preview server runs on `http://0.0.0.0:8000`. Open the printed `decentraland://` deep link in Decentraland Explorer.

---

## Audio

8 SFX in `assets/audio/` sourced from Freesound and processed with ffmpeg/REAPER. See `CREDITS.md` for attribution.

---

## Credits

- Game & code: **InceptionFun**
- Audio: Freesound.org (see `CREDITS.md`)
- Made for **GAME OVER 2026** Game Jam

---

## Design Docs

- [Full GDD](HYDRA-198X_%20Complete%20Game%20Design%20Document.md)
- [Pitch](PITCH.md)
- [Itch.io page draft](ITCH.md)
- [Backlog](BACKLOG.md)

---

## Backlog

See [BACKLOG.md](BACKLOG.md) for remaining work.

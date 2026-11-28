# HYDRA-198X: BATTLESTATION CO-OP RAID

GAME OVER 2026 Game Jam vertical slice for Decentraland SDK 7.

## Concept
A 5-minute multiplayer co-op final boss raid. Players spawn at stationary battlestation
turrets on a combat deck facing a giant cyber-hydra with 3 regenerating heads and a central
core. Destroy all 3 heads at once to expose the core, then burn the core before the timer
hits 00:00.

## Scene layout
- Parcels: 4x2 (64m x 32m), base `0,0`.
- Battlestation deck: z ~ 4..16, three turret stations at x = 16 / 32 / 48.
- Boss arena: z ~ 20..28, hydra heads at x = 20 / 32 / 44.
- Penalty / limbo spectator platform: x ~ 58, z ~ 20.

## Controls (vertical slice)
- `E` (`IA_ACTION_3`): toggle periscope (first-person) view.
- Mouse click in periscope: fire the turret.
- Right mouse (`IA_SECONDARY`): raise/refresh shield.
- `F4` (`IA_ACTION_4`): toggle the local debug tuning panel.

## Build
```bash
npm install
npm run build
```

## Module map
```
src/
  index.ts                  Entry point and system registration
  config.ts                 Scene layout + live-tunable tuning values
  core/events.ts            Typed event emitters
  core/audio.ts             Placeholder audio bus (enable when assets exist)
  core/vfx.ts               Particle burst helpers
  state/session.ts          Player/JIP state, timer, limbo state
  entities/arena.ts         Static deck / boss platform / limbo geometry
  entities/hydra.ts         Hydra heads + core logic and visuals
  entities/battlestation.ts Turret stations, health, shields
  systems/periscope.ts      Periscope toggle + inertial aim reticle
  systems/combat.ts         Hitscan fire + damage scaling
  systems/bossAI.ts         Telegraphed projectile / Dragon Breath attacks
  systems/limbo.ts          60s penalty limbo and respawn
  systems/gameLoop.ts       Session timer, phase transitions, shield input
  net/sync.ts               syncEntity + MessageBus scaffold for shared boss state
  ui/hud.tsx                React-ECS HUD, end overlays, debug panel
```

## Assumptions / placeholders
- Geometry is built from SDK primitives. Drop real `.glb` models into `assets/models/` and
  replace primitive construction in `arena.ts`, `hydra.ts`, `battlestation.ts`.
- Audio is stubbed in `core/audio.ts`. Set `audio.ready = true` and drop `.mp3`/`.ogg`
  files into `assets/audio/` with the cue names listed there.
- Multiplayer shared boss state is scaffolded in `net/sync.ts`; local simulation is the
  source of truth until a host-authoritative / server-authoritative pass is added.
- Debug panel is temporary; hide it for release by keeping `hudState.debugOpen = false`
  or removing the debug panel call in `ui/hud.tsx`.

## Pitch & Submission
- `PITCH.md`  pitch text and design notes (UA + EN)
- `ITCH.md`  ready-to-use itch.io page content, tags, screenshot plan
- `CREDITS.md`  Freesound audio credits

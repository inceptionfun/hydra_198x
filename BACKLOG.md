# HYDRA-198X  Backlog

##  Implemented (prototype)

### Core loop
- [x] Instant spawn behind a turret, boss visible immediately
- [x] 5:00 session timer with defeat at 00:00
- [x] Victory when core HP reaches 0
- [x] Restart / Play Again button

### Battlestation & periscope
- [x] Three turret stations (24 / 40 / 56, z=32)
- [x] Periscope first-person toggle (`CameraModeArea`)
- [x] Inertial reticle lag (`periscopeAimLag`)
- [x] Hitscan ray-sphere shooting
- [x] Shield bubble with cooldown and block feedback

### Hydra boss
- [x] Three low-poly heads + low-poly core
- [x] Head HP, 20s downed timer, +25% armor per regen
- [x] Core exposed only when all heads are down
- [x] Core pulse when vulnerable
- [x] Telegraphed projectile attack
- [x] Telegraphed Dragon's Breath AOE with warning UI
- [x] Victory cascade explosions

### Multiplayer / JIP
- [x] `onEnterScene` / `onLeaveScene` player tracking
- [x] Per-shot damage scaling by active player count
- [x] `syncEntity` + `MessageBus` scaffold for shared boss state

### Limbo
- [x] 60s penalty limbo balcony
- [x] Auto-redeploy to turret after timer

### UI / VFX / Audio
- [x] Countdown, boss phase, prompts, warnings
- [x] Victory / defeat overlays with accuracy stats
- [x] `[INERTIAL AIM]` periscope indicator
- [x] Debug tuning panel (`F4`)
- [x] Particle bursts for hits, head downs, core explosion
- [x] 8 Freesound SFX with pitch jitter

### Assets & scene
- [x] 55 parcel layout (8080m)
- [x] Grass ground (BMG_ARENA `baseGrass.glb`)
- [x] BMG_ARENA turret, Area3 boss platform, side structures
- [x] Low-poly hydra head/core/zone pylon (Blender)
- [x] Billboarded zone labels

---

##  To Do  final polish before submission

### Gameplay feel
- [ ] Head Lissajous bobbing animation (GDD 3.2)
- [ ] Periscope CRT vignette / scanlines / rangefinder ticks
- [ ] Dual reticle: raw input cursor vs inertial barrel reticle
- [ ] Turret overheat after 8 rapid shots
- [ ] Shield energy system (drain/recharge) instead of simple cooldown
- [ ] Out-of-combat turret HP regen (+5 HP/s after 4s)

### Boss attacks
- [ ] Cyber-serpent swarm every 25s (latch on periscope, double aim lag)
- [ ] Head-specific attacks: laser sweeps, EMP/breath, swarm spawns
- [ ] Dragon's Breath triggers at 65% and 30% total boss HP
- [ ] Core shield visual while any head is active
- [ ] Head HP bars and 20s circular regen gauge above heads

### Multiplayer
- [ ] Full shared boss state through `syncEntity` (heads HP, core HP, phase)
- [ ] `MessageBus` events for hit/explosion/shield effects
- [ ] Host-authoritative timer start for JIP
- [ ] Exclude limbo players from active player count

### Victory / UX
- [ ] Slow-motion victory moment (`Time.deltaScale` if available)
- [ ] Cinematic camera sweep during victory
- [ ] Instant replay option
- [ ] MVP / leaderboard summary (accuracy, headshots, serpents intercepted)
- [ ] Final CRT modal styling

### Submission
- [ ] Publish to Decentraland World
- [ ] Final gameplay trailer / GIF (1080p)
- [ ] itch.io page with screenshots and world link
- [ ] License file (MIT)
- [ ] Verify Freesound credits match final audio

---

##  Nice to have (post-jam)
- [ ] Limbo players can highlight threats or jam hydra (inversion mechanic)
- [ ] 4-player squad stress test
- [ ] Mobile performance pass
- [ ] Custom skybox textures (orbital stratosphere with CRT grid)

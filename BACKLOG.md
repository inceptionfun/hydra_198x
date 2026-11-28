# HYDRA-198X  Backlog

##  Implemented (prototype)

### Core loop
- [x] Instant spawn behind a turret, boss visible immediately
- [x] Infinite timer mode (``) for battle testing
- [x] Victory when core HP reaches 0
- [x] Play Again restart button
- [x] First-person periscope view by default

### Battlestation & periscope
- [x] Three low-poly turret GLBs (`turret_lowpoly.glb`)
- [x] Periscope first-person toggle (`E`)
- [x] Inertial reticle lag (`periscopeAimLag`)
- [x] Hitscan ray-sphere shooting
- [x] Shield bubble with cooldown and block feedback
- [x] Swarm debuff: doubled aim lag for 5s when hit by swarm

### Hydra boss
- [x] Three low-poly GLB heads + body + neck + core
- [x] Lissajous head bobbing (1.2m X, 0.8m Y)
- [x] Head HP, 20s downed timer, +25% armor per regen
- [x] Core exposed only when all heads are down
- [x] Core pulse when vulnerable
- [x] Projectile attack
- [x] Laser sweep attack from left head
- [x] EMP burst attack from centre head
- [x] Cyber-serpent swarm attack from right head
- [x] Dragon's Breath AOE, forced at 65% and 30% boss HP
- [x] Victory laser flash instead of explosions

### NPC / Bot players
- [x] Animated mech ally (disabled by default, available as `NPC_ALLY`)
- [x] Second-player bot avatar (`BOT PLAYER`) on right turret
- [x] Bot shoots heads and core with 30% miss chance
- [x] Dynamic hydra HP scaling: `1 + 0.4 * (N - 1)`

### Limbo
- [x] 60s penalty limbo balcony (`limbo_balcony.glb`)
- [x] Auto-redeploy to turret after timer

### UI / VFX / Audio
- [x] Countdown / ``, boss phase, prompts, warnings
- [x] Victory / defeat overlays with accuracy stats
- [x] `[INERTIAL AIM]` periscope indicator
- [x] Debug tuning panel (`F4`)
- [x] Laser beam VFX for player, bot, NPC
- [x] 8 Freesound SFX with pitch jitter

### Assets & scene
- [x] 55 parcel layout (8080m)
- [x] Modular GLB assets in `assets/models/`
- [x] Primitive fallback + modular path/barriers/limbo
- [x] Billboarded zone labels removed (clean arena)

---

##  To Do  final polish before submission

### Gameplay feel
- [ ] CRT vignette / scanlines / rangefinder ticks
- [ ] Dual reticle: raw input cursor vs inertial barrel reticle
- [ ] Turret overheat after 8 rapid shots
- [ ] Shield energy system (drain/recharge) instead of simple cooldown
- [ ] Out-of-combat turret HP regen (+5 HP/s after 4s)

### Boss attacks
- [ ] Visual laser sweep beam (currently warning zone only)
- [ ] Visual swarm projectiles / cyber-serpents
- [ ] Head-specific animations for each attack
- [ ] Head HP bars and 20s circular regen gauge above heads

### Multiplayer
- [ ] Full shared boss state through `syncEntity` (heads HP, core HP, phase)
- [ ] `MessageBus` events for hit/explosion/shield effects
- [ ] Host-authoritative timer start for JIP
- [ ] Exclude limbo players from active player count

### Victory / UX
- [ ] Slow-motion victory moment
- [ ] Cinematic camera sweep during victory
- [ ] Instant replay option
- [ ] MVP / leaderboard summary (accuracy, headshots, serpents intercepted)
- [ ] Final CRT modal styling

### Submission
- [ ] Publish to Decentraland World
- [ ] Final gameplay trailer (1080p)
- [ ] itch.io page with screenshots and world link
- [ ] License file (MIT)
- [ ] Verify Freesound credits match final audio

---

##  Nice to have (post-jam)
- [ ] Limbo players can highlight threats or jam hydra (inversion mechanic)
- [ ] 4-player squad stress test
- [ ] Mobile performance pass
- [ ] Custom skybox textures (orbital stratosphere with CRT grid)
- [ ] Sloyd/Tripo MCP for further asset generation

---

##  Pre-deadline priorities (Nov 30, 23:59 UTC)

### P0  Full loop & state integrity
- [ ] Full 5-minute run: spawn  victory / timeout  restart without soft-locks
- [ ] `bossAI` vs `combat` vs GDD damage/hit alignment
- [ ] Victory/defeat resets camera, turrets, heads, core, timers

### P0  Multiplayer & Limbo edge cases
- [ ] JIP mid-session shared boss HP/timer
- [ ] Leave mid-fight cleanup
- [ ] Limbo teleport restores camera mode cleanly
- [ ] Round reset / victory / defeat camera state

### P1  Performance & asset weight
- [x] Heavy unused GLBs excluded from deploy via `.dclignore`
- [ ] Verify final deploy uses only low-poly/modular assets
- [ ] Collision and draw-call audit on turret/hydra parts

### P1  Audio & juice
- [ ] Verify `turret_hum_loop.mp3` seamless loop
- [ ] Verify Dragon's Breath alarm timing
- [ ] No clipping/fatigue on rapid `cannon_fire` / `armor_hit`
- [ ] Pair audio with hit/core/victory VFX

### P2  Freeze dev hooks & submission docs
- [ ] Set `BOT_PLAYER = false`, `INFINITE_TIMER = false`, `NPC_ALLY = false` for final deploy
- [ ] Disable debug panel / dev camera
- [ ] Align README / ITCH / PITCH / CREDITS with final build and world link
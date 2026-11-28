# GAME DESIGN DOCUMENT (GDD)
## Project Title: **HYDRA-198X: BATTLESTATION CO-OP RAID**
* **Target Event:** GAME OVER 2026 вЂ” Decentraland Game Jam
* **Platform & Engine:** Decentraland SDK 7 (TypeScript / ECS 7 / React-ECS)
* **Genre:** Retro-Arcade Periscope Gunnery / Co-op Final Boss Raid
* **Target Session Length:** $\le$ 4 minutes 30 seconds (Hard Cap: 05:00)

---

## 1. EXECUTIVE SUMMARY & CORE PILLARS

**HYDRA-198X** drops players straight into the climax of a stratosphere orbital defense raid. Inspired by heavy 1980s mechanical arcade periscope cabinets (*Sea Wolf* / *Battlezone*) fused with modern co-op raid mechanics, players operate stationary armored battlestation turrets to dismantle a three-headed cyber-biomechanical Leviathan before orbital collapse.

### Core Pillars
1. **Zero-Friction Onboarding (3-Second Rule):** No text walls, lobbies, or walk-up corridors. Players spawn directly behind an active turret facing the boss with immediate visual/audio cues.
2. **Heavy Mechanical Tactility:** Switching into Periscope View introduces intentional aiming inertia (turret drive lag) and CRT scanline framing, rewarding lead-targeting and timing over frantic clicking.
3. **Synchronized Co-op Tension:** Severed Hydra heads regenerate stronger after 20 seconds unless all three are downed simultaneously to expose the central Core.
4. **Seamless Join-In-Progress (JIP) & 60s Limbo:** Players can join or leave mid-fight with dynamic damage scaling. Defeated players are never kicked; they enter a 60-second spectral "Limbo" spectator balcony before automatic turret redeployment.

---

## 2. SPATIAL ARCHITECTURE & EXACT COORDINATE MAP

The scene occupies **25 parcels in a 55 grid ($80\text{m} \times 80\text{m}$)**.

* **World Origin $(0, 0, 0)$:** South-West corner of the south parcel.
* **Scene Centerline:** $X = 40.0$, $Z = 40.0$.
* **Playable Elevation:** Main Battlestation Deck top at $Y = 1.0\text{m}$; Limbo Balcony at $Y = 6.0\text{m}$.

### Master Coordinate Table

| Entity / Zone ID | Object Name | Position $(X, Y, Z)$ | Scale / Dimensions $(W, H, D)$ | Rotation $(X, Y, Z)$ | Technical Notes & Colliders |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ZONE_01_SPAWN** | Player Spawn Point | `(24.0, 1.2, 32.0)` / `(40.0, 1.2, 32.0)` / `(56.0, 1.2, 32.0)` | Radius `1.5m` | `(0, 0, 0)` | Facing North (`+Z`) directly toward Turret 02 & Hydra. |
| **DECK_MAIN** | Battlestation Platform | `(40.0, 0.5, 32.0)` | `(56.0, 1.0, 12.0)` | `(0, 0, 0)` | Solid `MeshCollider`. Industrial steel deck with safety rails. |
| **TURRET_01** | Battlestation Left | `(24.0, 1.2, 32.0)` | `(1.6, 1.8, 1.8)` | `(0, 12, 0)` | Angled inward toward `(40, 8.5, 48)`. Interactive `OnPointerDown`. |
| **TURRET_02** | Battlestation Center | `(40.0, 1.2, 32.0)` | `(1.6, 1.8, 1.8)` | `(0, 0, 0)` | Primary center station. Glowing `[E / CLICK]` holo-visor. |
| **TURRET_03** | Battlestation Right | `(56.0, 1.2, 32.0)` | `(1.6, 1.8, 1.8)` | `(0, -12, 0)` | Angled inward toward `(40, 8.5, 48)`. |
| **SHIELD_DOME_01..03** | Turret Energy Shields | `(24.0/40.0/56.0, 2.6, 32.0)` | Radius `1.9m` | `(0, 0, 0)` | Translucent cyan/amber dome. Enabled while holding `Space`/`RMB`. |
| **VOID_ABYSS** | Stratosphere Chasm | `(40.0, -2.0, 40.0)` | `(80.0, 0.5, 80.0)` | `(0, 0, 0)` | Visual fog/cloud layer; fall-out triggers instant return to spawn. |
| **HYDRA_ROOT** | Boss Anchor / Torso | `(40.0, 4.0, 48.0)` | `(6.0, 7.0, 5.0)` | `(0, 180, 0)` | Non-damagable armored chassis. |
| **HYDRA_CORE** | Central Energy Heart | `(40.0, 8.5, 48.0)` | Radius `1.5m` | `(0, 0, 0)` | Vulnerable **only** when all 3 heads are in `DOWNED` state. |
| **CORE_SHIELD** | Core Aegis Barrier | `(40.0, 8.5, 48.0)` | Radius `1.8m` | `(0, 0, 0)` | Blocks projectiles while $\ge 1$ head is active. |
| **HEAD_LEFT** | Head Alpha (Laser) | `(28.0, 9.0, 48.0)` | `(2.0, 2.2, 2.8)` | `(0, 165, 0)` | `MeshCollider` hitbox. Sweeps horizontal laser beams. |
| **HEAD_CENTER** | Head Beta (EMP/Breath) | `(40.0, 5.0, 48.0)` | `(2.2, 2.4, 3.0)` | `(0, 180, 0)` | `MeshCollider` hitbox. Leads Dragon's Breath charge. |
| **HEAD_RIGHT** | Head Gamma (Swarm) | `(52.0, 9.0, 48.0)` | `(2.0, 2.2, 2.8)` | `(0, -165, 0)` | `MeshCollider` hitbox. Spawns cyber-serpent waves. |
| **LIMBO_BALCONY** | Spectral Penalty Deck | `(68.0, 6.0, 28.0)` | `(6.0, 1.0, 6.0)` | `(0, 0, 0)` | Enclosed by invisible glass barrier (`Height 3.0m`). Clear view of arena below. |
| **SKYBOX_CUSTOM** | Orbital Stratosphere | `(40.0, 40.0, 40.0)` | `(80.0, 80.0, 80.0)` | `(0, 0, 0)` | Deep indigo/crimson horizon with CRT grid lines. |

---

## 3. DETAILED GAMEPLAY MECHANICS & CONTROLS

### 3.1 Dual-Camera System & Periscope Inertia
* **3rd-Person Battlestation Mode (Default):**
  * **Purpose:** Situational awareness, incoming swarm tracking, and defensive shielding.
  * **Controls:** Hold `SPACE` or `Right-Click` to project the **Battlestation Energy Shield** (absorbs incoming projectiles and Dragon's Breath). Press `E` or `Left-Click` on the turret console to enter Periscope Mode.
* **1st-Person Periscope Mode (Tactical Gunnery):**
  * **Visuals:** Camera locks to turret optic at `(Turret.X, 3.1, Turret.Z + 0.6)`. FOV narrows to `42В°`. UI renders a retro phosphor-green CRT vignette, rangefinder ticks, and dual reticles:
    1. *Target Cursor (Raw Input):* Where the player points.
    2. *Turret Barrel Reticle (Inertial):* Smoothly interpolates toward the Target Cursor using damped spring/lerp physics:
       $$\vec{R}_{\text{barrel}}(t + \Delta t) = \vec{R}_{\text{barrel}}(t) + \left(\vec{R}_{\text{target}} - \vec{R}_{\text{barrel}}(t)\right) \cdot \min(1, k_{\text{drive}} \cdot \Delta t)$$
       where $k_{\text{drive}} = 4.2\text{ s}^{-1}$ (gives a heavy, tactile ~0.24s mechanical lag).
  * **Firing:** `Left-Click` fires a high-velocity plasma shell along $\vec{R}_{\text{barrel}}$ (Cooldown: `0.45s`, Overheat after 8 rapid shots). Press `E` to exit Periscope Mode immediately.

### 3.2 Boss State Machine & Attack Patterns
1. **Standard Phase (Heads Active):**
   * Heads bob in Lissajous figure-eight patterns ($\pm 1.2\text{m}$ X, $\pm 0.8\text{m}$ Y) so players must lead their inertial aim.
   * Every `6.0s`, one active head telegraphs a plasma bolt (`1.2s` muzzle glow) aimed at an occupied turret.
2. **Cyber-Serpent Swarm (Every `25.0s`):**
   * `HEAD_RIGHT` launches 4 small cyber-serpents from `(52.0, 9.0, 48.0)` toward the battlestation deck at `5.5 m/s`.
   * If not shot down mid-air (1 hit each), they latch onto the periscope lens for `5.0s`, adding static interference and doubling turret lag ($k_{\text{drive}} \rightarrow 2.1$).
3. **Dragon's Breath AOE (Triggered at `65%` and `30%` Total Boss HP):**
   * **Telegraph (`3.0s`):** All active heads rear back to $Y = 12.5\text{m}$, a klaxon siren sounds (`hydra_breath_alarm.mp3`), the Core glows bright orange, and UI flashes `WARNING: DRAGON'S BREATH вЂ” RAISE SHIELDS!`.
   * **Execution (`2.5s`):** A wide plasma torrent sweeps across $Z = 32.0\text{m}$ (the battlestation deck line).
   * **Resolution:** Players holding Shield take `10` chip damage; players still inside Periscope Mode take `75` critical damage.

### 3.3 Head Regeneration & Core Exposure
* Each head has independent HP. When a head hits `0 HP`, it explodes into sparks (`head_down_explode.mp3`), droops downward, and starts a **20.0-second Regeneration Timer** (visible as a circular gauge above the head).
* If the timer expires while $\ge 1$ other head is still standing, the downed head reactivates at `100% HP` with a **+25% Armor Multiplier** (stacks once).
* When **all 3 heads are downed simultaneously**, `CORE_SHIELD` drops for **18.0 seconds**, exposing `HYDRA_CORE` to direct critical damage.

---

## 4. COMBAT BALANCE & MULTIPLAYER SCALING TABLES

### 4.1 Core Entity & Weapon Parameters

| Parameter | Value | Tuning Rationale |
| :--- | :--- | :--- |
| **Session Hard Timer** | `300s` (`05:00`) | Fits jam requirement ($\le 5$ min complete run). |
| **Target Clear Time** | `210s вЂ“ 260s` (`03:30 вЂ“ 04:20`) | Leaves 40вЂ“90s buffer for dramatic victory sequence. |
| **Head Base HP (Each)** | `1,000 HP` | Requires ~10 direct hits per head solo. |
| **Core Base HP** | `2,500 HP` | Usually cleared across 1вЂ“2 Core exposure windows. |
| **Turret Base Damage** | `100 DMG` / shot | Clean base unit for mental math and scaling. |
| **Turret Fire Cooldown** | `0.45s` | Prevents macro-spam; pairs with barrel inertia. |
| **Head Regen Duration** | `20.0s` | Enough time for 1 player to rotate and finish remaining heads. |
| **Core Exposure Window** | `18.0s` | High-adrenaline burst DPS phase. |
| **Player Turret Integrity** | `100 HP` | Regenerates `+5 HP/s` out of combat (`4s` no hits). |
| **Shield Energy Capacity** | `100 Energy` | Drains `25/s` while active; recharges `20/s` when down. |
| **Limbo Penalty Duration** | `60.0s` | Punishing enough to incentivize shielding without causing rage-quits. |

### 4.2 Dynamic Join-In-Progress (JIP) Scaling Formula
To ensure a solo judge has the exact same ~4-minute pacing as a 4-player squad without resetting boss HP mid-fight, **Effective Player Damage ($D_{\text{eff}}$)** scales dynamically on every shot based on active players $N$ (players currently on the main deck, excluding players in Limbo):

$$D_{\text{eff}} = D_{\text{base}} \cdot \frac{1}{1 + 0.65 \cdot (N - 1)}$$

| Active Deck Players ($N$) | Damage Multiplier | Effective Damage per Shot | Shots to Down 1 Head (`1,000 HP`) | Estimated Raid Duration |
| :--- | :--- | :--- | :--- | :--- |
| **$N = 1$ (Solo)** | `1.00x` | `100 DMG` | `10 shots` | `~03:50` |
| **$N = 2$ (Duo)** | `0.61x` | `61 DMG` | `17 shots` (~8.5 each) | `~03:40` |
| **$N = 3$ (Trio)** | `0.43x` | `43 DMG` | `24 shots` (~8 each) | `~03:35` |
| **$N = 4+$ (Squad)** | `0.34x` | `34 DMG` | `30 shots` (~7.5 each) | `~03:30` |

---

## 5. COMPLETE END-TO-END GAMEPLAY FLOW (00:00 TO 05:00)

* **00:00 вЂ“ 00:10 (Instant Entry):** Player spawns at `(40.0, 1.2, 32.0)`. Hydra roars; a warning laser grazes `(12.0, 1.6, 36.0)`. Player clicks `TURRET_02` and enters Periscope View.
* **00:10 вЂ“ 01:30 (Phase 1 вЂ” Head Synchronization):** Player learns barrel inertia, wears down Left, Center, and Right heads evenly to ~200 HP each, then rapidly finishes all three within a 20s window.
* **01:30 вЂ“ 01:48 (First Core Exposure):** `CORE_SHIELD` shatters. Player dumps shots into `HYDRA_CORE`, dropping it from `2,500 HP` to `1,100 HP`.
* **01:48 вЂ“ 02:15 (First Dragon's Breath & Swarm):** Heads reform. Hydra hits `65%` total HP and triggers Dragon's Breath. Klaxon sounds; player exits Periscope (`E`) and holds `Space` to weather the plasma wave behind the cyan dome, then shoots down incoming cyber-serpents.
* **02:15 вЂ“ 03:45 (Phase 2 вЂ” High-Intensity Loop):** Second synchronization cycle with faster head movement ($\times 1.25$ bob speed) and second Dragon's Breath at `30%` HP.
* **03:45 вЂ“ 04:15 (Final Core Breach & Victory):** All three heads fall a second time; player lands the final burst on `HYDRA_CORE`, reducing it to `0 HP` with 45 seconds remaining on the clock.

---

## 6. DETAILED SCENARIO SCRIPTS

### Scenario A: The 60-Second Spectral Limbo ("Game Over" Penalty)
1. **Trigger Condition:** During Phase 2, Player 1 ignores the `3.0s` Dragon's Breath klaxon while zoomed inside `TURRET_01` Periscope. The plasma torrent hits for `75 DMG`, reducing Player 1's Turret Integrity from `60 HP` to `0 HP`.
2. **Immediate Feedback (`T + 0.0s`):**
   * Periscope view forcibly snaps back to 3rd-person with a brief camera shake and white-noise CRT static flash.
   * `TURRET_01` emits dark smoke and sparks, entering a `DISABLED` visual state.
   * Player 1's active count $N$ is immediately decremented so remaining teammates receive higher JIP damage scaling.
3. **Relocation (`T + 0.5s`):**
   * Player 1 is smoothly teleported to `LIMBO_BALCONY` at `(68.0, 6.5, 28.0)` facing North toward the Hydra.
   * A translucent spectral frame borders the screen, and a prominent top-center HUD banner reads: **`TURRET CRITICAL вЂ” EMERGENCY REPAIRS IN PROGRESS: 60s`**.
4. **Limbo State (`T + 0.5s` to `T + 60.0s`):**
   * Player 1 can walk along the elevated `12m x 4m` balcony to watch teammates fight below from a dramatic bird's-eye angle (cannot fire weapons or fall off due to invisible balcony rails).
   * Countdown ticks down cleanly (`59s... 58s...`).
5. **Redeployment (`T + 60.0s`):**
   * Audio chime plays (`periscope_toggle.mp3` pitched up); `TURRET_01` sparks clear and Integrity resets to `100 HP`.
   * Player 1 is teleported back to `(24.0, 1.2, 32.0)` right behind `TURRET_01` with `3.0s` of spawn invulnerability, ready to re-engage immediately.

### Scenario B: Climax & Victory Sequence ("Mission Accomplished")
1. **Trigger Condition:** At `04:12` elapsed (`00:48` remaining), a plasma shell reduces `HYDRA_CORE` from `80 HP` to `0 HP`.
2. **Step 1 вЂ” Impact Freeze & Lockout (`T + 0.0s` to `T + 1.0s`):**
   * Session countdown timer freezes at `00:48`. All active players are smoothly transitioned out of Periscope Mode into a cinematic wide view of the arena.
   * Hydra attacks cease immediately; incoming projectiles despawn in harmless blue sparks.
3. **Step 2 вЂ” Cascade Detonation (`T + 1.0s` to `T + 5.5s`):**
   * **`T + 1.0s`:** `HEAD_LEFT` detonates (`head_down_explode.mp3` + orange/cyan particle burst) and collapses.
   * **`T + 2.2s`:** `HEAD_RIGHT` detonates in a second fireball.
   * **`T + 3.4s`:** `HEAD_CENTER` detonates, triggering a heavy bass shockwave.
   * **`T + 4.5s`:** `HYDRA_CORE` overloads with blinding white-cyan light (`victory_fanfare.mp3`), shattering into 24 glowing geometric shards that drift upward into the stratosphere skybox while celebratory orbital fireworks burst at `(40.0, 18.0, 48.0)`.
4. **Step 3 вЂ” Victory Overlay & Instant Replay (`T + 6.0s`):**
   * A crisp retro-CRT Victory Modal overlays the screen displaying:
     * Header: **`MISSION ACCOMPLISHED вЂ” HYDRA NEUTRALIZED`**
     * Clear Time: **`04:12`** | Squad Accuracy: **`84%`** | Serpents Intercepted: **`7`**
     * Primary Interactive Button: **`[ PLAY AGAIN ]`** (resets boss HP, timers, and all turrets to initial state in `< 1.0s` so judges or players can replay immediately without reloading the world).

---

## 7. AUDIO & VISUAL ASSET MANIFEST (SUBMIT-READY)

* **Audio (`assets/audio/`, sourced via Freesound API & mastered in REAPER):**
  1. `periscope_toggle.mp3` (`0.35s` mechanical shutter/latch)
  2. `turret_hum_loop.mp3` (`3.0s` seamless low servo hum)
  3. `cannon_fire.mp3` (`0.5s` punchy arcade plasma cannon)
  4. `armor_hit.mp3` (`0.3s` metallic ricochet spark, $\pm 6\%$ pitch jitter in code)
  5. `head_down_explode.mp3` (`1.2s` layered explosion + debris)
  6. `hydra_breath_alarm.mp3` (`3.0s` rising klaxon + plasma charge)
  7. `swarm_cue.mp3` (`0.7s` cyber-glitch hiss)
  8. `victory_fanfare.mp3` (`3.0s` core-shatter climax + synth chord)
* **Submission Compliance Checklist:**
  * Public Decentraland World deployment verified in desktop client.
  * Public GitHub repository with `MIT` license for TypeScript source code + `CREDITS.md` for Freesound CC attributions.
  * itch.io submission page with 3-line controls summary, screenshots, and direct World jump link.
```

You now have the complete, coordinate-mapped English GDD ready for your GitHub repository, team alignment, or direct feeding into your SDK 7 AI agent. Let me know if you want to generate the `README.md` and `itch.io` submission copy from this document next!


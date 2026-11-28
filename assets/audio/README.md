# Audio Pack for HYDRA-198X

Drop the 8 processed files into this folder, then set `audio.ready = true` in `src/core/audio.ts`.

| File | Role | Freesound search | Reaper notes |
|---|---|---|---|
| `periscope_toggle.mp3` | Periscope in/out, shield up, respawn | mechanical lever, camera shutter heavy, metal latch, gear click | Trim to 0.25-0.45s, low-pass ~1.5-2kHz |
| `turret_hum_loop.mp3` | Low aiming drive loop | electric motor hum, servo motor, transformer hum low | Seamless crossfade loop, no harsh whine, low volume |
| `cannon_fire.mp3` | Turret shot | cannon shot, railgun, heavy punch metal, pneumatic thump | Punch + metal, trim tail to <=0.6s |
| `armor_hit.mp3` | Head armor / shield hit | metal hit, ricochet, spark impact, steel clang | 2-3 light variations or let code pitch-jitter handle it |
| `head_down_explode.mp3` | Head down, core kill, dragon breath impact | explosion debris, sci fi explosion, metal crash boom | Low boom + debris crack, 1.2-1.8s tail |
| `hydra_breath_alarm.mp3` | Dragon Breath warning | alarm siren, power charge, warning klaxon, plasma wind | Clear alarm + rising energy, ~3s |
| `swarm_cue.mp3` | Projectile warning, head regrow, limbo warp | swarm buzz, insect rush, glitch zap, hiss | Short distinct cue <=0.8s |
| `victory_fanfare.mp3` | Victory / defeat (low pitch) | epic impact, synth swell, power down, cinematic boom | Climax ~2.5-4s |

Code mapping lives in `src/core/audio.ts` (`CUE_MAP`). Repeated one-shots get +/-6% pitch jitter.

import { AudioSource, engine, Entity, Transform } from '@dcl/sdk/ecs'
import * as utils from '@dcl-sdk/utils'
import { Vector3 } from '@dcl/sdk/math'

/**
 * The 8 core audio files that make up the whole raid.
 * Drop the exported MP3/OGG files into `assets/audio/`.
 * Expected filenames:
 *   periscope_toggle.mp3, turret_hum_loop.mp3, cannon_fire.mp3, armor_hit.mp3,
 *   head_down_explode.mp3, hydra_breath_alarm.mp3, swarm_cue.mp3, victory_fanfare.mp3
 */
export type AudioFile =
  | 'periscope_toggle'
  | 'turret_hum_loop'
  | 'cannon_fire'
  | 'armor_hit'
  | 'head_down_explode'
  | 'hydra_breath_alarm'
  | 'swarm_cue'
  | 'victory_fanfare'

interface CueDef {
  file: AudioFile
  pitch?: number
  volume?: number
  loop?: boolean
  global?: boolean
}

/**
 * Game-cue to audio-file mapping.
 * Several game events deliberately share one sample; pitch jitter in `playCue`
 * keeps repeated one-shots from sounding machine-gun repetitive.
 */
const CUE_MAP: Record<string, CueDef> = {
  // Periscope / mechanical
  turret_hum: { file: 'turret_hum_loop', loop: true, volume: 0.35, global: false },
  periscope_toggle: { file: 'periscope_toggle', pitch: 1.0, volume: 0.9 },

  // Weapons
  shot: { file: 'cannon_fire', pitch: 1.0, volume: 1.0 },

  // Impacts
  hit_armor: { file: 'armor_hit', pitch: 1.0, volume: 0.9 },
  hit_core: { file: 'armor_hit', pitch: 0.78, volume: 1.05 },

  // Hydra head / core destruction
  head_down: { file: 'head_down_explode', pitch: 1.0, volume: 1.2 },
  head_regrow: { file: 'swarm_cue', pitch: 0.9, volume: 0.8 },
  explosion: { file: 'head_down_explode', pitch: 1.2, volume: 1.3 },

  // Boss attacks
  dragon_breath_warning: { file: 'hydra_breath_alarm', pitch: 1.0, volume: 1.25 },
  dragon_breath: { file: 'head_down_explode', pitch: 0.85, volume: 1.1 },
  projectile_warning: { file: 'swarm_cue', pitch: 1.1, volume: 0.9 },
  projectile_impact: { file: 'armor_hit', pitch: 0.7, volume: 0.85 },

  // Shields (reuse mechanical/impact samples)
  shield_up: { file: 'periscope_toggle', pitch: 1.15, volume: 0.75 },
  shield_down: { file: 'armor_hit', pitch: 1.3, volume: 1.0 },

  // Session / limbo / respawn
  victory_sting: { file: 'victory_fanfare', pitch: 1.0, volume: 1.2 },
  defeat_sting: { file: 'victory_fanfare', pitch: 0.55, volume: 0.95 },
  limbo_warp: { file: 'swarm_cue', pitch: 0.7, volume: 0.85 },
  respawn: { file: 'periscope_toggle', pitch: 1.1, volume: 0.8 }
}

const JITTER = 0.06

class AudioBus {
  /** Set to true when the 8 real audio files exist in assets/audio/. */
  ready = true

  /** Recently fired cues, shown in the debug panel and logged. */
  recentCues: string[] = []

  private loopEntities = new Map<AudioFile, Entity>()

  playCue(cue: string, position?: Vector3): void {
    console.log(`[audio] cue: ${cue}`)
    this.recentCues.push(cue)
    if (this.recentCues.length > 8) this.recentCues.shift()

    if (!this.ready) return

    const def = CUE_MAP[cue]
    if (!def) {
      console.error(`[audio] unknown cue: ${cue}`)
      return
    }

    if (def.loop) {
      this.ensureLoop(def)
      return
    }

    const pitch = (def.pitch ?? 1) * (1 + (Math.random() * 2 - 1) * JITTER)
    const entity: Entity = engine.addEntity()
    Transform.create(entity, { position: position ?? Vector3.Zero() })
    AudioSource.create(entity, {
      audioClipUrl: `assets/audio/${def.file}.mp3`,
      playing: true,
      loop: false,
      pitch,
      volume: def.volume ?? 1,
      global: def.global ?? false
    })
  }

  private ensureLoop(def: CueDef): void {
    const existing = this.loopEntities.get(def.file)
    if (existing) return

    const entity: Entity = engine.addEntity()
    Transform.create(entity, { position: Vector3.Zero() })
    AudioSource.create(entity, {
      audioClipUrl: `assets/audio/${def.file}.mp3`,
      playing: true,
      loop: true,
      pitch: def.pitch ?? 1,
      volume: def.volume ?? 1,
      global: def.global ?? false
    })

    this.loopEntities.set(def.file, entity)
  }
}

export const audio = new AudioBus()




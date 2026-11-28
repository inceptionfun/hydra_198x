import { AudioSource, engine, Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'

type CueName =
  | 'turret_hum'
  | 'shot'
  | 'hit_armor'
  | 'hit_core'
  | 'head_down'
  | 'head_regrow'
  | 'shield_up'
  | 'shield_down'
  | 'dragon_breath_warning'
  | 'dragon_breath'
  | 'projectile_warning'
  | 'explosion'
  | 'victory_sting'
  | 'defeat_sting'
  | 'limbo_warp'
  | 'respawn'

class AudioBus {
  /** Set to true when real mp3/ogg assets are dropped into assets/audio/. */
  ready = false

  /** UI-facing list of recently fired cues, useful for the debug panel. */
  recentCues: string[] = []

  playCue(name: CueName, position?: Vector3): void {
    console.log(`[audio] cue: ${name}`)
    this.recentCues.push(name)
    if (this.recentCues.length > 8) this.recentCues.shift()

    if (!this.ready) return

    const entity: Entity = engine.addEntity()
    Transform.create(entity, { position: position ?? Vector3.Zero() })
    AudioSource.create(entity, {
      audioClipUrl: `assets/audio/${name}.mp3`,
      playing: true,
      loop: name === 'turret_hum',
      volume: 1
    })
  }
}

export const audio = new AudioBus()

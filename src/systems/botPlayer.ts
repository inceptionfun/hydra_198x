import { Color4, Vector3 } from '@dcl/sdk/math'
import { BOT_PLAYER, SceneLayout, tuning } from '../config'
import { spawnLaserBeam } from '../core/vfx'
import { hydra } from '../entities/hydra'
import { session } from '../state/session'

interface BotTarget {
  position: Vector3
  core: boolean
  headIndex?: number
}

class BotPlayer {
  private nextFireAt: number = 0

  update(dt: number): void {
    if (!BOT_PLAYER || session.phase !== 'running') return
    if (Date.now() < this.nextFireAt) return
    this.nextFireAt = Date.now() + tuning.botFireCooldownSeconds * 1000

    const target = this.pickTarget()
    if (!target) return

    const origin = SceneLayout.turretPositions[2]
    const miss = Math.random() < tuning.botMissChance
    const aim = miss
      ? Vector3.add(target.position, Vector3.create((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 5))
      : target.position

    spawnLaserBeam(origin, aim, Color4.Magenta(), 160)

    if (miss) return

    const damage = tuning.baseShotDamage * session.damageScale * tuning.botDamageScale
    if (target.core) {
      hydra.damageCore(damage)
    } else if (target.headIndex !== undefined) {
      hydra.damageHead(target.headIndex, damage)
    }
  }

  private pickTarget(): BotTarget | null {
    if (hydra.coreVulnerable) return { position: SceneLayout.corePosition, core: true }

    for (const head of hydra.heads) {
      if (!head.down) return { position: head.position, core: false, headIndex: head.index }
    }

    return null
  }
}

export const botPlayer = new BotPlayer()

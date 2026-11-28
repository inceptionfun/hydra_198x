import { engine, Entity, Material, MeshRenderer, Transform } from '@dcl/sdk/ecs'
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
  private entity!: Entity
  private head!: Entity
  private body!: Entity
  private muzzlePosition!: Vector3

  init(): void {
    this.muzzlePosition = SceneLayout.turretPositions[2]

    this.body = engine.addEntity()
    Transform.create(this.body, {
      position: Vector3.create(this.muzzlePosition.x, this.muzzlePosition.y + 0.7, this.muzzlePosition.z),
      scale: Vector3.create(0.7, 1.4, 0.35)
    })
    MeshRenderer.setCylinder(this.body)
    Material.setPbrMaterial(this.body, {
      albedoColor: Color4.create(0.15, 0.35, 0.6, 1),
      metallic: 0.1,
      roughness: 0.7
    })

    this.head = engine.addEntity()
    Transform.create(this.head, {
      position: Vector3.create(this.muzzlePosition.x, this.muzzlePosition.y + 1.7, this.muzzlePosition.z),
      scale: Vector3.create(0.5, 0.5, 0.5)
    })
    MeshRenderer.setSphere(this.head)
    Material.setPbrMaterial(this.head, {
      albedoColor: Color4.create(0.85, 0.7, 0.55, 1),
      metallic: 0,
      roughness: 0.6
    })
  }

  update(dt: number): void {
    if (!BOT_PLAYER || session.phase !== 'running') return
    if (Date.now() < this.nextFireAt) return
    this.nextFireAt = Date.now() + tuning.botFireCooldownSeconds * 1000

    const target = this.pickTarget()
    if (!target) return

    const miss = Math.random() < tuning.botMissChance
    const aim = miss
      ? Vector3.add(target.position, Vector3.create((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 5))
      : target.position

    spawnLaserBeam(this.muzzlePosition, aim, Color4.Magenta(), 160)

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

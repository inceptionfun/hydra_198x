import { engine, Entity, Material, MeshRenderer, TextShape, Transform } from '@dcl/sdk/ecs'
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
  private body!: Entity
  private head!: Entity
  private nameTag!: Entity
  private muzzlePosition!: Vector3

  init(): void {
    const turret = SceneLayout.turretPositions[2]
    const avatarPos = Vector3.create(turret.x + 2.5, turret.y, turret.z + 0.5)
    this.muzzlePosition = Vector3.create(avatarPos.x, avatarPos.y + 1.6, avatarPos.z)

    this.body = engine.addEntity()
    Transform.create(this.body, {
      position: Vector3.create(avatarPos.x, avatarPos.y + 1.0, avatarPos.z),
      scale: Vector3.create(0.9, 1.8, 0.4)
    })
    MeshRenderer.setBox(this.body)
    Material.setPbrMaterial(this.body, {
      albedoColor: Color4.create(0.1, 0.5, 0.9, 1),
      emissiveColor: { r: 0.1, g: 0.4, b: 0.9 },
      emissiveIntensity: 1.2,
      metallic: 0.2,
      roughness: 0.5
    })

    this.head = engine.addEntity()
    Transform.create(this.head, {
      position: Vector3.create(avatarPos.x, avatarPos.y + 2.2, avatarPos.z),
      scale: Vector3.create(0.75, 0.75, 0.75)
    })
    MeshRenderer.setSphere(this.head)
    Material.setPbrMaterial(this.head, {
      albedoColor: Color4.create(0.9, 0.7, 0.55, 1),
      metallic: 0,
      roughness: 0.6
    })

    this.nameTag = engine.addEntity()
    Transform.create(this.nameTag, {
      position: Vector3.create(avatarPos.x, avatarPos.y + 3.0, avatarPos.z)
    })
    TextShape.create(this.nameTag, {
      text: 'BOT PLAYER',
      fontSize: 2,
      textColor: Color4.White()
    })
  }

  update(dt: number): void {
    if (!BOT_PLAYER || session.phase !== 'running' || !session.isHost) return
    if (Date.now() < this.nextFireAt) return
    this.nextFireAt = Date.now() + tuning.botFireCooldownSeconds * 1000

    const target = this.pickTarget()
    if (!target) return

    const miss = Math.random() < tuning.botMissChance
    const aim = miss
      ? Vector3.add(target.position, Vector3.create((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 5))
      : target.position

    spawnLaserBeam(this.muzzlePosition, aim, Color4.Magenta(), 220)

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


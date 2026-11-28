import { engine, Entity, Material, MeshRenderer, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { spawnBurst } from '../core/vfx'
import { battlestations } from '../entities/battlestation'
import { session } from '../state/session'
import { limbo } from './limbo'

type AttackKind = 'projectile' | 'dragonBreath'

class BossAI {
  private nextAttackAt: number = 0
  private attackKind: AttackKind = 'projectile'
  private telegraphEndsAt: number = 0
  private telegraphActive: boolean = false
  private warningEntity!: Entity

  init(): void {
    this.warningEntity = engine.addEntity()
    Transform.create(this.warningEntity, {
      position: Vector3.create(40, 0.15, 36),
      scale: Vector3.Zero()
    })
    MeshRenderer.setBox(this.warningEntity)
    Material.setPbrMaterial(this.warningEntity, {
      albedoColor: Color4.create(1, 0.15, 0.05, 0.35),
      emissiveColor: { r: 1, g: 0.1, b: 0.05 },
      emissiveIntensity: 2,
      metallic: 0,
      roughness: 0.5
    })
  }

  update(dt: number): void {
    if (session.phase !== 'running') return

    const now = Date.now()

    if (this.telegraphActive) {
      this.updateTelegraphVisuals()

      if (now >= this.telegraphEndsAt) {
        this.telegraphActive = false
        this.resolveAttack()
      }
      return
    }

    if (now >= this.nextAttackAt) {
      this.startAttack()
    }
  }

  private startAttack(): void {
    this.attackKind = Math.random() < tuning.dragonBreathChance ? 'dragonBreath' : 'projectile'
    const telegraphSeconds =
      this.attackKind === 'dragonBreath'
        ? tuning.dragonBreathTelegraphSeconds
        : tuning.projectileTelegraphSeconds

    this.telegraphActive = true
    this.telegraphEndsAt = Date.now() + telegraphSeconds * 1000

    if (this.attackKind === 'dragonBreath') {
      session.setWarning("WARNING: DRAGON'S BREATH - BRACE!", telegraphSeconds)
      audio.playCue('dragon_breath_warning')
      events.dragonBreathWarning.emit({ duration: telegraphSeconds })
    } else {
      session.setWarning('PROJECTILE INBOUND - RAISE SHIELD!', telegraphSeconds)
      audio.playCue('projectile_warning')
      events.projectileWarning.emit({ duration: telegraphSeconds })
    }

    this.updateTelegraphVisuals()
  }

  private resolveAttack(): void {
    session.clearWarningIfExpired()
    const station = battlestations.getLocalStation()

    if (this.attackKind === 'dragonBreath') {
      audio.playCue('dragon_breath')
      this.animateDragonBreath()

      if (station) {
        const blocked = station.shieldActive
        const remaining = blocked ? 0 : battlestations.applyDamage(station, tuning.dragonBreathDamage)
        events.dragonBreathHit.emit({ damage: tuning.dragonBreathDamage, blocked })
        if (!blocked && remaining <= 0) {
          limbo.sendLocalPlayerToLimbo()
        }
      }
    } else {
      audio.playCue('projectile_impact')
      if (station) {
        const blocked = station.shieldActive
        const remaining = blocked ? 0 : battlestations.applyDamage(station, tuning.projectileDamage)
        events.projectileHit.emit({ damage: tuning.projectileDamage, blocked })
        spawnBurst(station.position, blocked ? Color4.create(0, 1, 1, 1) : Color4.Red(), 14, 1)
        if (!blocked && remaining <= 0) {
          limbo.sendLocalPlayerToLimbo()
        }
      }
    }

    this.nextAttackAt = Date.now() + tuning.bossAttackIntervalSeconds * 1000
  }

  private animateDragonBreath(): void {
    spawnBurst(Vector3.create(40, 2, 44), Color4.Red(), 50, 3)
    spawnBurst(Vector3.create(40, 2, 36), Color4.Yellow(), 35, 2)
  }

  reset(): void {
    this.nextAttackAt = Date.now() + tuning.bossAttackIntervalSeconds * 1000
    this.telegraphActive = false
    session.hudWarning = ''
    this.updateTelegraphVisuals()
  }

  private updateTelegraphVisuals(): void {
    const t = Transform.getMutable(this.warningEntity)
    if (this.telegraphActive && this.attackKind === 'dragonBreath') {
      t.position = Vector3.create(40, 0.15, 36)
      t.scale = Vector3.create(48, 0.2, 10)
    } else if (this.telegraphActive) {
      t.position = battlestations.getLocalStation()?.position ?? Vector3.create(40, 1, 32)
      t.scale = Vector3.create(4, 0.2, 4)
    } else {
      t.scale = Vector3.Zero()
    }
  }
}

export const bossAI = new BossAI()

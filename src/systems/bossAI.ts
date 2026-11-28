import { engine, Entity, Material, MeshRenderer, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { battlestations } from '../entities/battlestation'
import { hydra } from '../entities/hydra'
import { session } from '../state/session'
import { limbo } from './limbo'

type AttackKind = 'projectile' | 'dragonBreath' | 'laserSweep' | 'empBreath' | 'swarm'

class BossAI {
  private nextAttackAt: number = 0
  private attackKind: AttackKind = 'projectile'
  private telegraphEndsAt: number = 0
  private telegraphActive: boolean = false
  private warningEntity!: Entity
  private breathAt65Triggered: boolean = false
  private breathAt30Triggered: boolean = false

  init(): void {
    this.warningEntity = engine.addEntity()
    Transform.create(this.warningEntity, {
      position: Vector3.create(40, 0.15, 32),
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
    if (session.phase !== 'running' || !session.isHost) return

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
    const totalHpPercent = hydra.coreMaxHp > 0 ? ((hydra.coreHp + hydra.heads.reduce((sum, h) => sum + h.hp, 0)) / (hydra.coreMaxHp + hydra.heads.reduce((sum, h) => sum + h.maxHp, 0))) : 1

    if (!this.breathAt65Triggered && totalHpPercent <= 0.65) {
      this.breathAt65Triggered = true
      this.attackKind = 'dragonBreath'
    } else if (!this.breathAt30Triggered && totalHpPercent <= 0.30) {
      this.breathAt30Triggered = true
      this.attackKind = 'dragonBreath'
    } else {
      const roll = Math.random()
      if (roll < 0.3) this.attackKind = 'projectile'
      else if (roll < 0.55) this.attackKind = 'laserSweep'
      else if (roll < 0.75) this.attackKind = 'empBreath'
      else if (roll < 0.9) this.attackKind = 'swarm'
      else this.attackKind = 'dragonBreath'
    }

    const telegraphSeconds = this.getTelegraphSeconds(this.attackKind)
    this.telegraphActive = true
    this.telegraphEndsAt = Date.now() + telegraphSeconds * 1000

    switch (this.attackKind) {
      case 'dragonBreath':
        session.setWarning("WARNING: DRAGON'S BREATH - BRACE!", telegraphSeconds)
        audio.playCue('dragon_breath_warning')
        events.dragonBreathWarning.emit({ duration: telegraphSeconds })
        break
      case 'laserSweep':
        session.setWarning('LASER SWEEP INBOUND - RAISE SHIELD!', telegraphSeconds)
        audio.playCue('projectile_warning')
        break
      case 'empBreath':
        session.setWarning('EMP BURST INBOUND - RAISE SHIELD!', telegraphSeconds)
        audio.playCue('dragon_breath_warning')
        break
      case 'swarm':
        session.setWarning('CYBER-SERPENT SWARM INBOUND!', telegraphSeconds)
        audio.playCue('swarm_cue')
        break
      default:
        session.setWarning('PROJECTILE INBOUND - RAISE SHIELD!', telegraphSeconds)
        audio.playCue('projectile_warning')
    }

    this.updateTelegraphVisuals()
  }

  private getTelegraphSeconds(kind: AttackKind): number {
    switch (kind) {
      case 'dragonBreath': return tuning.dragonBreathTelegraphSeconds
      case 'laserSweep': return tuning.laserSweepTelegraphSeconds
      case 'empBreath': return tuning.empBreathTelegraphSeconds
      case 'swarm': return tuning.swarmTelegraphSeconds
      default: return tuning.projectileTelegraphSeconds
    }
  }

  private resolveAttack(): void {
    session.clearWarningIfExpired()
    const station = battlestations.getLocalStation()

    if (!station) {
      this.scheduleNext()
      return
    }

    const blocked = station.shieldActive
    let damage = 0
    let debuffSeconds = 0

    switch (this.attackKind) {
      case 'dragonBreath':
        audio.playCue('dragon_breath')
        damage = tuning.dragonBreathDamage
        break
      case 'laserSweep':
        audio.playCue('projectile_warning')
        damage = tuning.laserSweepDamage
        break
      case 'empBreath':
        audio.playCue('dragon_breath_warning')
        damage = tuning.empBreathDamage
        debuffSeconds = tuning.swarmDebuffSeconds * 0.6
        break
      case 'swarm':
        audio.playCue('swarm_cue')
        damage = tuning.swarmDamage
        debuffSeconds = tuning.swarmDebuffSeconds
        break
      default:
        audio.playCue('projectile_impact')
        damage = tuning.projectileDamage
        break
    }

    if (blocked) {
      audio.playCue('shield_down', station.position)
      battlestations.toggleShield(station)
    } else {
      const remaining = battlestations.applyDamage(station, damage)
      if (debuffSeconds > 0) session.applySwarmDebuff(debuffSeconds)
      if (remaining <= 0) limbo.sendLocalPlayerToLimbo()
    }

    this.scheduleNext()
  }

  private scheduleNext(): void {
    const interval = this.pickInterval()
    this.nextAttackAt = Date.now() + interval * 1000
  }

  private pickInterval(): number {
    const random = Math.random()
    if (random < 0.25) return tuning.laserSweepIntervalSeconds
    if (random < 0.5) return tuning.empBreathIntervalSeconds
    if (random < 0.75) return tuning.swarmIntervalSeconds
    if (random < 0.9) return tuning.projectileTelegraphSeconds + 2.0
    return tuning.bossAttackIntervalSeconds
  }

  reset(): void {
    this.nextAttackAt = Date.now() + tuning.bossAttackIntervalSeconds * 1000
    this.telegraphActive = false
    this.breathAt65Triggered = false
    this.breathAt30Triggered = false
    session.hudWarning = ''
    session.clearSwarmDebuff()
    this.updateTelegraphVisuals()
  }

  private updateTelegraphVisuals(): void {
    const t = Transform.getMutable(this.warningEntity)
    if (!this.telegraphActive) {
      t.scale = Vector3.Zero()
      return
    }

    t.position = Vector3.create(40, 0.15, 32)
    t.scale = Vector3.create(48, 0.2, 8)
  }
}

export const bossAI = new BossAI()


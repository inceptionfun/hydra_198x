import { engine, Entity, GltfContainer, Transform } from '@dcl/sdk/ecs'
import * as utils from '@dcl-sdk/utils'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { session } from '../state/session'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { spawnLaserBeam } from '../core/vfx'

export interface HeadState {
  index: number
  entity: Entity
  position: Vector3
  hp: number
  maxHp: number
  down: boolean
  downUntil: number
  downCount: number
}

const HYDRA_HEAD_MODEL = 'assets/models/hydra_head.glb'
const HYDRA_CORE_MODEL = 'assets/models/hydra_core.glb'
const HEAD_ALIVE_SCALE = Vector3.One()
const HEAD_DOWN_SCALE = Vector3.create(0.25, 0.25, 0.25)
const CORE_ALIVE_SCALE = Vector3.One()
const CORE_VULNERABLE_SCALE = Vector3.create(1.35, 1.35, 1.35)

class Hydra {
  coreEntity!: Entity
  coreHp: number = 0
  coreMaxHp: number = 0
  coreVulnerable: boolean = false
  heads: HeadState[] = []
  phaseLabel: string = 'IDLE'

  init(): void {
    const hpScale = session.hydraHpScale
    this.coreHp = Math.round(tuning.coreHp * hpScale)
    this.coreMaxHp = this.coreHp

    SceneLayout.hydraHeadPositions.forEach((position, index) => {
      const entity = engine.addEntity()
      GltfContainer.create(entity, { src: HYDRA_HEAD_MODEL })
      Transform.create(entity, {
        position,
        rotation: Quaternion.fromEulerDegrees(-90, 0, 0),
        scale: HEAD_ALIVE_SCALE
      })

      this.heads.push({
        index,
        entity,
        position,
        hp: Math.round(tuning.headBaseHp * hpScale),
        maxHp: Math.round(tuning.headBaseHp * hpScale),
        down: false,
        downUntil: 0,
        downCount: 0
      })
    })

    this.coreEntity = engine.addEntity()
    GltfContainer.create(this.coreEntity, { src: HYDRA_CORE_MODEL })
    Transform.create(this.coreEntity, {
      position: SceneLayout.corePosition,
      scale: CORE_ALIVE_SCALE
    })

    this.applyCoreVisuals()
  }

  getHead(index: number): HeadState | undefined {
    return this.heads[index]
  }

  damageHead(index: number, rawDamage: number): void {
    const head = this.heads[index]
    if (!head || head.down || this.coreVulnerable) return

    const damage = Math.max(1, Math.round(rawDamage))
    head.hp -= damage

    audio.playCue('hit_armor', head.position)

    const lethal = head.hp <= 0
    events.bossHit.emit({ headIndex: index, damage, lethal })

    if (lethal) this.downHead(head)
    else this.applyHeadVisuals(head)
  }

  damageCore(rawDamage: number): void {
    if (!this.coreVulnerable) return

    const damage = Math.max(1, Math.round(rawDamage))
    this.coreHp -= damage

    audio.playCue('hit_core', SceneLayout.corePosition)

    const lethal = this.coreHp <= 0
    events.bossHit.emit({ core: true, damage, lethal })

    if (lethal) {
      this.coreHp = 0
      this.phaseLabel = 'CORE DESTROYED'
      spawnLaserBeam(SceneLayout.corePosition, Vector3.add(SceneLayout.corePosition, Vector3.create(0, 6, 0)), Color4.Yellow(), 400)
      audio.playCue('explosion', SceneLayout.corePosition)
    }

    this.applyCoreVisuals()
  }

  update(dt: number): void {
    const now = Date.now()
    this.coreVulnerable = this.heads.length > 0 && this.heads.every((head) => head.down)

    // Heads regenerate only while the core is NOT exposed.
    if (!this.coreVulnerable) {
      for (const head of this.heads) {
        if (head.down && now >= head.downUntil) {
          this.reviveHead(head)
        }
      }
    }

    this.phaseLabel = this.coreVulnerable ? 'CORE EXPOSED - FIRE!' : 'DESTROY ALL HEADS'
    this.applyCoreVisuals()
  }

  private downHead(head: HeadState): void {
    head.down = true
    head.downCount += 1
    head.downUntil = Date.now() + tuning.headRegenSeconds * 1000
    head.hp = 0
    audio.playCue('head_down', head.position)
    this.applyHeadVisuals(head)
  }

  private reviveHead(head: HeadState): void {
    head.down = false
    head.maxHp = Math.round(tuning.headBaseHp * Math.pow(tuning.headHpScalePerDown, head.downCount) * session.hydraHpScale)
    head.hp = head.maxHp
    audio.playCue('head_regrow', head.position)
    this.applyHeadVisuals(head)
  }

  private applyHeadVisuals(head: HeadState): void {
    const t = Transform.getMutable(head.entity)
    t.scale = head.down ? HEAD_DOWN_SCALE : HEAD_ALIVE_SCALE
  }

  reset(): void {
    const hpScale = session.hydraHpScale
    this.coreHp = Math.round(tuning.coreHp * hpScale)
    this.coreMaxHp = this.coreHp
    this.coreVulnerable = false
    for (const head of this.heads) {
      head.hp = Math.round(tuning.headBaseHp * hpScale)
      head.maxHp = head.hp
      head.down = false
      head.downUntil = 0
      head.downCount = 0
      this.applyHeadVisuals(head)
    }
    this.applyCoreVisuals()
  }

  private applyCoreVisuals(): void {
    if (!this.coreEntity) return
    const t = Transform.getMutable(this.coreEntity)
    if (this.coreVulnerable && this.coreHp > 0) {
      const pulse = 1 + Math.sin(Date.now() / 200) * 0.15
      t.scale = Vector3.create(CORE_VULNERABLE_SCALE.x * pulse, CORE_VULNERABLE_SCALE.y * pulse, CORE_VULNERABLE_SCALE.z * pulse)
    } else {
      t.scale = CORE_ALIVE_SCALE
    }
  }
}

export const hydra = new Hydra()





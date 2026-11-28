import { engine, Entity, Material, MeshCollider, MeshRenderer, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { spawnBurst, spawnCoreExplosion } from '../core/vfx'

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

class Hydra {
  coreEntity!: Entity
  coreHp: number = 0
  coreMaxHp: number = 0
  coreVulnerable: boolean = false
  heads: HeadState[] = []
  phaseLabel: string = 'IDLE'

  init(): void {
    this.coreHp = tuning.coreHp
    this.coreMaxHp = tuning.coreHp

    SceneLayout.hydraHeadPositions.forEach((position, index) => {
      const entity = engine.addEntity()
      Transform.create(entity, {
        position,
        scale: Vector3.create(2.4, 2.4, 2.4)
      })
      MeshRenderer.setSphere(entity)
      MeshCollider.setSphere(entity)
      Material.setPbrMaterial(entity, {
        albedoColor: Color4.fromHexString(index === 1 ? '#b23b5c' : '#8e2f4a'),
        emissiveColor: { r: 1, g: 0.1, b: 0.15 },
        emissiveIntensity: 0.6,
        metallic: 0.6,
        roughness: 0.4
      })

      this.heads.push({
        index,
        entity,
        position,
        hp: tuning.headBaseHp,
        maxHp: tuning.headBaseHp,
        down: false,
        downUntil: 0,
        downCount: 0
      })
    })

    this.coreEntity = engine.addEntity()
    Transform.create(this.coreEntity, {
      position: SceneLayout.corePosition,
      scale: Vector3.create(3, 3, 3)
    })
    MeshRenderer.setSphere(this.coreEntity)
    MeshCollider.setSphere(this.coreEntity)
    Material.setPbrMaterial(this.coreEntity, {
      albedoColor: Color4.fromHexString('#2f3b4c'),
      emissiveColor: { r: 0.1, g: 0.1, b: 0.1 },
      emissiveIntensity: 0.2,
      metallic: 0.8,
      roughness: 0.25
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

    spawnBurst(head.position, Color4.Yellow(), 16, 1.1)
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

    spawnBurst(SceneLayout.corePosition, Color4.Yellow(), 20, 1.4)
    audio.playCue('hit_core', SceneLayout.corePosition)

    const lethal = this.coreHp <= 0
    events.bossHit.emit({ core: true, damage, lethal })

    if (lethal) {
      this.coreHp = 0
      this.phaseLabel = 'CORE DESTROYED'
      spawnCoreExplosion(SceneLayout.corePosition)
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
    spawnBurst(head.position, Color4.Red(), 30, 1.8)
    this.applyHeadVisuals(head)
  }

  private reviveHead(head: HeadState): void {
    head.down = false
    head.maxHp = Math.round(tuning.headBaseHp * Math.pow(tuning.headHpScalePerDown, head.downCount))
    head.hp = head.maxHp
    audio.playCue('head_regrow', head.position)
    spawnBurst(head.position, Color4.Purple(), 25, 1.6)
    this.applyHeadVisuals(head)
  }

  private applyHeadVisuals(head: HeadState): void {
    const t = Transform.getMutable(head.entity)
    t.scale = head.down
      ? Vector3.create(0.4, 0.4, 0.4)
      : Vector3.create(2.4, 2.4, 2.4)

    Material.setPbrMaterial(head.entity, {
      albedoColor: head.down ? Color4.fromHexString('#333333') : Color4.fromHexString('#b23b5c'),
      emissiveColor: { r: 1, g: 0.1, b: 0.15 },
      emissiveIntensity: head.down ? 0 : 0.8,
      metallic: 0.6,
      roughness: 0.4
    })
  }

  private applyCoreVisuals(): void {
    if (!this.coreEntity) return
    const alive = this.coreHp > 0
    Material.setPbrMaterial(this.coreEntity, {
      albedoColor: this.coreVulnerable && alive ? Color4.fromHexString('#ffd34d') : Color4.fromHexString('#2f3b4c'),
      emissiveColor: { r: 1, g: 0.7, b: 0.2 },
      emissiveIntensity: this.coreVulnerable && alive ? 2.5 : 0.2,
      metallic: 0.8,
      roughness: 0.25
    })
  }
}

export const hydra = new Hydra()

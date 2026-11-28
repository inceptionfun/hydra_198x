import { engine, Entity, GltfContainer, Transform } from '@dcl/sdk/ecs'
import * as utils from '@dcl-sdk/utils'
import { Color4, Quaternion, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { session } from '../state/session'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { spawnLaserBeam } from '../core/vfx'
import { bossSyncBus, readBossState, writeBossState } from '../net/sync'

export interface HeadState {
  index: number
  entity: Entity
  position: Vector3
  basePosition: Vector3
  hp: number
  maxHp: number
  down: boolean
  downUntil: number
  downCount: number
}

const HEAD_MODEL = 'assets/models/hydra_head.glb'
const CORE_MODEL = 'assets/models/hydra_core.glb'
const BODY_MODEL = 'assets/models/hydra_body.glb'
const NECK_MODEL = 'assets/models/hydra_neck.glb'
const SHARD_MODEL = 'assets/models/core_shard.glb'

const HEAD_ALIVE_SCALE = Vector3.One()
const HEAD_DOWN_SCALE = Vector3.create(0.3, 0.3, 0.3)
const CORE_ALIVE_SCALE = Vector3.One()
const CORE_VULNERABLE_SCALE = Vector3.create(1.3, 1.3, 1.3)

class Hydra {
  coreEntity!: Entity
  coreHp: number = 0
  coreMaxHp: number = 0
  coreVulnerable: boolean = false
  heads: HeadState[] = []
  phaseLabel: string = 'IDLE'
  private bodyEntity!: Entity
  private neckEntity!: Entity
  private shardEntities: Entity[] = []
  private lastWritten = ''

  init(): void {
    const hpScale = session.hydraHpScale
    this.coreHp = Math.round(tuning.coreHp * hpScale)
    this.coreMaxHp = this.coreHp

    SceneLayout.hydraHeadPositions.forEach((position, index) => {
      const entity = engine.addEntity()
      GltfContainer.create(entity, { src: HEAD_MODEL })
      Transform.create(entity, {
        position,
        rotation: Quaternion.fromEulerDegrees(-90, 0, 0),
        scale: HEAD_ALIVE_SCALE
      })
      this.heads.push({
        index,
        entity,
        position,
        basePosition: position,
        hp: Math.round(tuning.headBaseHp * hpScale),
        maxHp: Math.round(tuning.headBaseHp * hpScale),
        down: false,
        downUntil: 0,
        downCount: 0
      })
    })

    this.coreEntity = engine.addEntity()
    GltfContainer.create(this.coreEntity, { src: CORE_MODEL })
    Transform.create(this.coreEntity, {
      position: SceneLayout.corePosition,
      scale: CORE_ALIVE_SCALE
    })

    this.bodyEntity = engine.addEntity()
    GltfContainer.create(this.bodyEntity, { src: BODY_MODEL })
    Transform.create(this.bodyEntity, {
      position: Vector3.create(SceneLayout.bossPlatformPosition.x, SceneLayout.bossPlatformPosition.y + 2.9, SceneLayout.bossPlatformPosition.z),
      scale: Vector3.create(1.4, 1.4, 1.4)
    })

    this.neckEntity = engine.addEntity()
    GltfContainer.create(this.neckEntity, { src: NECK_MODEL })
    Transform.create(this.neckEntity, {
      position: Vector3.create(SceneLayout.corePosition.x, 3.0, SceneLayout.corePosition.z),
      scale: Vector3.create(1.2, 1.2, 1.2)
    })

    const shardOffsets = [
      Vector3.create(-2.5, 6.5, -1.5),
      Vector3.create(2.5, 6.5, -1.5),
      Vector3.create(0, 6.5, -3.0)
    ]
    for (const offset of shardOffsets) {
      const shard = engine.addEntity()
      GltfContainer.create(shard, { src: SHARD_MODEL })
      Transform.create(shard, {
        position: Vector3.add(SceneLayout.corePosition, offset),
        scale: Vector3.create(0.7, 0.7, 0.7)
      })
      this.shardEntities.push(shard)
    }

    // Late joiner: adopt any already synced boss state.
    if (!session.isHost) {
      const synced = readBossState()
      if (synced) this.applySyncedState(synced)
    }

    bossSyncBus.on('hydra-hit', (msg: { headIndex?: number; core?: boolean; damage: number }) => {
      if (!session.isHost) return
      if (msg.core) this.damageCore(msg.damage)
      else if (msg.headIndex !== undefined) this.damageHead(msg.headIndex, msg.damage)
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

    this.writeState()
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
    this.writeState()
  }

  update(dt: number): void {
    const now = Date.now()
    const time = now / 1000

    // Local visual motion for every client.
    for (const head of this.heads) {
      const phase = head.index * 1.7
      const x = head.basePosition.x + Math.sin(time * tuning.headBobSpeed + phase) * tuning.headBobAmpX
      const y = head.basePosition.y + Math.sin(time * tuning.headBobSpeed * 0.8 + phase * 1.3) * tuning.headBobAmpY
      head.position = Vector3.create(x, y, head.basePosition.z)
      const tr = Transform.getMutable(head.entity)
      tr.position = head.position
    }

    if (session.isHost) {
      this.coreVulnerable = this.heads.length > 0 && this.heads.every((head) => head.down)

      if (!this.coreVulnerable) {
        for (const head of this.heads) {
          if (head.down && now >= head.downUntil) {
            this.reviveHead(head)
          }
        }
      }

      this.phaseLabel = this.coreVulnerable ? 'CORE EXPOSED - FIRE!' : 'DESTROY ALL HEADS'
      this.applyCoreVisuals()
      this.writeState()
    } else {
      const synced = readBossState()
      if (synced) this.applySyncedState(synced)
    }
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
    this.writeState()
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

  private writeState(): void {
    if (!session.isHost) return
    const fingerprint = `${this.coreHp}|${this.heads.map((h) => `${h.hp}:${h.down ? 1 : 0}:${h.downCount}`).join('|')}`
    if (fingerprint === this.lastWritten) return
    this.lastWritten = fingerprint

    writeBossState({
      coreHp: this.coreHp,
      head0Hp: this.heads[0]?.hp ?? 0,
      head0Down: this.heads[0]?.down ?? false,
      head0DownCount: this.heads[0]?.downCount ?? 0,
      head1Hp: this.heads[1]?.hp ?? 0,
      head1Down: this.heads[1]?.down ?? false,
      head1DownCount: this.heads[1]?.downCount ?? 0,
      head2Hp: this.heads[2]?.hp ?? 0,
      head2Down: this.heads[2]?.down ?? false,
      head2DownCount: this.heads[2]?.downCount ?? 0,
      sessionStartedAt: session.sessionStartedAt,
      sessionState: session.phase === 'victory' ? 2 : session.phase === 'defeat' ? 1 : 0
    })
  }

  private applySyncedState(s: any): void {
    if (session.isHost) return
    this.coreHp = s.coreHp
    this.coreMaxHp = Math.max(this.coreMaxHp, s.coreHp)
    this.coreVulnerable = this.heads.length > 0 && this.heads.every((h) => h.down) && s.coreHp > 0

    const headStates = [
      { hp: s.head0Hp, down: s.head0Down, downCount: s.head0DownCount },
      { hp: s.head1Hp, down: s.head1Down, downCount: s.head1DownCount },
      { hp: s.head2Hp, down: s.head2Down, downCount: s.head2DownCount }
    ]
    for (let i = 0; i < this.heads.length; i++) {
      const h = this.heads[i]
      const hs = headStates[i]
      if (!hs) continue
      h.hp = hs.hp
      h.down = hs.down
      h.downCount = hs.downCount
      this.applyHeadVisuals(h)
    }

    this.phaseLabel = this.coreVulnerable ? 'CORE EXPOSED - FIRE!' : 'DESTROY ALL HEADS'
    this.applyCoreVisuals()
  }
}

export const hydra = new Hydra()

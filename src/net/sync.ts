import { engine, Entity, Schemas } from '@dcl/sdk/ecs'
import { syncEntity } from '@dcl/sdk/network'
import { MessageBus } from '@dcl/sdk/message-bus'
import { tuning } from '../config'

export const BossSyncState = engine.defineComponent('hydra-198x::boss-sync', {
  coreHp: Schemas.Int,
  head0Hp: Schemas.Int,
  head0Down: Schemas.Boolean,
  head0DownCount: Schemas.Int,
  head1Hp: Schemas.Int,
  head1Down: Schemas.Boolean,
  head1DownCount: Schemas.Int,
  head2Hp: Schemas.Int,
  head2Down: Schemas.Boolean,
  head2DownCount: Schemas.Int,
  sessionStartedAt: Schemas.Int64,
  sessionState: Schemas.Int
})

export const bossSyncBus = new MessageBus()

enum SyncIds {
  BOSS_STATE = 11
}

let bossEntity: Entity | null = null

export function initSync(): void {
  const entity = engine.addEntity()
  BossSyncState.create(entity, {
    coreHp: tuning.coreHp,
    head0Hp: tuning.headBaseHp,
    head0Down: false,
    head0DownCount: 0,
    head1Hp: tuning.headBaseHp,
    head1Down: false,
    head1DownCount: 0,
    head2Hp: tuning.headBaseHp,
    head2Down: false,
    head2DownCount: 0,
    sessionStartedAt: 0,
    sessionState: 0
  })

  syncEntity(entity, [BossSyncState.componentId], SyncIds.BOSS_STATE)
  bossEntity = entity
}

export function readBossState() {
  if (bossEntity === null || !BossSyncState.has(bossEntity)) return null
  return BossSyncState.get(bossEntity)
}

export function writeBossState(state: {
  coreHp: number
  head0Hp: number
  head0Down: boolean
  head0DownCount: number
  head1Hp: number
  head1Down: boolean
  head1DownCount: number
  head2Hp: number
  head2Down: boolean
  head2DownCount: number
  sessionStartedAt: number
  sessionState: number
}): void {
  if (bossEntity === null) return
  BossSyncState.createOrReplace(bossEntity, state)
}


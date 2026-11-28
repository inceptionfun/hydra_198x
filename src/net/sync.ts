import { engine, Schemas } from '@dcl/sdk/ecs'
import { syncEntity } from '@dcl/sdk/network'
import { MessageBus } from '@dcl/sdk/message-bus'
import { tuning } from '../config'
import { hydra } from '../entities/hydra'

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

export function initSync(): void {
  const bossEntity = engine.addEntity()
  BossSyncState.create(bossEntity, {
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

  syncEntity(bossEntity, [BossSyncState.componentId], SyncIds.BOSS_STATE)

  bossSyncBus.on('hydra-hit', (msg: { headIndex?: number; core?: boolean; damage: number }) => {
    if (msg.core) {
      hydra.damageCore(msg.damage)
    } else if (msg.headIndex !== undefined) {
      hydra.damageHead(msg.headIndex, msg.damage)
    }
  })
}

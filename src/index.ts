import { engine } from '@dcl/sdk/ecs'
import { arena } from './entities/arena'
import { battlestations } from './entities/battlestation'
import { hydra } from './entities/hydra'
import { npcAlly } from './entities/npcAlly'

import { bossAI } from './systems/bossAI'
import { botPlayer } from './systems/botPlayer'
import { combat } from './systems/combat'
import { gameLoop } from './systems/gameLoop'
import { limbo } from './systems/limbo'
import { periscope } from './systems/periscope'
import { initSync } from './net/sync'
import { setupUi, toggleDebugPanel } from './ui/hud'

import { InputAction, inputSystem, PointerEventType } from '@dcl/sdk/ecs'

let debugToggleAt = 0

export function main(): void {
  arena.init()
  hydra.init()
  npcAlly.init()
  battlestations.init()
  periscope.init()
  bossAI.init()
  limbo.update(0)
  combat.update(0)

  initSync()
  setupUi()
  gameLoop.start()

  engine.addSystem((dt: number) => {
    // Order is intentional: input -> simulation -> presentation.
    handleDebugToggle()
    gameLoop.update(dt)
    periscope.update(dt)
    combat.update(dt)
    bossAI.update(dt)
    botPlayer.update(dt)
    limbo.update(dt)
    hydra.update(dt)
    npcAlly.update(dt)
    battlestations.update(dt)
  }, 1, 'hydra-198x-systems')
}

function handleDebugToggle(): void {
  const now = Date.now()
  if (inputSystem.getInputCommand(InputAction.IA_ACTION_4, PointerEventType.PET_DOWN) && now >= debugToggleAt) {
    debugToggleAt = now + 300
    toggleDebugPanel()
  }
}






import { engine, InputAction, inputSystem, PointerEventType } from '@dcl/sdk/ecs'
import { DEBUG_UI, NPC_ALLY } from './config'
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

let debugToggleAt = 0

export function main(): void {
  arena.init()
  hydra.init()
  if (NPC_ALLY) npcAlly.init()
  battlestations.init()
  periscope.init()
  bossAI.init()
  botPlayer.init()
  limbo.update(0)
  combat.update(0)

  initSync()
  setupUi()
  // First-person periscope view by default for battle watching.
  periscope.toggle()
  gameLoop.start()

  engine.addSystem((dt: number) => {
    handleDebugToggle()
    gameLoop.update(dt)
    periscope.update(dt)
    combat.update(dt)
    bossAI.update(dt)
    botPlayer.update(dt)
    limbo.update(dt)
    hydra.update(dt)
    if (NPC_ALLY) npcAlly.update(dt)
    battlestations.update(dt)
  }, 1, 'hydra-198x-systems')
}

function handleDebugToggle(): void {
  if (!DEBUG_UI) return
  const now = Date.now()
  if (inputSystem.getInputCommand(InputAction.IA_ACTION_4, PointerEventType.PET_DOWN) && now >= debugToggleAt) {
    debugToggleAt = now + 300
    toggleDebugPanel()
  }
}




import { InputAction, inputSystem, PointerEventType } from '@dcl/sdk/ecs'
import { movePlayerTo } from '~system/RestrictedActions'
import { SceneLayout } from '../config'
import { battlestations } from '../entities/battlestation'
import { session } from '../state/session'

class TurretSwitcher {
  private nextSwitchAt: number = 0

  init(): void {}

  update(dt: number): void {
    if (session.phase !== 'running') return
    if (Date.now() < this.nextSwitchAt) return

    const pressed = inputSystem.getInputCommand(InputAction.IA_ACTION_3, PointerEventType.PET_DOWN) !== null
    if (!pressed) return

    this.nextSwitchAt = Date.now() + 500

    const count = SceneLayout.turretPositions.length
    battlestations.localStationIndex = (battlestations.localStationIndex + 1) % count
    const turret = SceneLayout.turretPositions[battlestations.localStationIndex]

    void movePlayerTo({
      newRelativePosition: turret,
      cameraTarget: SceneLayout.corePosition,
      duration: 0.6
    })
  }
}

export const turretSwitcher = new TurretSwitcher()



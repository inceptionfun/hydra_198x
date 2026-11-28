import { movePlayerTo } from '~system/RestrictedActions'
import { SceneLayout, TURRET_SWITCH_INTERVAL_SECONDS } from '../config'
import { battlestations } from '../entities/battlestation'
import { session } from '../state/session'

class TurretSwitcher {
  private nextSwitchAt: number = 0

  init(): void {
    this.nextSwitchAt = Date.now() + TURRET_SWITCH_INTERVAL_SECONDS * 1000
  }

  update(dt: number): void {
    if (session.phase !== 'running') return
    if (Date.now() < this.nextSwitchAt) return

    this.nextSwitchAt = Date.now() + TURRET_SWITCH_INTERVAL_SECONDS * 1000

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

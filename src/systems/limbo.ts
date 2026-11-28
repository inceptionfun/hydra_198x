// no engine import needed
import { movePlayerTo } from '~system/RestrictedActions'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { battlestations } from '../entities/battlestation'
import { session } from '../state/session'

class LimboController {
  private lastLimboSecond: number = -1

  sendLocalPlayerToLimbo(): void {
    if (session.localPlayerDown) return

    session.localPlayerDown = true
    session.setPlayerInLimbo(session.localPlayerId, true)
    session.localPlayerLimboUntil = Date.now() + tuning.limboSeconds * 1000
    session.localPlayerHealth = 0
    this.lastLimboSecond = -1
    audio.playCue('limbo_warp', SceneLayout.limboPosition)

    void movePlayerTo({
      newRelativePosition: SceneLayout.limboPosition,
      cameraTarget: SceneLayout.limboCameraTarget,
      duration: 1
    })

    events.playerDown.emit({ playerId: session.localPlayerId })
  }

  update(dt: number): void {
    if (!session.localPlayerDown) return

    const secondsLeft = Math.ceil(session.limboSecondsLeft)
    if (secondsLeft !== this.lastLimboSecond) {
      this.lastLimboSecond = secondsLeft
    }

    if (Date.now() >= session.localPlayerLimboUntil) {
      this.reviveLocalPlayer()
    }
  }

  private reviveLocalPlayer(): void {
    session.localPlayerDown = false
    session.setPlayerInLimbo(session.localPlayerId, false)
    session.localPlayerHealth = session.localPlayerMaxHealth

    const station = battlestations.getStation(battlestations.localStationIndex)
    if (station) {
      battlestations.resetStation(station)
    }

    void movePlayerTo({
      newRelativePosition: station?.position ?? SceneLayout.turretPositions[0],
      cameraTarget: SceneLayout.limboCameraTarget,
      duration: 1
    })

    audio.playCue('respawn')
    events.playerRevived.emit({ playerId: session.localPlayerId })
  }
}

export const limbo = new LimboController()



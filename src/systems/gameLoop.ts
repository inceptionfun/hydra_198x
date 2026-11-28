// no engine import needed
import { INFINITE_TIMER, tuning } from '../config'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { battlestations } from '../entities/battlestation'
import { hydra } from '../entities/hydra'
import { session } from '../state/session'
import { bossAI } from './bossAI'
import { periscope } from './periscope'

class GameLoop {
  private started: boolean = false

  start(): void {
    if (this.started) return
    this.started = true
    this.beginSession()
  }

  update(dt: number): void {
    session.clearWarningIfExpired()

    if (session.phase === 'running') {
      if (!INFINITE_TIMER) {
        const elapsed = (Date.now() - session.sessionStartedAt) / 1000
        session.timeLeftSeconds = Math.max(0, tuning.sessionDurationSeconds - elapsed * tuning.timerSpeed)
        if (session.timeLeftSeconds <= 0) {
          this.endSession('defeat')
          return
        }
      }

      if (hydra.coreHp <= 0) {
        this.endSession('victory')
      }

      this.updateShieldInput()
    }
  }

  private beginSession(): void {
    session.phase = 'running'
    session.sessionStartedAt = Date.now()
    session.timeLeftSeconds = INFINITE_TIMER ? 999999 : tuning.sessionDurationSeconds
    session.localPlayerHealth = session.localPlayerMaxHealth
    session.localPlayerDown = false
    audio.playCue('turret_hum')
  }

  private updateShieldInput(): void {
    if (periscope.shieldPressed()) {
      const station = battlestations.getLocalStation()
      if (station) battlestations.toggleShield(station)
    }

    // Periscope is always on; turret switching is handled by TurretSwitcher.
  }

  restart(): void {
    session.phase = 'running'
    session.sessionStartedAt = Date.now()
    session.timeLeftSeconds = INFINITE_TIMER ? 999999 : tuning.sessionDurationSeconds
    session.localPlayerHealth = session.localPlayerMaxHealth
    session.localPlayerDown = false
    session.localPlayerLimboUntil = 0
    session.hudWarning = ''
    session.resetStats()
    hydra.reset()
    battlestations.resetAll()
    bossAI.reset()
    audio.playCue('turret_hum')
  }

  private endSession(result: 'victory' | 'defeat'): void {
    session.phase = result
    if (result === 'victory') {
      audio.playCue('victory_sting')
      events.victory.emit({ timeLeft: session.timeLeftSeconds })
    } else {
      audio.playCue('defeat_sting')
      events.defeat.emit({ timeLeft: session.timeLeftSeconds })
    }
  }
}

export const gameLoop = new GameLoop()





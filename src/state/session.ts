import { getPlayer, onEnterScene, onLeaveScene } from '@dcl/sdk/players'
import { BOT_PLAYER, defaultTuning, getDamageScale, getHydraHpScale } from '../config'

export type GamePhase = 'idle' | 'running' | 'victory' | 'defeat'

class SessionManager {
  phase: GamePhase = 'idle'
  timeLeftSeconds: number = defaultTuning.sessionDurationSeconds
  sessionStartedAt: number = 0
  localPlayerHealth: number = 100
  localPlayerMaxHealth: number = 100
  localPlayerDown: boolean = false
  localPlayerLimboUntil: number = 0
  localPlayerId: string = 'local'
  hudWarning: string = ''
  warningUntil: number = 0
  shotsFired: number = 0
  shotsHit: number = 0
  headshots: number = 0

  private _players = new Set<string>()
  private _limboPlayers = new Set<string>()
  private _playerOrder: string[] = []
  allyCount: number = 0
  botCount: number = BOT_PLAYER ? 1 : 0
  swarmDebuffUntil: number = 0

  constructor() {
    const local = getPlayer()
    if (local) {
      this.localPlayerId = local.userId
      this._players.add(local.userId)
      this._playerOrder.push(local.userId)
    }

    onEnterScene((player) => {
      this._players.add(player.userId)
      if (!this._playerOrder.includes(player.userId)) this._playerOrder.push(player.userId)
    })

    onLeaveScene((userId) => {
      this._players.delete(userId)
      this._playerOrder = this._playerOrder.filter((id) => id !== userId)
      this._limboPlayers.delete(userId)
    })
  }

  get isHost(): boolean {
    return this._playerOrder.length === 0 || this._playerOrder[0] === this.localPlayerId
  }

  get playerCount(): number {
    return Math.max(1, this._players.size)
  }

  get activePlayerCount(): number {
    return Math.max(1, [...this._players].filter((id) => !this._limboPlayers.has(id)).length)
  }

  getPlayerStationIndex(userId: string): number {
    const idx = this._playerOrder.indexOf(userId)
    return idx >= 0 ? idx % 3 : 0
  }

  setPlayerInLimbo(userId: string, inLimbo: boolean): void {
    if (inLimbo) this._limboPlayers.add(userId)
    else this._limboPlayers.delete(userId)
  }

  get combatantCount(): number {
    return Math.max(1, this.activePlayerCount + this.allyCount + this.botCount)
  }

  get hydraHpScale(): number {
    return getHydraHpScale(this.combatantCount)
  }

  get damageScale(): number {
    return getDamageScale(this.activePlayerCount)
  }

  get localPlayerInLimbo(): boolean {
    return this.localPlayerDown && Date.now() < this.localPlayerLimboUntil
  }

  get limboSecondsLeft(): number {
    if (!this.localPlayerDown) return 0
    return Math.max(0, (this.localPlayerLimboUntil - Date.now()) / 1000)
  }

  setWarning(text: string, durationSeconds: number): void {
    this.hudWarning = text
    this.warningUntil = Date.now() + durationSeconds * 1000
  }

  get swarmDebuffActive(): boolean {
    return Date.now() < this.swarmDebuffUntil
  }

  applySwarmDebuff(durationSeconds: number): void {
    this.swarmDebuffUntil = Date.now() + durationSeconds * 1000
  }

  clearSwarmDebuff(): void {
    this.swarmDebuffUntil = 0
  }

  clearWarningIfExpired(): void {
    if (this.hudWarning && Date.now() >= this.warningUntil) {
      this.hudWarning = ''
    }
  }

  recordShot(hit: boolean, headshot: boolean): void {
    this.shotsFired += 1
    if (hit) this.shotsHit += 1
    if (headshot) this.headshots += 1
  }

  get accuracy(): number {
    return this.shotsFired > 0 ? this.shotsHit / this.shotsFired : 0
  }

  resetStats(): void {
    this.shotsFired = 0
    this.shotsHit = 0
    this.headshots = 0
  }
}

export const session = new SessionManager()














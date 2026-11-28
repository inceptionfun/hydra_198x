import { Vector3 } from '@dcl/sdk/math'

export class Emitter<T> {
  private listeners: Array<(payload: T) => void> = []

  on(cb: (payload: T) => void): void {
    this.listeners.push(cb)
  }

  emit(payload: T): void {
    for (const cb of this.listeners) {
      cb(payload)
    }
  }
}

export interface BossHitPayload {
  headIndex?: number
  core?: boolean
  damage: number
  lethal: boolean
}

export interface ShotFiredPayload {
  origin: Vector3
  direction: Vector3
}

export const events = {
  bossHit: new Emitter<BossHitPayload>(),
  shotFired: new Emitter<ShotFiredPayload>(),
  dragonBreathWarning: new Emitter<{ duration: number }>(),
  dragonBreathHit: new Emitter<{ damage: number; blocked: boolean }>(),
  projectileWarning: new Emitter<{ duration: number }>(),
  projectileHit: new Emitter<{ damage: number; blocked: boolean }>(),
  playerDown: new Emitter<{ playerId: string }>(),
  playerRevived: new Emitter<{ playerId: string }>(),
  victory: new Emitter<{ timeLeft: number }>(),
  defeat: new Emitter<{ timeLeft: number }>()
}

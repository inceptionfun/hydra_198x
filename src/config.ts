import { Vector3 } from '@dcl/sdk/math'

export const SceneLayout = {
  deckPosition: Vector3.create(32, 0.5, 8),
  deckSize: Vector3.create(56, 1, 12),
  bossPlatformPosition: Vector3.create(32, 0.5, 24),
  bossPlatformSize: Vector3.create(22, 1, 8),
  limboPosition: Vector3.create(58, 2.5, 20),
  limboCameraTarget: Vector3.create(32, 8, 24),
  corePosition: Vector3.create(32, 7, 24),
  hydraHeadPositions: [
    Vector3.create(20, 8, 24),
    Vector3.create(32, 10.5, 24),
    Vector3.create(44, 8, 24)
  ],
  turretPositions: [
    Vector3.create(16, 1.2, 8),
    Vector3.create(32, 1.2, 8),
    Vector3.create(48, 1.2, 8)
  ],
  turretNames: ['ALPHA', 'BRAVO', 'CHARLIE']
}

export interface TuningConfig {
  sessionDurationSeconds: number
  timerSpeed: number
  baseShotDamage: number
  damageScalingPerPlayer: number
  periscopeAimLag: number
  shotCooldownSeconds: number
  shieldDurationSeconds: number
  shieldCooldownSeconds: number
  headBaseHp: number
  headHpScalePerDown: number
  headRegenSeconds: number
  coreHp: number
  bossAttackIntervalSeconds: number
  dragonBreathChance: number
  dragonBreathTelegraphSeconds: number
  dragonBreathDamage: number
  projectileTelegraphSeconds: number
  projectileDamage: number
  limboSeconds: number
}

export const defaultTuning: TuningConfig = {
  sessionDurationSeconds: 300,
  timerSpeed: 1,
  baseShotDamage: 18,
  damageScalingPerPlayer: 0.45,
  periscopeAimLag: 4.5,
  shotCooldownSeconds: 0.35,
  shieldDurationSeconds: 2.2,
  shieldCooldownSeconds: 6,
  headBaseHp: 120,
  headHpScalePerDown: 1.25,
  headRegenSeconds: 20,
  coreHp: 450,
  bossAttackIntervalSeconds: 7,
  dragonBreathChance: 0.35,
  dragonBreathTelegraphSeconds: 2.4,
  dragonBreathDamage: 34,
  projectileTelegraphSeconds: 1.1,
  projectileDamage: 14,
  limboSeconds: 60
}

export const tuning: TuningConfig = { ...defaultTuning }

export function resetTuning(): void {
  Object.assign(tuning, defaultTuning)
}

export function getDamageScale(playerCount: number): number {
  const n = Math.max(1, playerCount)
  return 1 / (1 + (n - 1) * tuning.damageScalingPerPlayer)
}

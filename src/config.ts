import { Vector3 } from '@dcl/sdk/math'

export const SceneLayout = {
  deckPosition: Vector3.create(40, 0.5, 32),
  deckSize: Vector3.create(56, 1, 12),
  bossPlatformPosition: Vector3.create(40, 0.5, 48),
  bossPlatformSize: Vector3.create(22, 1, 8),
  limboPosition: Vector3.create(68, 6, 28),
  limboCameraTarget: Vector3.create(40, 8.5, 48),
  corePosition: Vector3.create(40, 8.5, 48),
  hydraHeadPositions: [
    Vector3.create(28, 9, 48),
    Vector3.create(40, 5, 48),
    Vector3.create(52, 9, 48)
  ],
  turretPositions: [
    Vector3.create(24, 1.2, 32),
    Vector3.create(40, 1.2, 32),
    Vector3.create(56, 1.2, 32)
  ],
  turretNames: ['ALPHA', 'BRAVO', 'CHARLIE']
}

export const PRODUCTION = true
export const DEBUG_UI = !PRODUCTION
export const NPC_ALLY = false
export const INFINITE_TIMER = false
export const TURRET_SWITCH_INTERVAL_SECONDS = 8
export const BOT_PLAYER = false

export interface TuningConfig {
  sessionDurationSeconds: number
  timerSpeed: number
  baseShotDamage: number
  damageScalingPerPlayer: number
  periscopeAimLag: number
  shotCooldownSeconds: number
  turretMatchBonus: number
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
  npcShotDamage: number
  npcShotCooldownSeconds: number
  botFireCooldownSeconds: number
  botMissChance: number
  botDamageScale: number
  laserSweepIntervalSeconds: number
  laserSweepDamage: number
  laserSweepTelegraphSeconds: number
  empBreathIntervalSeconds: number
  empBreathDamage: number
  empBreathTelegraphSeconds: number
  swarmIntervalSeconds: number
  swarmDamage: number
  swarmTelegraphSeconds: number
  swarmDebuffSeconds: number
  headBobAmpX: number
  headBobAmpY: number
  headBobSpeed: number
}

export const defaultTuning: TuningConfig = {
  sessionDurationSeconds: 300,
  timerSpeed: 1,
  baseShotDamage: 45,
  damageScalingPerPlayer: 0.5,
  periscopeAimLag: 4.5,
  shotCooldownSeconds: 0.4,
  turretMatchBonus: 1.5,
  shieldDurationSeconds: 2.2,
  shieldCooldownSeconds: 6,
  headBaseHp: 300,
  headHpScalePerDown: 1.25,
  headRegenSeconds: 20,
  coreHp: 1000,
  bossAttackIntervalSeconds: 7,
  dragonBreathChance: 0.35,
  dragonBreathTelegraphSeconds: 2.4,
  dragonBreathDamage: 34,
  projectileTelegraphSeconds: 1.1,
  projectileDamage: 14,
  limboSeconds: 60,
  npcShotDamage: 5,
  npcShotCooldownSeconds: 1.1,
  botFireCooldownSeconds: 0.65,
  botMissChance: 0.3,
  botDamageScale: 0.8,
  laserSweepIntervalSeconds: 10,
  laserSweepDamage: 18,
  laserSweepTelegraphSeconds: 1.2,
  empBreathIntervalSeconds: 9,
  empBreathDamage: 22,
  empBreathTelegraphSeconds: 1.5,
  swarmIntervalSeconds: 14,
  swarmDamage: 12,
  swarmTelegraphSeconds: 1.2,
  swarmDebuffSeconds: 5,
  headBobAmpX: 1.2,
  headBobAmpY: 0.8,
  headBobSpeed: 0.7
}

export const tuning: TuningConfig = { ...defaultTuning }

export function resetTuning(): void {
  Object.assign(tuning, defaultTuning)
}

export function getHydraHpScale(combatants: number): number {
  const n = Math.max(1, combatants)
  return 1 + 0.4 * (n - 1)
}

export function getDamageScale(playerCount: number): number {
  const n = Math.max(1, playerCount)
  return 1 / (1 + (n - 1) * tuning.damageScalingPerPlayer)
}













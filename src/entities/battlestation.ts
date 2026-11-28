import { engine, Entity, GltfContainer, Material, MeshCollider, MeshRenderer, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'

export interface StationState {
  index: number
  entity: Entity
  shieldEntity: Entity
  position: Vector3
  health: number
  shieldActive: boolean
  shieldUntil: number
  shieldCooldownUntil: number
}

const TURRET_MODEL = 'assets/models/turret.glb'
const TURRET_MODEL_BASE_Y = -1.1226213168019064

class Battlestations {
  stations: StationState[] = []
  localStationIndex: number = 0

  init(): void {
    SceneLayout.turretPositions.forEach((position, index) => {
      // Visual: shared turret GLB (BMG_ARENA turret, ~2.83 x 1.94 x 1.95 m).
      const entity = engine.addEntity()
      GltfContainer.create(entity, { src: TURRET_MODEL })
      Transform.create(entity, {
        position: Vector3.create(position.x, 1.0 - TURRET_MODEL_BASE_Y, position.z),
        scale: Vector3.One()
      })

      // Invisible collider keeps players from walking through the turret base.
      const colliderEntity = engine.addEntity()
      Transform.create(colliderEntity, {
        position: Vector3.create(position.x, 1.0, position.z),
        scale: Vector3.create(2.8, 1.0, 1.95)
      })
      MeshCollider.setBox(colliderEntity)

      // Shield bubble.
      const shieldEntity = engine.addEntity()
      Transform.create(shieldEntity, {
        position: Vector3.create(position.x, position.y + 1.4, position.z),
        scale: Vector3.Zero()
      })
      MeshRenderer.setSphere(shieldEntity)
      Material.setPbrMaterial(shieldEntity, {
        albedoColor: Color4.create(0.2, 0.8, 1, 0.35),
        emissiveColor: { r: 0.2, g: 0.8, b: 1 },
        emissiveIntensity: 1.5,
        metallic: 0.1,
        roughness: 0.2
      })

      this.stations.push({
        index,
        entity,
        shieldEntity,
        position,
        health: 100,
        shieldActive: false,
        shieldUntil: 0,
        shieldCooldownUntil: 0
      })
    })
  }

  getStation(index: number): StationState | undefined {
    return this.stations[index]
  }

  getLocalStation(): StationState | undefined {
    return this.stations[this.localStationIndex]
  }

  update(dt: number): void {
    const now = Date.now()
    for (const station of this.stations) {
      if (station.shieldActive && now >= station.shieldUntil) {
        this.deactivateShield(station)
      }

      const t = Transform.getMutable(station.shieldEntity)
      t.scale = station.shieldActive ? Vector3.create(1.9, 1.9, 1.9) : Vector3.Zero()
    }
  }

  toggleShield(station: StationState): boolean {
    const now = Date.now()
    if (station.shieldActive) {
      this.deactivateShield(station)
      return false
    }

    if (now < station.shieldCooldownUntil) return false

    station.shieldActive = true
    station.shieldUntil = now + tuning.shieldDurationSeconds * 1000
    station.shieldCooldownUntil = station.shieldUntil + tuning.shieldCooldownSeconds * 1000
    audio.playCue('shield_up', station.position)
    return true
  }

  applyDamage(station: StationState, damage: number): number {
    if (station.shieldActive) {
      audio.playCue('shield_down', station.position)
      this.deactivateShield(station)
      return 0
    }

    station.health = Math.max(0, station.health - damage)
    return station.health
  }

  resetStation(station: StationState): void {
    station.health = 100
    station.shieldActive = false
    station.shieldUntil = 0
    station.shieldCooldownUntil = 0
    Transform.getMutable(station.shieldEntity).scale = Vector3.Zero()
  }

  resetAll(): void {
    for (const station of this.stations) this.resetStation(station)
  }

  private deactivateShield(station: StationState): void {
    station.shieldActive = false
    Transform.getMutable(station.shieldEntity).scale = Vector3.Zero()
  }
}

export const battlestations = new Battlestations()


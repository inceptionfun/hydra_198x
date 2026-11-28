import {
  CameraModeArea,
  CameraType,
  engine,
  Entity,
  InputAction,
  inputSystem,
  Material,
  MeshCollider,
  MeshRenderer,
  PointerEventType,
  Transform
} from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'
import { battlestations } from '../entities/battlestation'
import { session } from '../state/session'

class PeriscopeController {
  isPeriscope: boolean = false
  aimDirection: Vector3 = Vector3.Forward()
  reticleEntity!: Entity
  cameraAreaEntity!: Entity
  private nextToggleAt: number = 0

  init(): void {
    this.cameraAreaEntity = engine.addEntity()
    Transform.create(this.cameraAreaEntity, {
      position: SceneLayout.turretPositions[battlestations.localStationIndex],
      scale: Vector3.create(3, 3, 3)
    })

    this.reticleEntity = engine.addEntity()
    Transform.create(this.reticleEntity, {
      position: Vector3.add(SceneLayout.turretPositions[battlestations.localStationIndex], Vector3.scale(Vector3.Forward(), 20)),
      scale: Vector3.create(0.35, 0.35, 0.35)
    })
    MeshRenderer.setSphere(this.reticleEntity)
    MeshCollider.setSphere(this.reticleEntity)
    Material.setPbrMaterial(this.reticleEntity, {
      albedoColor: Color4.create(1, 0.9, 0.1, 0.9),
      emissiveColor: { r: 1, g: 0.8, b: 0.1 },
      emissiveIntensity: 3,
      metallic: 0,
      roughness: 0.4
    })
  }

  toggle(): void {
    const now = Date.now()
    if (now < this.nextToggleAt) return
    this.nextToggleAt = now + 300

    this.isPeriscope = !this.isPeriscope

    if (this.isPeriscope) {
      const station = SceneLayout.turretPositions[battlestations.localStationIndex]
      CameraModeArea.createOrReplace(this.cameraAreaEntity, {
        area: Vector3.create(3, 3, 3),
        mode: CameraType.CT_FIRST_PERSON
      })
      Transform.createOrReplace(this.cameraAreaEntity, {
        position: station,
        scale: Vector3.create(3, 3, 3)
      })
      audio.playCue('turret_hum', station)
    } else {
      CameraModeArea.deleteFrom(this.cameraAreaEntity)
    }
  }

  update(dt: number): void {
    if (!Transform.has(engine.CameraEntity)) return
    const camera = Transform.get(engine.CameraEntity)

    if (this.isPeriscope) {
      const targetDir = Vector3.rotate(Vector3.Forward(), camera.rotation)
      const aimLag = session.swarmDebuffActive ? tuning.periscopeAimLag * 2 : tuning.periscopeAimLag
      const t = 1 - Math.exp(-dt * aimLag)
      this.aimDirection = Vector3.normalize(Vector3.lerp(this.aimDirection, targetDir, t))
    } else {
      this.aimDirection = Vector3.normalize(
        Vector3.lerp(this.aimDirection, Vector3.rotate(Vector3.Forward(), camera.rotation), dt * 2)
      )
    }

    const reticlePos = Vector3.add(camera.position, Vector3.scale(this.aimDirection, 22))
    const reticleTransform = Transform.getMutable(this.reticleEntity)
    reticleTransform.position = reticlePos
    reticleTransform.scale = this.isPeriscope ? Vector3.create(0.35, 0.35, 0.35) : Vector3.Zero()
  }

  firePressed(): boolean {
    return (
      inputSystem.getInputCommand(InputAction.IA_POINTER, PointerEventType.PET_DOWN) !== null &&
      this.isPeriscope
    )
  }

  shieldPressed(): boolean {
    return inputSystem.getInputCommand(InputAction.IA_SECONDARY, PointerEventType.PET_DOWN) !== null
  }

  togglePressed(): boolean {
    return inputSystem.getInputCommand(InputAction.IA_ACTION_3, PointerEventType.PET_DOWN) !== null
  }
}

export const periscope = new PeriscopeController()




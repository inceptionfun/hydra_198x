import { engine, MainCamera, Transform, VirtualCamera } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'

const CAM_POS = Vector3.create(40, 70, 40)
const CAM_TARGET = Vector3.create(40, 0, 40)

let camEntity: number | null = null

export function initDevCamera(): void {
  if (camEntity !== null) return

  const target = engine.addEntity()
  Transform.create(target, { position: CAM_TARGET })

  const cam = engine.addEntity()
  Transform.create(cam, { position: CAM_POS })
  VirtualCamera.create(cam, {
    defaultTransition: {
      transitionMode: VirtualCamera.Transition.Speed(1.5)
    },
    fov: 60,
    lookAtEntity: target
  })

  MainCamera.createOrReplace(engine.CameraEntity, { virtualCameraEntity: cam })
  camEntity = cam
}

export function disableDevCamera(): void {
  if (camEntity === null) return
  MainCamera.getMutable(engine.CameraEntity).virtualCameraEntity = undefined
  camEntity = null
}

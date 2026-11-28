import { Animator, engine, Entity, GltfContainer, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { SceneLayout } from '../config'

const MECH_MODEL = 'assets/models/mech.glb'
const AVATAR_HEIGHT = 1.8
const MECH_HEIGHT = 0.011
const MECH_MIN_Y = -0.890
const MECH_SCALE = (AVATAR_HEIGHT * 1.10) / MECH_HEIGHT

class NpcAlly {
  entity!: Entity
  muzzlePosition!: Vector3

  init(): void {
    this.entity = engine.addEntity()
    GltfContainer.create(this.entity, { src: MECH_MODEL })
    this.muzzlePosition = Vector3.create(SceneLayout.turretPositions[1].x - 8, 2.0, SceneLayout.turretPositions[1].z - 2)
    Transform.create(this.entity, {
      position: Vector3.create(this.muzzlePosition.x, 1.0 - MECH_MIN_Y * MECH_SCALE, this.muzzlePosition.z),
      scale: Vector3.create(MECH_SCALE, MECH_SCALE, MECH_SCALE)
    })

    Animator.create(this.entity, {
      states: [
        { clip: 'Idle', playing: true, loop: true, speed: 1 },
        { clip: 'Running', playing: false, loop: true, speed: 1 }
      ]
    })
  }

  playRunning(): void {
    Animator.playSingleAnimation(this.entity, 'Running')
  }

  playIdle(): void {
    Animator.playSingleAnimation(this.entity, 'Idle')
  }
}

export const npcAlly = new NpcAlly()


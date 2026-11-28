import { Animator, engine, Entity, GltfContainer, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { SceneLayout } from '../config'

const MECH_MODEL = 'assets/models/mech.glb'

class NpcAlly {
  entity!: Entity

  init(): void {
    this.entity = engine.addEntity()
    GltfContainer.create(this.entity, { src: MECH_MODEL })
    Transform.create(this.entity, {
      position: Vector3.create(SceneLayout.turretPositions[0].x - 8, SceneLayout.turretPositions[0].y, SceneLayout.turretPositions[0].z - 2),
      scale: Vector3.create(50, 50, 50)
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

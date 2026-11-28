import { Animator, engine, Entity, GltfContainer, Transform } from '@dcl/sdk/ecs'
import * as utils from '@dcl-sdk/utils'
import { InterpolationType } from '@dcl-sdk/utils'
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
  private currentTurretIndex: number = 0
  private nextMoveAt: number = 0
  private moving: boolean = false

  init(): void {
    this.entity = engine.addEntity()
    GltfContainer.create(this.entity, { src: MECH_MODEL })

    const startTurret = SceneLayout.turretPositions[this.currentTurretIndex]
    this.muzzlePosition = Vector3.create(startTurret.x, 2.0, startTurret.z)
    Transform.create(this.entity, {
      position: this.entityPositionForTurret(startTurret),
      scale: Vector3.create(MECH_SCALE, MECH_SCALE, MECH_SCALE)
    })

    Animator.create(this.entity, {
      states: [
        { clip: 'Idle', playing: true, loop: true, speed: 1 },
        { clip: 'Running', playing: false, loop: true, speed: 1.2 }
      ]
    })

    this.nextMoveAt = Date.now() + 1200
  }

  update(dt: number): void {
    if (this.moving || Date.now() < this.nextMoveAt) return
    this.startMoveToNextTurret()
  }

  getMuzzlePosition(): Vector3 {
    const p = Transform.has(this.entity) ? Transform.get(this.entity).position : this.muzzlePosition
    return Vector3.create(p.x, 2.0, p.z)
  }

  private startMoveToNextTurret(): void {
    this.moving = true
    this.playRunning()

    const from = Transform.get(this.entity).position
    const nextIndex = (this.currentTurretIndex + 1) % SceneLayout.turretPositions.length
    const target = SceneLayout.turretPositions[nextIndex]
    const end = this.entityPositionForTurret(target)
    const peak = Vector3.create((from.x + end.x) / 2, end.y + 4, (from.z + end.z) / 2)

    utils.tweens.startTranslation(this.entity, from, peak, 0.55, InterpolationType.EASEOUTQUAD, () => {
      utils.tweens.startTranslation(this.entity, peak, end, 0.55, InterpolationType.EASEINQUAD, () => {
        this.currentTurretIndex = nextIndex
        this.moving = false
        this.playIdle()
        this.nextMoveAt = Date.now() + 1500
      })
    })
  }

  private entityPositionForTurret(turret: Vector3): Vector3 {
    const entityY = turret.y - MECH_MIN_Y * MECH_SCALE
    return Vector3.create(turret.x, entityY, turret.z)
  }

  playRunning(): void {
    Animator.playSingleAnimation(this.entity, 'Running')
  }

  playIdle(): void {
    Animator.playSingleAnimation(this.entity, 'Idle')
  }
}

export const npcAlly = new NpcAlly()

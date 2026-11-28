import { engine, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { SceneLayout, tuning } from '../config'
import { audio } from '../core/audio'
import { events } from '../core/events'
import { hydra } from '../entities/hydra'
import { periscope } from './periscope'
import { session } from '../state/session'

interface RaycastHit {
  headIndex?: number
  core?: boolean
}

class CombatSystem {
  private nextFireAt: number = 0

  update(dt: number): void {
    if (session.phase !== 'running') return

    if (periscope.firePressed() && Date.now() >= this.nextFireAt) {
      this.nextFireAt = Date.now() + tuning.shotCooldownSeconds * 1000
      this.resolveShot()
    }
  }

  private resolveShot(): void {
    const camera = Transform.has(engine.CameraEntity) ? Transform.get(engine.CameraEntity) : undefined
    const origin = camera ? camera.position : SceneLayout.turretPositions[0]
    const direction = periscope.aimDirection

    events.shotFired.emit({ origin, direction })
    audio.playCue('shot', origin)

    const damage = tuning.baseShotDamage * session.damageScale
    const hit = this.raycastHydra(origin, direction)

    if (!hit) {
      session.recordShot(false, false)
      return
    }

    if (hit.core) {
      session.recordShot(true, false)
      hydra.damageCore(damage)
      return
    }

    if (hit.headIndex !== undefined) {
      session.recordShot(true, true)
      hydra.damageHead(hit.headIndex, damage)
    }
  }

  private raycastHydra(origin: Vector3, direction: Vector3): RaycastHit | null {
    let bestDistance = Infinity
    let bestHit: RaycastHit | null = null

    for (const head of hydra.heads) {
      if (head.down) continue
      const t = this.raySphere(origin, direction, head.position, 2.2)
      if (t !== null && t < bestDistance) {
        bestDistance = t
        bestHit = { headIndex: head.index }
      }
    }

    if (hydra.coreVulnerable) {
      const t = this.raySphere(origin, direction, SceneLayout.corePosition, 2.6)
      if (t !== null && t < bestDistance) {
        bestDistance = t
        bestHit = { core: true }
      }
    }

    return bestHit
  }

  private raySphere(origin: Vector3, direction: Vector3, center: Vector3, radius: number): number | null {
    const oc = Vector3.subtract(origin, center)
    const a = Vector3.dot(direction, direction)
    const b = 2 * Vector3.dot(oc, direction)
    const c = Vector3.dot(oc, oc) - radius * radius
    const discriminant = b * b - 4 * a * c

    if (discriminant < 0) return null

    const t = (-b - Math.sqrt(discriminant)) / (2 * a)
    return t >= 0 ? t : null
  }
}

export const combat = new CombatSystem()




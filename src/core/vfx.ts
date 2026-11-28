import { engine, Entity, ParticleSystem, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'

function burstColor(color: Color4): { r: number; g: number; b: number; a: number } {
  return { r: color.r, g: color.g, b: color.b, a: color.a }
}

export function spawnBurst(position: Vector3, color: Color4, count = 24, radius = 1.2): Entity {
  const entity = engine.addEntity()
  Transform.create(entity, { position })

  const solid = burstColor(color)
  const fade = { ...solid, a: 0 }

  ParticleSystem.create(entity, {
    active: true,
    rate: 0,
    maxParticles: count,
    lifetime: 0.6,
    gravity: -2,
    initialSize: { start: 0.15, end: 0.3 },
    sizeOverTime: { start: 0.3, end: 0 },
    initialColor: { start: solid, end: solid },
    colorOverTime: { start: solid, end: fade },
    initialVelocitySpeed: { start: 2, end: 7 },
    shape: ParticleSystem.Shape.Sphere({ radius }),
    loop: false,
    billboard: true,
    bursts: {
      values: [{ time: 0, count, cycles: 1, interval: 0.01, probability: 1 }]
    }
  })

  return entity
}

export function spawnCoreExplosion(position: Vector3): void {
  spawnBurst(position, Color4.Yellow(), 45, 2.5)
  spawnBurst(Vector3.add(position, Vector3.create(1.5, 0, 0)), Color4.Red(), 35, 1.8)
  spawnBurst(Vector3.add(position, Vector3.create(-1.5, 0, 0)), Color4.Blue(), 35, 1.8)
}

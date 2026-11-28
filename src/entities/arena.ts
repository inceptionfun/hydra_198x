import { engine, Entity, Material, MeshCollider, MeshRenderer, Transform } from '@dcl/sdk/ecs'
import { Color4, Vector3 } from '@dcl/sdk/math'
import { SceneLayout } from '../config'

function createBox(position: Vector3, size: Vector3, color: Color4, collider: boolean = true): Entity {
  const entity = engine.addEntity()
  Transform.create(entity, { position, scale: size })
  MeshRenderer.setBox(entity)
  if (collider) MeshCollider.setBox(entity)
  Material.setPbrMaterial(entity, {
    albedoColor: color,
    metallic: 0.2,
    roughness: 0.8
  })
  return entity
}

function createSphere(position: Vector3, radius: number, color: Color4): Entity {
  const entity = engine.addEntity()
  Transform.create(entity, { position, scale: Vector3.create(radius * 2, radius * 2, radius * 2) })
  MeshRenderer.setSphere(entity)
  MeshCollider.setSphere(entity)
  Material.setPbrMaterial(entity, {
    albedoColor: color,
    metallic: 0.3,
    roughness: 0.6
  })
  return entity
}

class Arena {
  init(): void {
    // Main battlestation deck.
    createBox(SceneLayout.deckPosition, SceneLayout.deckSize, Color4.fromHexString('#263445'))
    // Deck edge stripe facing the boss.
    createBox(
      Vector3.create(SceneLayout.deckPosition.x, SceneLayout.deckPosition.y + 0.1, SceneLayout.deckPosition.z + SceneLayout.deckSize.z / 2 - 0.3),
      Vector3.create(SceneLayout.deckSize.x, 0.15, 0.6),
      Color4.fromHexString('#e8a33d')
    )
    // Boss platform and back wall.
    createBox(SceneLayout.bossPlatformPosition, SceneLayout.bossPlatformSize, Color4.fromHexString('#1d2733'))
    createBox(
      Vector3.create(SceneLayout.bossPlatformPosition.x, 4, SceneLayout.bossPlatformPosition.z + SceneLayout.bossPlatformSize.z / 2),
      Vector3.create(SceneLayout.bossPlatformSize.x, 8, 0.8),
      Color4.fromHexString('#141b24')
    )
    // Penalty / limbo spectator platform.
    createBox(SceneLayout.limboPosition, Vector3.create(6, 1, 6), Color4.fromHexString('#3a1f2b'))
    createSphere(SceneLayout.limboPosition, 0.6, Color4.fromHexString('#ff4f6b'))
  }
}

export const arena = new Arena()

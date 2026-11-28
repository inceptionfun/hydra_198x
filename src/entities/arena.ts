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

function createInvisibleBoxCollider(position: Vector3, size: Vector3): Entity {
  const entity = engine.addEntity()
  Transform.create(entity, { position, scale: size })
  MeshCollider.setBox(entity)
  return entity
}

class Arena {
  init(): void {
    // Ground slab (primitive, replaces grass GLB).
    createBox(Vector3.create(40, -0.25, 40), Vector3.create(80, 0.5, 80), Color4.fromHexString('#1a2a1f'))

    // Main battlestation deck.
    createBox(SceneLayout.deckPosition, SceneLayout.deckSize, Color4.fromHexString('#263445'))
    createBox(
      Vector3.create(SceneLayout.deckPosition.x, SceneLayout.deckPosition.y + 0.1, SceneLayout.deckPosition.z + SceneLayout.deckSize.z / 2 - 0.3),
      Vector3.create(SceneLayout.deckSize.x, 0.15, 0.6),
      Color4.fromHexString('#e8a33d')
    )

    // Boss arena platform (primitive visual + collider).
    createBox(SceneLayout.bossPlatformPosition, SceneLayout.bossPlatformSize, Color4.fromHexString('#1d2733'))
    createInvisibleBoxCollider(
      Vector3.create(SceneLayout.bossPlatformPosition.x, 0.5, SceneLayout.bossPlatformPosition.z),
      SceneLayout.bossPlatformSize
    )

    // Penalty / limbo spectator platform (hidden from the battlestation deck).
    createBox(
      Vector3.create(SceneLayout.limboPosition.x - 4, SceneLayout.limboPosition.y - 1, SceneLayout.limboPosition.z + 2),
      Vector3.create(0.8, 8, 10),
      Color4.create(0.02, 0.02, 0.05, 0.85)
    )
    createBox(SceneLayout.limboPosition, Vector3.create(6, 1, 6), Color4.fromHexString('#3a1f2b'))
    createBox(
      Vector3.create(SceneLayout.limboPosition.x, SceneLayout.limboPosition.y + 0.8, SceneLayout.limboPosition.z),
      Vector3.create(0.8, 0.8, 0.8),
      Color4.fromHexString('#ff4f6b')
    )
  }
}

export const arena = new Arena()

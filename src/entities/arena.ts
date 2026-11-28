import { Billboard, BillboardMode, engine, Entity, GltfContainer, Material, MeshCollider, MeshRenderer, TextShape, Transform } from '@dcl/sdk/ecs'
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

function createGltf(position: Vector3, src: string, scale: Vector3 = Vector3.One()): Entity {
  const entity = engine.addEntity()
  GltfContainer.create(entity, { src })
  Transform.create(entity, { position, scale })
  return entity
}

function createZoneLabel(position: Vector3, text: string, color: Color4): Entity {
  const entity = engine.addEntity()
  Transform.create(entity, { position })
  TextShape.create(entity, { text, fontSize: 4, textColor: color })
  Billboard.create(entity, { billboardMode: BillboardMode.BM_ALL })
  return entity
}

class Arena {
  init(): void {
    // Ground: BMG_ARENA grass patches cover the full 64x32 layout (4x2 grid).
    for (const gx of [8, 24, 40, 56, 72]) {
      for (const gz of [8, 24, 40, 56, 72]) {
        createGltf(Vector3.create(gx, -0.03, gz), 'assets/models/baseGrass.glb')
      }
    }

    // Main battlestation deck (walkable). Visual stays primitive for now.
    createBox(SceneLayout.deckPosition, SceneLayout.deckSize, Color4.fromHexString('#263445'))
    // Deck edge stripe facing the boss.
    createBox(
      Vector3.create(SceneLayout.deckPosition.x, SceneLayout.deckPosition.y + 0.1, SceneLayout.deckPosition.z + SceneLayout.deckSize.z / 2 - 0.3),
      Vector3.create(SceneLayout.deckSize.x, 0.15, 0.6),
      Color4.fromHexString('#e8a33d')
    )

    // Threat cue: a red warning laser rakes the left edge of the platform.
    createBox(
      Vector3.create(12, 1.6, 36),
      Vector3.create(0.15, 0.15, 20),
      Color4.create(1, 0, 0, 0.9)
    )

    // Boss arena platform: BMG_ARENA Area3 visual on top of a walkable collider slab.
    createGltf(SceneLayout.bossPlatformPosition, 'assets/models/Area3.glb')
    createInvisibleBoxCollider(
      Vector3.create(SceneLayout.bossPlatformPosition.x, 0.5, SceneLayout.bossPlatformPosition.z),
      SceneLayout.bossPlatformSize
    )

    // Side battlestation structures: BMG_ARENA gamedev5 booths as set dressing.
    createGltf(Vector3.create(16, 0, 40), 'assets/models/gamedev5.glb', Vector3.create(0.9, 0.9, 0.9))
    createGltf(Vector3.create(64, 0, 40), 'assets/models/gamedev5.glb', Vector3.create(0.9, 0.9, 0.9))

    // Low-poly zone pylons flanking the neutral zone.
    createGltf(Vector3.create(16, 0, 38), 'assets/models/zone_pylon.glb')
    createGltf(Vector3.create(64, 0, 38), 'assets/models/zone_pylon.glb')

    // Zone labels (billboarded).
    createZoneLabel(Vector3.create(40, 13, 48), 'ZONE A // HYDRA ARENA', Color4.fromHexString('#ff4f6b'))
    createZoneLabel(Vector3.create(40, 6, 32), 'NEUTRAL ZONE // FIRING PLATFORM', Color4.fromHexString('#ffd34d'))
    createZoneLabel(Vector3.create(68, 10, 28), 'ZONE B // PENALTY LIMBO', Color4.fromHexString('#6a4c93'))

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








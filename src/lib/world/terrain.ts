import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { TERRAIN_HEIGHT } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";

export default class Terrain extends ISystem {
  private _terrain!: THREE.Mesh;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  async Load(): Promise<void> {
    const heightMap = await new THREE.TextureLoader().loadAsync(
      "/textures/height-map-test.png",
    );

    heightMap.wrapS = THREE.RepeatWrapping;
    heightMap.wrapT = THREE.RepeatWrapping;

    const geometry = new THREE.PlaneGeometry(10000, 10000, 256, 256);

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      displacementMap: heightMap,
      displacementScale: 250,
    });

    this._terrain = new THREE.Mesh(geometry, material);
    this._terrain.rotation.x = -Math.PI / 2;
    this._terrain.position.y = TERRAIN_HEIGHT - 200;

    this._terrain.receiveShadow = true;
    this._terrain.castShadow = true;
  }

  AddToScene(scene: Scene): void {
    scene.add(this._terrain);
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}

  GetTerrainMesh(): THREE.Mesh {
    return this._terrain;
  }
}

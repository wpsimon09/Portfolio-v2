import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { TERRAIN_HEIGHT } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";
import { degToRad } from "three/src/math/MathUtils.js";
import { roughness } from "three/tsl";

export default class Terrain extends ISystem {
  private _terrain!: THREE.Mesh;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  async Load(): Promise<void> {
    const heightMap = await new THREE.TextureLoader().loadAsync(
      "/textures/height-map-test-2.jpg",
    );

    const ao = await new THREE.TextureLoader().loadAsync(
      "/textures/terrain-texture/ao.png",
    );
    const diff = await new THREE.TextureLoader().loadAsync(
      "/textures/terrain-texture/diff.png",
    );
    const rough = await new THREE.TextureLoader().loadAsync(
      "/textures/terrain-texture/rough.png",
    );
    const disp = await new THREE.TextureLoader().loadAsync(
      "/textures/terrain-texture/disp.png",
    );
    const normal = await new THREE.TextureLoader().loadAsync(
      "/textures/terrain-texture/nor.png",
    );

    heightMap.wrapS = THREE.RepeatWrapping;
    heightMap.wrapT = THREE.RepeatWrapping;

    const geometry = new THREE.PlaneGeometry(16000, 16000, 256, 256);

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      displacementMap: heightMap,
      bumpMap: disp,
      normalMap: normal,
      bumpScale: 2.0,
      map: diff,
      aoMap: ao,
      roughnessMap: rough,
      displacementScale: 820,
      side: THREE.DoubleSide,
    });

    this._terrain = new THREE.Mesh(geometry, material);

    this._terrain.rotation.x = -Math.PI / 2;

    this._terrain.position.z = -15300;
    this._terrain.position.y = -240;
    this._terrain.position.x = -3300;

    this._terrain.receiveShadow = true;
    this._terrain.castShadow = true;
  }

  AddToScene(scene: Scene): void {
    //scene.add(this._terrain);
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}

  GetTerrainMesh(): THREE.Mesh {
    return this._terrain;
  }
}

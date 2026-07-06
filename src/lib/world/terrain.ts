import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";
export default class Terrain extends ISystem {
  private _terrain!: THREE.Mesh;
  constructor(eventBus: EventBus) {
    super(eventBus);
  }
  AddToScene(scene: Scene): void {
    const geometry = new THREE.PlaneGeometry(1000, 1000, 256, 256);

    const heightMap = new THREE.TextureLoader().load(
      "textures/height-map-test.png",
      function (texture) {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      },
    );

    const groundMaterial = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      displacementMap: heightMap,
    });

    this._terrain = new THREE.Mesh(geometry, groundMaterial);
    this._terrain.rotation.x = -Math.PI / 2;
    this._terrain.position.y = -100;

    GetWorldGroup(scene).add(this._terrain);
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

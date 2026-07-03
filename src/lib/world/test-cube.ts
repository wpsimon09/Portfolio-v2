import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup } from "$lib/utils";
import * as THREE from "three";

export default class TestCube extends ISystem {
  public constructor(eventBus: EventBus) {
    super(eventBus);

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    this._cube = new THREE.Mesh(geometry, material);
    this._cube.position.y = -10;
  }

  AddToScene(scene: THREE.Scene): void {
    GetWorldGroup(scene).add(this._cube);
  }

  Update(dt: DOMHighResTimeStamp): void {
    console.log("update");
    //this._cube.rotation.x = dt / 2000;
    //this._cube.rotation.y = dt / 1000;
  }

  Render(): void {}

  private _cube: THREE.Mesh;
}

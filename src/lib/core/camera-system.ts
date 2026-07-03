import * as THREE from "three";
import ISystem from "./system";
import type EventBus from "./events-bus";
import { cameraFar, cameraPosition } from "three/tsl";

export default class CameraSystem extends ISystem {
  private _camera: THREE.PerspectiveCamera;
  private _targetY: number;

  public constructor(camera: THREE.PerspectiveCamera, eventBus: EventBus) {
    super(eventBus);

    this._camera = camera;
    this._targetY = camera.position.y;

    eventBus.on("depthChanged", ({ depth }) => {
      this._targetY = -depth;
      console.log(camera.position);
    });
  }

  AddToScene(scene: THREE.Scene): void {}
  Update(dt: DOMHighResTimeStamp): void {
    const up = this._camera.up.clone().normalize();

    if (this._camera.position.y > 0) {
      this._camera.position.y = 0;
    }

    const delta = this._targetY - this._camera.position.y;

    if (Math.abs(delta) > 0.01) {
      this._camera.position.y += up.y * delta * 0.08;
    } else {
      this._camera.position.y = this._targetY;
    }
  }
  Render(): void {}
}

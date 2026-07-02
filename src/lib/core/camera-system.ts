import * as THREE from "three";
import ISystem from "./system";
import type EventBus from "./events-bus";
import { cameraFar } from "three/tsl";

export default class CameraSystem extends ISystem {
  private _camera: THREE.PerspectiveCamera;
  private _targetY: number;

  public constructor(camera: THREE.PerspectiveCamera, eventBus: EventBus) {
    super(eventBus);

    this._camera = camera;
    this._targetY = camera.position.y;

    eventBus.on("depthChanged", ({ depth }) => {
      this._targetY = -depth;
    });
  }

  AddToScene(scene: THREE.Scene): void {}
  Update(dt: DOMHighResTimeStamp): void {
    this._camera.position.y += (this._targetY - this._camera.position.y) * 0.08;
    if (this._camera.position.y > -12) {
      this._camera.position.y = -12;
    }
  }
  Render(): void {}
}

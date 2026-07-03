import * as THREE from "three";
import ISystem from "./system";
import type EventBus from "./events-bus";
import { cameraFar, cameraPosition } from "three/tsl";

export default class CameraSystem extends ISystem {
  private _camera: THREE.PerspectiveCamera;
  private _targetOffset: number;
  private _currentOffset: number;

  public constructor(camera: THREE.PerspectiveCamera, eventBus: EventBus) {
    super(eventBus);

    this._camera = camera;
    this._targetOffset = 0;
    this._currentOffset = 0;

    eventBus.on("depthChanged", ({ depth }) => {
      this._targetOffset = -depth;
      console.log(camera.position);
    });
  }

  AddToScene(scene: THREE.Scene): void {}
  Update(dt: DOMHighResTimeStamp): void {
    const delta = this._targetOffset - this._currentOffset;

    if (Math.abs(delta) < 0.01) {
      this._currentOffset = this._targetOffset;
      return;
    }

    const step = delta * 0.08;

    this._camera.position.addScaledVector(this._camera.up, step);

    this._currentOffset += step;
  }
  Render(): void {}
}

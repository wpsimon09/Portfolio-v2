import ISystem from "./system";
import * as THREE from "three";

export default class CameraSystem extends ISystem {
  private _camera: THREE.PerspectiveCamera;

  private _targetOffset = 0;
  private _currentOffset = 0;

  private readonly _submergeDistance = 50;
  private readonly _basePosition: THREE.Vector3;

  public constructor(camera: THREE.PerspectiveCamera, eventBus: EventBus) {
    super(eventBus);

    this._camera = camera;
    this._basePosition = camera.position.clone();

    eventBus.on("depthChanged", ({ depth }) => {
      const threshold = 20;
      this._targetOffset = Math.max(0, depth - threshold);
    });
  }

  AddToScene(scene: THREE.Scene): void {}

  Update(dt: DOMHighResTimeStamp): void {
    const delta = this._targetOffset - this._currentOffset;

    if (Math.abs(delta) < 0.01) {
      this._currentOffset = this._targetOffset;
    } else {
      this._currentOffset += delta * 0.08;
    }

    const up = this._camera.up.clone().normalize();

    const forward = new THREE.Vector3();
    this._camera.getWorldDirection(forward);

    const downOffset = Math.min(this._currentOffset, this._submergeDistance);
    const forwardOffset = Math.max(
      0,
      this._currentOffset - this._submergeDistance,
    );

    this._camera.position.copy(this._basePosition);
    this._camera.position.addScaledVector(up, -downOffset);
    this._camera.position.addScaledVector(forward, forwardOffset);
  }

  Render(): void {}
}

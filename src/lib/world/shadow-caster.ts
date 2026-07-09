import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import type { EventDispatcher, Scene } from "three";
import * as THREE from "three";

export default class ShadowCaster extends ISystem {
  private _sunDirection: THREE.Vector3;
  private _sun: THREE.DirectionalLight;
  private _distance = 200;
  constructor(eventBus: EventBus, sunDirection: THREE.Vector3) {
    super(eventBus);

    this._sunDirection = sunDirection.clone().normalize();

    this._sun = new THREE.DirectionalLight(0xffffff, 1);

    // Place the light in the direction it shines from
    this._sun.position.copy(
      this._sunDirection.clone().multiplyScalar(this._distance),
    );

    // Point it toward the scene center
    this._sun.target.position.set(0, 0, 0);

    this._sun.castShadow = true;

    // Shadow setup...
    this._sun.shadow.mapSize.set(2048, 2048);
    this._sun.shadow.camera.left = -100;
    this._sun.shadow.camera.right = 100;
    this._sun.shadow.camera.top = 100;
    this._sun.shadow.camera.bottom = -100;
    this._sun.shadow.camera.near = 0.5;
    this._sun.shadow.camera.far = 10000;

    this._eventBus.on(
      "sun_changed",
      ({ newDirection }: { newDirection: THREE.Vector3 }) => {
        this.UpdateSunDirection(newDirection);
      },
    );
  }

  AddToScene(scene: Scene): void {
    const helper = new THREE.CameraHelper(this._sun.shadow.camera);
    scene.add(helper);
    scene.add(this._sun);
    scene.add(this._sun.target);
  }
  Update(dt: DOMHighResTimeStamp): void {
    console.log(this._sunDirection);
  }
  Render(): void {}

  UpdateSunDirection(newDirection: THREE.Vector3) {
    console.log(newDirection);
    this._sunDirection.copy(newDirection).normalize();

    this._sun.position.copy(
      this._sunDirection.clone().multiplyScalar(-this._distance),
    );

    this._sun.target.position.set(0, 0, 0);
    this._sun.target.updateMatrixWorld();
  }
}

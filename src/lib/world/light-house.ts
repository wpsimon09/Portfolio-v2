import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { LoadModel } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";
import { degToRad } from "three/src/math/MathUtils.js";
import { asset } from "$app/paths";

export default class LightHouse extends ISystem {
  private _mixer!: THREE.AnimationMixer;
  private _model!: THREE.Group;

  private _startPos = new THREE.Vector3(30, -4, -40);

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  async Load(): Promise<void> {
    const model = await LoadModel("models/lighthouse.glb");

    this._model = model.scene;

    this._model.position.copy(this._startPos);
    this._model.scale.set(0.5, 0.5, 0.5);
    if (model.animations.length > 0) {
      this._mixer.clipAction(model.animations[0]).play();
    }

    this._model.traverse((child) => {
      if ("castShadow" in child) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  AddToScene(scene: Scene): void {
    scene.add(this._model);
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

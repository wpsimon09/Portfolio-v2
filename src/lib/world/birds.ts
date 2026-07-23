import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { LoadModel } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";
import { degToRad } from "three/src/math/MathUtils.js";
import { asset } from "$app/paths";

export default class Birds extends ISystem {
  private _mixer!: THREE.AnimationMixer;
  private _model!: THREE.Group;

  private _startPos = new THREE.Vector3(-2, 17, -40);
  private _endPos = new THREE.Vector3(20, 17, -40);
  private _birdSpeed = 0.7;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  async Load(): Promise<void> {
    const model = await LoadModel("models/birds.glb");

    this._model = model.scene;

    this._model.position.copy(this._startPos);
    this._model.rotation.y = degToRad(90);

    this._model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this._mixer = new THREE.AnimationMixer(this._model);

    if (model.animations.length > 0) {
      this._mixer.clipAction(model.animations[0]).play();
    }
  }

  AddToScene(scene: Scene): void {
    scene.add(this._model);
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._mixer || !this._model) return;

    this._mixer.update(dt);

    const direction = Math.sign(this._endPos.x - this._startPos.x);
    this._model.position.x += direction * this._birdSpeed * dt;

    const reachedEnd =
      direction > 0
        ? this._model.position.x >= this._endPos.x
        : this._model.position.x <= this._endPos.x;

    if (reachedEnd) {
      this._model.position.copy(this._endPos);

      const temp = this._startPos;
      this._startPos = this._endPos;
      this._endPos = temp;

      this._model.rotation.y += degToRad(180);
    }
  }

  Render(): void {}
}

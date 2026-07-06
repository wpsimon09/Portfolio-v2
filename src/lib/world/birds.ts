import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup, LoadModel } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";
import { degToRad } from "three/src/math/MathUtils.js";

export default class Birds extends ISystem {
  private _mixer!: THREE.AnimationMixer;
  private _model!: THREE.Group<THREE.Object3DEventMap>;

  private _startPos = new THREE.Vector3(-2, 17, -40);
  private _endPos = new THREE.Vector3(20, 17, -40);
  private _birdSpeed = 0.7;
  constructor(eventBus: EventBus) {
    super(eventBus);
  }
  AddToScene(scene: Scene): void {
    LoadModel("models/birds.glb")
      .then((model) => {
        this._model = model.scene;
        this._model.position.set(
          this._startPos.x,
          this._startPos.y,
          this._startPos.z,
        );
        this._model.rotation.y = degToRad(90);
        this._model.castShadow = true;
        this._model.receiveShadow = true;
        GetWorldGroup(scene).add(model.scene);

        this._mixer = new THREE.AnimationMixer(this._model);
        this._mixer.clipAction(model.animations[0]).play();
      })
      .catch((err) => {
        console.log(err);
      });
  }
  Update(dt: DOMHighResTimeStamp): void {
    if (!this._mixer || !this._model) return;
    this._mixer.update(dt);

    if (this._model.position.distanceTo(this._endPos) > 0) {
      this._model.position.x -= this._birdSpeed * dt;
    } else {
      const temp = this._startPos;
      this._startPos = this._endPos;
      this._endPos = temp;
      this._model.rotateY(-90);
    }
  }
  Render(): void {}
}

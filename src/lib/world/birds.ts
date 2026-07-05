import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup, LoadModel } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";

export default class Birds extends ISystem {
  private _mixer!: THREE.AnimationMixer;
  private _model!: THREE.Group<THREE.Object3DEventMap>;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }
  AddToScene(scene: Scene): void {
    LoadModel("models/birds.glb")
      .then((model) => {
        this._model = model;
        this._model.position.y = 2;
        this._model.position.z = -4;
        this._model.position.x = 5;
        this._model.castShadow = true;
        this._model.receiveShadow = true;
        GetWorldGroup(scene).add(model);

        this._mixer = new THREE.AnimationMixer(model);
        this._mixer.clipAction(this._model.animations[0]).play();
        console.log(this._model.animations);
      })
      .catch((err) => {
        console.log(err);
      });
  }
  Update(dt: DOMHighResTimeStamp): void {
    //this._mixer.update(dt);
  }
  Render(): void {}
}

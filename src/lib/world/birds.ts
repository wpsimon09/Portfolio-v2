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
        this._model = model.scene;
        this._model.position.y = 2;
        this._model.position.z = -4;
        this._model.position.x = 0;
        this._model.castShadow = true;
        this._model.receiveShadow = true;
        GetWorldGroup(scene).add(model.scene);

        console.log(model.animations);
        this._mixer = new THREE.AnimationMixer(this._model);
        this._mixer.clipAction(model.animations[0]).play();

        console.log(this._model.getWorldPosition(new THREE.Vector3()));
        console.log(this._model.getWorldScale(new THREE.Vector3()));
      })
      .catch((err) => {
        console.log(err);
      });
  }
  Update(dt: DOMHighResTimeStamp): void {
    if (!this._mixer) return;
    this._mixer.update(dt);
  }
  Render(): void {}
}

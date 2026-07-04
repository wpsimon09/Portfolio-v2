import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup, LoadModel } from "$lib/utils";
import {
  MathUtils,
  type Group,
  type Object3DEventMap,
  type Scene,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export default class Island extends ISystem {
  private _model!: Group<Object3DEventMap>;

  constructor(eventBus: EventBus) {
    super(eventBus);

    // Optional: Provide a DRACOLoader instance to decode compressed mesh data
  }

  AddToScene(scene: Scene): void {
    LoadModel("models/island.glb")
      .then((model) => {
        this._model = model;
        this._model.position.z = -100;
        this._model.position.x = 50;
        this._model.rotation.y = MathUtils.degToRad(-40);
        this._model.castShadow = true;
        this._model.receiveShadow = true;
        GetWorldGroup(scene).add(model);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup, LoadModel } from "$lib/utils";
import {
  AnimationMixer,
  MathUtils,
  type Group,
  type Object3DEventMap,
  type Scene,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export default class Island extends ISystem {
  private _model!: Group<Object3DEventMap>;
  private _seaGull!: Group<Object3DEventMap>;
  private _mixer!: AnimationMixer;

  constructor(eventBus: EventBus) {
    super(eventBus);

    // Optional: Provide a DRACOLoader instance to decode compressed mesh data
  }

  AddToScene(scene: Scene): void {
    LoadModel("models/island.glb")
      .then((model) => {
        this._model = model.scene;
        this._model.position.z = -100;
        this._model.position.x = 50;
        this._model.rotation.y = MathUtils.degToRad(-40);
        this._model.castShadow = true;
        this._model.receiveShadow = true;
        GetWorldGroup(scene).add(this._model);
      })
      .catch((err) => {
        console.log(err);
      });

    LoadModel("models/seagull.glb")
      .then((model) => {
        this._seaGull = model.scene;
        this._seaGull.scale.set(1, 1, 1);
        this._seaGull.castShadow = true;
        this._seaGull.receiveShadow = true;

        GetWorldGroup(scene).attach(this._seaGull);

        //this._mixer = new AnimationMixer(this._seaGull);
        //this._mixer.clipAction(model.animations[0]).play();
      })
      .catch((err) => {
        console.log(err);
      });
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._mixer) return;
    //this._mixer.update(dt);
  }

  Render(): void {}
}

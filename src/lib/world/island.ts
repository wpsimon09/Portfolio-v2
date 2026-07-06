import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup, LoadModel } from "$lib/utils";
import {
  AnimationMixer,
  MathUtils,
  Vector3,
  type Group,
  type Object3DEventMap,
  type Scene,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { degToRad, radToDeg } from "three/src/math/MathUtils.js";

export default class Island extends ISystem {
  private _model!: Group<Object3DEventMap>;
  private _seaGull!: Group<Object3DEventMap>;
  private _mixer!: AnimationMixer;

  private _seagullAzimuth = 0;
  private _radius = 50.0;
  private _rotationOrigin!: Vector3;
  private _seagullSpeed = 40.8;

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

        this._rotationOrigin = new Vector3(
          this._model.position.x,
          this._model.position.y + 30,
          this._model.position.z,
        );

        GetWorldGroup(scene).add(this._model);
      })
      .catch((err) => {
        console.log(err);
      });

    LoadModel("models/seagull.glb")
      .then((model) => {
        this._seaGull = model.scene;
        this._seaGull.castShadow = true;
        this._seaGull.receiveShadow = true;
        this._seaGull.scale.set(7, 7, 7);
        GetWorldGroup(scene).attach(this._seaGull);

        this._mixer = new AnimationMixer(this._seaGull);
        this._mixer.clipAction(model.animations[0]).play();
      })
      .catch((err) => {
        console.log(err);
      });

    this._rotationOrigin = new Vector3(0.0, 2.0, -10.0);
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._mixer && !this._seaGull) return;
    this._mixer.update(dt);

    this._seagullAzimuth -= this._seagullSpeed * dt;
    const azimuthRad = degToRad(this._seagullAzimuth);

    const seagullpos = new Vector3(
      this._rotationOrigin.x + this._radius * Math.sin(azimuthRad),
      this._rotationOrigin.y,
      this._rotationOrigin.z + this._radius * Math.cos(azimuthRad),
    );

    const forward = new Vector3(
      Math.sin(azimuthRad),
      0,
      Math.cos(azimuthRad),
    ).normalize();

    this._seaGull.position.set(seagullpos.x, seagullpos.y, seagullpos.z);

    const target = this._seaGull.position.clone().add(forward);
    this._seaGull.lookAt(target);
  }

  Render(): void {}
}

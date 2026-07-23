import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { LoadModel } from "$lib/utils";
import {
  AnimationMixer,
  MathUtils,
  Vector3,
  type Group,
  type Object3DEventMap,
  type Scene,
} from "three";
import { degToRad } from "three/src/math/MathUtils.js";
import { asset } from "$app/paths";

export default class Island extends ISystem {
  private _model!: Group<Object3DEventMap>;
  private _seaGull!: Group<Object3DEventMap>;
  private _mixer!: AnimationMixer;

  private _seagullAzimuth = 0;
  private _radius = 50.0;
  private _rotationOrigin = new Vector3();
  private _seagullSpeed = 40.8;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  async Load(): Promise<void> {
    const [islandModel, seagullModel] = await Promise.all([
      LoadModel("models/island.glb"),
      LoadModel("models/seagull.glb"),
    ]);

    this._model = islandModel.scene;
    this._model.position.set(50, 0, -100);
    this._model.rotation.y = MathUtils.degToRad(-40);

    this._model.traverse((child) => {
      if ("castShadow" in child) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this._rotationOrigin.set(
      this._model.position.x,
      this._model.position.y + 30,
      this._model.position.z,
    );

    this._seaGull = seagullModel.scene;
    this._seaGull.scale.set(7, 7, 7);

    this._seaGull.traverse((child) => {
      if ("castShadow" in child) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this._mixer = new AnimationMixer(this._seaGull);

    if (seagullModel.animations.length > 0) {
      this._mixer.clipAction(seagullModel.animations[0]).play();
    }
  }

  AddToScene(scene: Scene): void {
    //scene.add(this._model);
    scene.add(this._seaGull);
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._mixer || !this._seaGull) return;

    this._mixer.update(dt);

    this._seagullAzimuth -= this._seagullSpeed * dt;
    const azimuthRad = degToRad(this._seagullAzimuth);

    const seagullPos = new Vector3(
      this._rotationOrigin.x + this._radius * Math.sin(azimuthRad),
      this._rotationOrigin.y,
      this._rotationOrigin.z + this._radius * Math.cos(azimuthRad),
    );

    const forward = new Vector3(
      Math.sin(azimuthRad),
      0,
      Math.cos(azimuthRad),
    ).normalize();

    this._seaGull.position.copy(seagullPos);

    const target = this._seaGull.position.clone().add(forward);
    this._seaGull.lookAt(target);
  }

  Render(): void {}
}

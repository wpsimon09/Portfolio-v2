import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import type { Scene } from "three";
import * as THREE from "three";

export default class Birds extends ISystem {
  private _mixer: THREE.AnimationMixer;
  private _model: THREE.Group<THREE.Object3DEventMap>;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }
  AddToScene(scene: Scene): void {}
  Update(dt: DOMHighResTimeStamp): void {}
  Render(): void {}
}

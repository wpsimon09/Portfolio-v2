import * as THREE from "three";
import type EventBus from "./events-bus";

export default abstract class ISystem {
  public constructor(eventBus: EventBus) {
    this._eventBus = eventBus;
  }
  abstract AddToScene(scene: THREE.Scene): void;
  abstract Update(dt: DOMHighResTimeStamp): void;
  abstract Render(): void;
  async Load(): Promise<void> {}

  protected _eventBus: EventBus;
}

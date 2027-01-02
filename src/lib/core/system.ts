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
  // Release anything the system owns outside the scene graph
  // (window listeners, textures not attached to the scene, ...).
  Dispose(): void {}

  protected _eventBus: EventBus;
}

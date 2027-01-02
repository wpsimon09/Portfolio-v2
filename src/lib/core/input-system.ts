import type { Scene } from "three";
import ISystem from "./system";
import type EventBus from "./events-bus";

export default class InputSystem extends ISystem {
  private _canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, eventBus: EventBus) {
    super(eventBus);
    this._canvas = canvas;

    window.addEventListener("keydown", this.OnKeyDown);
  }
  AddToScene(scene: Scene): void {}

  Dispose(): void {
    window.removeEventListener("keydown", this.OnKeyDown);
  }

  private OnKeyDown = (ev: KeyboardEvent): void => {
    this.HandleKeyDown(ev);
  };

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}

  private HandleKeyDown(keyEvent: KeyboardEvent) {
    switch (keyEvent.key) {
      case "w":
        this._eventBus.emit("w_pressed", {});
        break;

      case "a":
        this._eventBus.emit("a_pressed", {});
        break;

      case "s":
        this._eventBus.emit("s_pressed", {});
        break;

      case "d":
        this._eventBus.emit("d_pressed", {});
        break;

      default:
        break;
    }
  }
}

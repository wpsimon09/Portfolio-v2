import type { Scene } from "three";
import ISystem from "./system";
import type EventBus from "./events-bus";

export default class Scroll extends ISystem {
  private _progress = 0;
  private _depth = 0;
  private _maxDepth;

  public constructor(maxDepth: number, eventBus: EventBus) {
    super(eventBus);
    this._maxDepth = maxDepth;
    window.addEventListener("scroll", this.OnScroll);
  }
  AddToScene(scene: Scene): void {
    // this is purely behavioral class
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Dispose(): void {
    window.removeEventListener("scroll", this.OnScroll);
  }
  Render(): void {
    //
  }

  private OnScroll = (): void => {
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;

    this._progress = Math.min(Math.max(progress, 0), 1);
    this._depth = this._progress * this._maxDepth;

    this._eventBus.emit("depthChanged", {
      progress: this._progress,
      depth: this._depth,
    });
  };
}

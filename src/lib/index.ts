import Engine from "./core/engine";

// place files you want to import through the `$lib` alias in this folder.
export default class Portfolio {
  public constructor() {
    this._canvas = document.getElementById("three-canvas") as HTMLCanvasElement;
    this._engine = new Engine(this._canvas);
  }

  public async Run(): Promise<void> {
    await this._engine.Start();
  }

  private _engine: Engine;
  private _canvas: HTMLCanvasElement;
}

import AboutMeEngine from "./core/about-me-engine";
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

  public Stop() {
    this._engine.Stop();
  }

  public Continue() {
    this._engine.Continue();
  }

  public Destroy() {
    this._engine.Destroy();
  }

  private _engine: Engine;
  private _canvas: HTMLCanvasElement;
}

export class AboutMe {
  public constructor() {
    this._canvas = document.getElementById(
      "about-me-canvas",
    ) as HTMLCanvasElement;
    this._aboutMeEngine = new AboutMeEngine(this._canvas);
  }

  public async Run(): Promise<void> {
    await this._aboutMeEngine.Start();
  }

  public Stop() {
    this._aboutMeEngine.Stop();
  }

  public Destroy() {
    this._aboutMeEngine.Destroy();
  }

  private _aboutMeEngine: AboutMeEngine;
  private _canvas: HTMLCanvasElement;
}

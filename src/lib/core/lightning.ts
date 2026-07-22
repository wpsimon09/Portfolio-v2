import { PMREMGenerator, type Scene } from "three";
import ISystem from "./system";
import type EventBus from "./events-bus";
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

export default class Lightning extends ISystem {
  private _renderer: THREE.WebGLRenderer;
  private _envMap!: THREE.Texture<unknown, THREE.TextureEventMap>;

  constructor(renderer: THREE.WebGLRenderer, eventBus: EventBus) {
    super(eventBus);
    this._renderer = renderer;
  }

  AddToScene(scene: Scene): void {
    // scene.environment = this._envMap;
  }
  Update(dt: DOMHighResTimeStamp): void {}
  Render(): void {}

  async Load(): Promise<void> {
    const pmremGenerator = new PMREMGenerator(this._renderer);
    pmremGenerator.compileEquirectangularShader();

    const texture = await new HDRLoader().loadAsync("/textures/background.hdr");

    this._envMap = pmremGenerator.fromEquirectangular(texture).texture;
  }
}

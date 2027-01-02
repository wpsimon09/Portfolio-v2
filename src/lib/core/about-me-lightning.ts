import {
  DirectionalLight,
  PMREMGenerator,
  Texture,
  type Scene,
  type TextureEventMap,
  type WebGLRenderer,
} from "three";

import ISystem from "./system";
import type EventBus from "./events-bus";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { asset } from "$app/paths";
export default class AboutMeLighting extends ISystem {
  private renderer: WebGLRenderer;
  private envMap!: Texture<unknown, TextureEventMap>;

  constructor(renderer: WebGLRenderer, eventBus: EventBus) {
    super(eventBus);
    this.renderer = renderer;
  }

  AddToScene(scene: Scene): void {
    const sun = new DirectionalLight(0xffffff, 28.0);
    sun.position.set(0, 10, 10);
    //scene.add(sun);
    scene.environment = this.envMap;
    scene.environmentIntensity = 10;
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}

  async Load(): Promise<void> {
    const pmremGenerator = new PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();

    const texture = await new HDRLoader().loadAsync("textures/background.hdr");

    this.envMap = pmremGenerator.fromEquirectangular(texture).texture;

    texture.dispose();
    pmremGenerator.dispose();
  }
}

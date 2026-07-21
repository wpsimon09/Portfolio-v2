import { DirectionalLight, type Scene } from "three";
import ISystem from "./system";
import { degToRad } from "three/src/math/MathUtils.js";

export default class AboutMeLighting extends ISystem {
  AddToScene(scene: Scene): void {
    let sun = new DirectionalLight(0xffffff, 1.0);
    sun.position.z = 20;
    sun.position.y = 10;
    scene.add(sun);
  }
  Update(dt: DOMHighResTimeStamp): void {}
  Render(): void {}
}

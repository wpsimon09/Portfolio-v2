import ISystem from "$lib/core/system";
import { CreateTextMesh } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";

export default class AboutMePage extends ISystem {
  private _aboutMe!: THREE.Mesh;
  private _mePicture!: THREE.Texture;

  AddToScene(scene: Scene): void {
    scene.add(this._aboutMe);
  }
  Update(dt: DOMHighResTimeStamp): void {}
  Render(): void {}

  async Load(): Promise<void> {
    const [titleText] = await Promise.all([CreateTextMesh("About Me", 18)]);
    this._aboutMe = titleText;
  }
}

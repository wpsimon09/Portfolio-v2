import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { CreateTextMesh, GetWorldXAtScreenLeft } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";

export default class AboutMePage extends ISystem {
  private _aboutMe!: THREE.Mesh;
  private _mePicture!: THREE.Texture;
  private _camera: THREE.PerspectiveCamera;
  private _meCart!: THREE.Mesh;

  constructor(camera: THREE.PerspectiveCamera, eventBus: EventBus) {
    super(eventBus);

    this._camera = camera;
  }

  AddToScene(scene: Scene): void {
    scene.add(this._meCart);
    //  scene.add(this._aboutMe);
  }
  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}

  async Load(): Promise<void> {
    let geom = new THREE.BoxGeometry(1.5, 2, 0.04);
    let mat = new THREE.MeshPhysicalMaterial({
      roughness: 0.6,
      metalness: 0.0,

      clearcoat: 1.0,
      clearcoatRoughness: 0.3,

      ior: 1.9,
    });
    mat.map = await new THREE.TextureLoader().loadAsync("textures/me.png");

    this._meCart = new THREE.Mesh(geom, mat);
    this._meCart.position.y = -0.2;
    this._aboutMe = await CreateTextMesh("About ", 0.3, 0.01);

    this._aboutMe.position.y = 2 / 2;
    this._aboutMe.position.x = -1.5 / 2;
  }
}

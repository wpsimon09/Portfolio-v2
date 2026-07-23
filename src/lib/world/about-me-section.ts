import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { CreateTextMesh, GetWorldXAtScreenLeft, LoadModel } from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";
import { asset } from "$app/paths";

export default class AboutMePage extends ISystem {
  private _aboutMe!: THREE.Mesh;
  private _mePicture!: THREE.Texture;
  private _camera: THREE.PerspectiveCamera;
  private _meCart!: THREE.Mesh;
  private _frame!: THREE.Group;

  constructor(camera: THREE.PerspectiveCamera, eventBus: EventBus) {
    super(eventBus);

    this._camera = camera;
  }

  AddToScene(scene: Scene): void {
    scene.add(this._meCart);
    scene.add(this._frame);
  }
  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}

  async Load(): Promise<void> {
    let geom = new THREE.BoxGeometry(2.5, 3.4, 0.04);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,

      metalness: 1.0,
      roughness: 0.85,

      clearcoat: 0.8,
      clearcoatRoughness: 0.3,

      ior: 1.5,

      reflectivity: 0.4,

      side: THREE.DoubleSide,
    });
    mat.map = await new THREE.TextureLoader().loadAsync("textures/me-2.JPEG");
    mat.normalMap = await new THREE.TextureLoader().loadAsync(
      "textures/me-normal-map.png",
    );

    mat.map.colorSpace = THREE.SRGBColorSpace;
    this._meCart = new THREE.Mesh(geom, mat);
    this._meCart.position.z = 0.01;
    this._aboutMe = await CreateTextMesh("About ", 0.3, 0.01);

    this._aboutMe.position.y = 2 / 2;
    this._aboutMe.position.x = -1.5 / 2;

    this._frame = (await LoadModel("models/frame.glb")).scene;
    this._frame.scale.x = 15;
    this._frame.scale.y = 15;
  }
}

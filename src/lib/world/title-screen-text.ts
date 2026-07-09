import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { CreateTextMesh, GetWorldXAtScreenLeft } from "$lib/utils";
import { MathUtils, Mesh, PerspectiveCamera, type Scene } from "three";

export default class TitleScreenText extends ISystem {
  private _titleText!: Mesh;
  private _name!: Mesh;
  private _camera: PerspectiveCamera;

  private _textPositionZ = -100;

  constructor(eventBus: EventBus, camera: PerspectiveCamera) {
    super(eventBus);
    this._camera = camera;
  }

  async Load(): Promise<void> {
    const [titleText, name] = await Promise.all([
      CreateTextMesh("Simon`s", 18),
      CreateTextMesh("Portfolio ", 25),
    ]);

    this._titleText = titleText;
    this._name = name;

    this.SetupText(this._titleText, 30);
    this.SetupText(this._name, 0);
  }

  AddToScene(scene: Scene): void {
    scene.add(this._titleText);
    scene.add(this._name);
  }

  Update(dt: DOMHighResTimeStamp): void {
    this.UpdateTextPosition();
  }

  Render(): void {}

  private SetupText(mesh: Mesh, y: number): void {
    mesh.rotation.y = MathUtils.degToRad(40);
    mesh.position.z = this._textPositionZ;
    mesh.position.y = y;
    mesh.position.x = GetWorldXAtScreenLeft(this._camera, this._textPositionZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }

  private UpdateTextPosition(): void {
    if (!this._titleText || !this._name) return;

    const x = GetWorldXAtScreenLeft(this._camera, this._textPositionZ, 40);

    this._titleText.position.x = x;
    this._name.position.x = x;
  }
}

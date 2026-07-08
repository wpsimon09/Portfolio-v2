import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { CreateTextMesh, GetWorldXAtScreenLeft } from "$lib/utils";
import { MathUtils, Mesh, PerspectiveCamera, type Scene } from "three";

export default class TitleScreenText extends ISystem {
  private _titleText!: Mesh;
  private _name!: Mesh;
  private _description!: Mesh;
  private _camera: PerspectiveCamera;

  private _textPositionZ = -150;

  constructor(eventBus: EventBus, camera: PerspectiveCamera) {
    super(eventBus);
    this._camera = camera;
  }

  async Load(): Promise<void> {
    const [titleText, name, description] = await Promise.all([
      CreateTextMesh("Hi, and welcome ", 18),
      CreateTextMesh("I am Simon ", 25),
      CreateTextMesh("And this is my portfolio", 12),
    ]);

    this._titleText = titleText;
    this._name = name;
    this._description = description;

    this.SetupText(this._titleText, 60);
    this.SetupText(this._name, 30);
    this.SetupText(this._description, 5);
  }

  AddToScene(scene: Scene): void {
    scene.add(this._titleText);
    scene.add(this._name);
    scene.add(this._description);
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
  }

  private UpdateTextPosition(): void {
    if (!this._titleText || !this._name || !this._description) return;

    const x = GetWorldXAtScreenLeft(this._camera, this._textPositionZ);

    this._titleText.position.x = x;
    this._name.position.x = x;
    this._description.position.x = x;
  }
}

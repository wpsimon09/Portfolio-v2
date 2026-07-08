import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import {
  CreateTextMesh,
  GetWorldGroup,
  GetWorldXAtScreenLeft,
} from "$lib/utils";
import {
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  type Scene,
} from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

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

  AddToScene(scene: Scene): void {
    CreateTextMesh("Hi, and welcome ", 18)
      .then((mesh) => {
        this._titleText = mesh;

        this._titleText.rotation.y = MathUtils.degToRad(40);
        this._titleText.position.x = GetWorldXAtScreenLeft(this._camera, -150);
        this._titleText.position.z = this._textPositionZ;
        this._titleText.position.y = 60;

        GetWorldGroup(scene).add(this._titleText);
      })
      .catch((error) => {
        console.error(error);
      });

    CreateTextMesh("I am Simon ", 25)
      .then((mesh) => {
        this._name = mesh;

        this._name.rotation.y = MathUtils.degToRad(40);
        this._name.position.x = GetWorldXAtScreenLeft(this._camera, -150);
        this._name.position.z = this._textPositionZ;
        this._name.position.y = 30;

        GetWorldGroup(scene).add(this._name);
      })
      .catch((error) => {
        console.error(error);
      });

    CreateTextMesh("And this is my portfolio", 12)
      .then((mesh) => {
        this._description = mesh;
        this._description.rotation.y = MathUtils.degToRad(40);
        this._description.position.x = GetWorldXAtScreenLeft(
          this._camera,
          -150,
        );
        this._description.position.z = this._textPositionZ;
        this._description.position.y = 5;

        GetWorldGroup(scene).add(this._description);
      })
      .catch((error) => {
        console.error(error);
      });
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { CreateTextMesh, GetWorldGroup } from "$lib/utils";
import {
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  type Scene,
} from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

export default class TitleScreenText extends ISystem {
  private _model!: Mesh;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  AddToScene(scene: Scene): void {
    CreateTextMesh("Hy, I am Simon")
      .then((mesh) => {
        this._model = mesh;

        this._model.rotation.y = MathUtils.degToRad(40);
        this._model.position.x = -200;
        this._model.position.z = -150;
        this._model.position.y = 60;

        GetWorldGroup(scene).add(this._model);
      })
      .catch((error) => {
        console.error(error);
      });
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

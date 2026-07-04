import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { GetWorldGroup } from "$lib/utils";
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
    const loader = new FontLoader();
    loader
      .loadAsync("fonts/FiraSans-Bold.json")
      .then((font) => {
        const geometry = new TextGeometry("Hi, I am Simon", {
          font,
          size: 25,
          depth: 5,
          curveSegments: 16,
        });

        const material = new MeshPhysicalMaterial({ color: 0xffffff });
        this._model = new Mesh(geometry, material);

        this._model.rotation.y = MathUtils.degToRad(40);
        this._model.position.x = -200;
        this._model.position.z = -150;

        GetWorldGroup(scene).add(this._model);
      })
      .catch((error) => {
        console.error("Failed to load font:", error);
      });
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

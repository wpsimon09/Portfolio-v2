import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import {
  CreateTextMesh,
  GetWorldGroup,
  PROJECTS_SECTION_DEPTH,
  TERRAIN_HEIGHT,
} from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";

export default class Projects extends ISystem {
  private _titleText!: THREE.Mesh;
  private _camera: THREE.PerspectiveCamera;
  constructor(eventBus: EventBus, camera: THREE.PerspectiveCamera) {
    super(eventBus);
    this._camera = camera;
  }

  AddToScene(scene: Scene): void {
    CreateTextMesh("Projects", 18)
      .then((mesh) => {
        this._titleText = mesh;

        this._titleText.rotation.y = THREE.MathUtils.degToRad(40);
        this._titleText.position.x = -40;
        this._titleText.position.z = PROJECTS_SECTION_DEPTH;
        this._titleText.position.y = TERRAIN_HEIGHT;

        GetWorldGroup(scene).add(this._titleText);
      })
      .catch((error) => {
        console.error(error);
      });
  }

  Update(dt: DOMHighResTimeStamp): void {}

  Render(): void {}
}

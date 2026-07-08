import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import {
  CreateTextMesh,
  GetWorldXAtScreenLeft,
  PlaceOnTerrain,
  PROJECTS_SECTION_DEPTH,
} from "$lib/utils";
import type { Scene } from "three";
import * as THREE from "three";

export default class Projects extends ISystem {
  private _titleText!: THREE.Mesh;
  private _camera: THREE.PerspectiveCamera;
  private _terrain: THREE.Mesh;

  constructor(
    eventBus: EventBus,
    camera: THREE.PerspectiveCamera,
    terrain: THREE.Mesh,
  ) {
    super(eventBus);
    this._camera = camera;
    this._terrain = terrain;
  }

  async Load(): Promise<void> {
    this._titleText = await CreateTextMesh("Projects", 20);

    this._titleText.rotation.y = THREE.MathUtils.degToRad(40);
    this._titleText.position.z = PROJECTS_SECTION_DEPTH;
  }

  AddToScene(scene: Scene): void {
    const x = GetWorldXAtScreenLeft(this._camera, PROJECTS_SECTION_DEPTH, 450);

    PlaceOnTerrain(this._titleText, this._terrain, x, PROJECTS_SECTION_DEPTH);

    scene.add(this._titleText);
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._titleText) return;

    const x = GetWorldXAtScreenLeft(this._camera, PROJECTS_SECTION_DEPTH, 450);

    PlaceOnTerrain(this._titleText, this._terrain, x, PROJECTS_SECTION_DEPTH);
  }

  Render(): void {}
}

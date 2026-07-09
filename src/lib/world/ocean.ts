import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import {
  PlaneGeometry,
  TextureLoader,
  RepeatWrapping,
  DoubleSide,
  type Scene,
} from "three";
import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";

export default class Ocean extends ISystem {
  private _water!: Water;
  private _sunDirection: THREE.Vector3;

  constructor(eventBus: EventBus, sunDirection: THREE.Vector3) {
    super(eventBus);
    this._sunDirection = new THREE.Vector3();
    this._eventBus.on(
      "sun_changed",
      ({ newDirection }: { newDirection: THREE.Vector3 }) => {
        this.UpdateSunDirection(newDirection);
      },
    );
  }

  async Load(): Promise<void> {
    const waterNormals = await new TextureLoader().loadAsync(
      "/textures/Water_2_M_Normal.jpg",
    );

    waterNormals.flipY = true;
    waterNormals.wrapS = RepeatWrapping;
    waterNormals.wrapT = RepeatWrapping;

    const waterGeometry = new PlaneGeometry(10000, 10000);

    this._water = new Water(waterGeometry, {
      textureWidth: 2048,
      textureHeight: 2048,
      waterNormals,
      sunDirection: this._sunDirection.negate(),
      sunColor: 0xffffff,
      distortionScale: 3.7,
      waterColor: 0x103040,
      side: DoubleSide,
      fog: false,
    });

    this._water.rotation.x = -Math.PI / 2;
    this._water.position.y = -2;
  }

  AddToScene(scene: Scene): void {
    scene.add(this._water);
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._water) return;

    this._water.material.uniforms["sunDirection"].value.copy(
      this._sunDirection,
    );
    this._water.material.uniforms["time"].value += dt;
  }

  UpdateSunDirection(newDirection: THREE.Vector3) {
    console.log(newDirection);
    this._sunDirection.copy(newDirection).normalize();
  }
  Render(): void {}
}

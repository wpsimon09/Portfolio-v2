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
import { Water3 } from "$lib/effects/Water3";

export default class Ocean extends ISystem {
  private _water!: Water3;
  private _sunDirection: THREE.Vector3;
  private _waterNormal!: THREE.Texture;
  private _transmittance!: THREE.Texture | null;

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
    this._waterNormal = await new TextureLoader().loadAsync(
      "/textures/Water_2_M_Normal.jpg",
    );

    this._waterNormal.flipY = false;
    this._waterNormal.wrapS = RepeatWrapping;
    this._waterNormal.wrapT = RepeatWrapping;
  }

  AddToScene(scene: Scene): void {
    const waterGeometry = new PlaneGeometry(10000, 10000);

    this._water = new Water3(waterGeometry, {
      textureWidth: 2048,
      textureHeight: 2048,
      waterNormals: this._waterNormal,
      transmittance: this._transmittance,
      sunDirection: this._sunDirection.negate(),
      sunColor: 0xffffff,
      distortionScale: 3.7,
      waterColor: 0x103040,
      side: DoubleSide,
      fog: false,
    });

    this._water.castShadow = false;
    this._water.receiveShadow = true;
    this._water.rotation.x = -Math.PI / 2;
    this._water.position.y = -2;

    scene.add(this._water);
  }

  Update(dt: DOMHighResTimeStamp): void {
    if (!this._water) return;

    let mat = this._water.material as THREE.ShaderMaterial;
    mat.uniforms["time"].value += dt;
    // this._water.material.uniforms["time"].value += dt;
  }

  UpdateSunDirection(newDirection: THREE.Vector3) {
    this._sunDirection.copy(newDirection).normalize();
  }

  Render(): void {}

  SetTransmitance(transmittance: THREE.Texture | null) {
    this._transmittance = transmittance;
  }
}

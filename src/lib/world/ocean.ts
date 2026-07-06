import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { Mesh, PlaneGeometry, type Scene } from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import * as THREE from "three";
import { GetWorldGroup } from "$lib/utils";

export default class Ocean extends ISystem {
  private _water!: Water;
  private _sunDiretion: THREE.Vector3;
  constructor(eventBus: EventBus, sunDirection: THREE.Vector3) {
    super(eventBus);
    this._sunDiretion = sunDirection;
  }

  AddToScene(scene: Scene): void {
    const waterGeometry = new PlaneGeometry(10000, 10000);

    this._water = new Water(waterGeometry, {
      textureWidth: 2048,
      textureHeight: 2048,
      waterNormals: new THREE.TextureLoader().load(
        "textures/Water_2_M_Normal.jpg",
        function (texture) {
          texture.flipY = true;
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        },
      ),
      sunDirection: this._sunDiretion.negate(),
      sunColor: 0xffffff,
      distortionScale: 3.7,
      waterColor: 0x103040,
      side: THREE.DoubleSide,
      fog: scene.fog !== undefined,
    });

    this._water.rotation.x = -Math.PI / 2;
    this._water.position.y = -2;

    GetWorldGroup(scene).add(this._water);
  }

  Update(dt: DOMHighResTimeStamp): void {
    this._water.material.uniforms["sunDirection"].value.copy(this._sunDiretion);
    this._water.material.uniforms["time"].value += dt;
  }

  Render(): void {}
}

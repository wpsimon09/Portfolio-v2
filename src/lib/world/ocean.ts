import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import { Mesh, PlaneGeometry, type Scene } from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import * as THREE from "three";
import { GetStartPos } from "$lib/utils";

export default class Ocean extends ISystem {
  private _water!: Water;

  constructor(eventBus: EventBus) {
    super(eventBus);
  }

  AddToScene(scene: Scene): void {
    const waterGeometry = new PlaneGeometry(10000, 20000);
    this._water = new Water(waterGeometry, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals: new THREE.TextureLoader().load(
        "textures/Water_2_M_Normal.jpg",
        function (texture) {
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        },
      ),
      sunDirection: new THREE.Vector3(),
      sunColor: 0xffffff,
      waterColor: 0x1e90ff,
      distortionScale: 3.7,
      fog: scene.fog !== undefined,
    });

    this._water.rotation.x = -Math.PI / 2;
    this._water.position.y = GetStartPos().y - 1;

    scene.add(this._water);
  }

  Update(dt: DOMHighResTimeStamp): void {
    this._water.material.uniforms["time"].value += dt;
  }

  Render(): void {}
}

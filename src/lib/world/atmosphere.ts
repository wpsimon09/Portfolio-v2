import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import {
  AerialPerspectiveEffect,
  PrecomputedTexturesGenerator,
  SkyLightProbe,
  SkyMaterial,
  StarsMaterial,
  SunDirectionalLight,
} from "@takram/three-atmosphere";
import {
  ArrayBufferLoader,
  Ellipsoid,
  Geodetic,
  radians,
} from "@takram/three-geospatial";
import { LensFlareEffect } from "@takram/three-geospatial-effects";
import {
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { elasticIn } from "svelte/easing";
import { render } from "svelte/server";
import * as THREE from "three";
import { Lensflare } from "three/examples/jsm/Addons.js";
import { SkyMesh } from "three/examples/jsm/objects/SkyMesh.js";

export default class AtmosphereSystem extends ISystem {
  //===============================
  // Atmosphere
  private _camera: THREE.PerspectiveCamera;
  private _skyMaterial: SkyMaterial;
  private _skyMesh: THREE.Mesh;
  private _skyLight: SkyLightProbe;
  private _sunLight: SunDirectionalLight;
  private _aerialPerspective: AerialPerspectiveEffect;

  private _sunDirection: THREE.Vector3;
  private _moonDirection: THREE.Vector3;
  private _composer: EffectComposer;
  private _starsMaterial!: StarsMaterial;
  private _atmosphereCamera!: THREE.PerspectiveCamera;
  private _localWoeldGroup!: THREE.Group;
  private _sunMoveSpeed = 200;

  //===============================
  // Others
  private _generator: PrecomputedTexturesGenerator;
  private _sunYawOffset = -70;
  private _sunPitchOffset = 40;
  private _sunTargetDirection = new THREE.Vector3();
  private _sunMoveStep = THREE.MathUtils.degToRad(5);

  private _elapsed = 0;
  private _dt = 0;
  constructor(
    renderer: THREE.WebGLRenderer,
    composer: EffectComposer,
    camera: THREE.PerspectiveCamera,
    eventBus: EventBus,
  ) {
    super(eventBus);
    this._composer = composer;
    const geodetic = new Geodetic(0, radians(67), 1000);
    const position = geodetic.toECEF();
    const up = Ellipsoid.WGS84.getSurfaceNormal(position);

    //========================================
    // Atmosphere data set up
    this._sunDirection = new THREE.Vector3();
    this._moonDirection = new THREE.Vector3();
    // const up = Ellipsoid.WGS84.getSurfaceNormal(position);
    this._camera = camera;

    this._camera.position.copy(position);
    this._camera.up.copy(up);
    this._camera.lookAt(position.clone().add(new THREE.Vector3(1, 0, 0)));

    this._skyMaterial = new SkyMaterial();
    this._skyLight = new SkyLightProbe();
    this._skyLight.position.copy(position);

    this._skyMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      this._skyMaterial,
    );
    this._skyMesh.frustumCulled = false;

    this._sunLight = new SunDirectionalLight({ distance: 2000 });
    this._sunLight.castShadow = true;
    this._sunLight.shadow.camera.top = 300;
    this._sunLight.shadow.camera.bottom = -300;
    this._sunLight.shadow.camera.left = -300;
    this._sunLight.shadow.camera.right = 300;
    this._sunLight.shadow.camera.near = 0;
    this._sunLight.shadow.camera.far = 600;
    this._sunLight.shadow.mapSize.width = 2048;
    this._sunLight.shadow.mapSize.height = 2048;
    this._sunLight.shadow.normalBias = 1;

    this._sunLight.target.position.copy(position);
    this._aerialPerspective = new AerialPerspectiveEffect(camera);

    this._starsMaterial = new StarsMaterial();
    this._starsMaterial.intensity = 10;

    //========================================
    // Generate the precomputed textures
    this._generator = new PrecomputedTexturesGenerator(renderer);

    //=========================================
    // Register events
    this._eventBus.on("w_pressed", ({}) => {
      this.MoveSunUp();
    });
    this._eventBus.on("a_pressed", ({}) => {
      this.MoveSunLeft();
    });
    this._eventBus.on("s_pressed", ({}) => {
      this.MoveSunDown();
    });
    this._eventBus.on("d_pressed", ({}) => {
      this.MoveSunRight();
    });
  }

  AddToScene(scene: THREE.Scene): void {
    scene.add(this._skyMesh);
    scene.add(this._skyLight);
    scene.add(this._sunLight);
    scene.add(this._sunLight.target);

    this._composer.addPass(
      new EffectPass(this._camera, this._aerialPerspective),
    );

    this._composer.addPass(
      new EffectPass(
        this._camera,
        new LensFlareEffect(),
        new ToneMappingEffect({ mode: ToneMappingMode.AGX }),
      ),
    );

    this._generator.update().catch((error: unknown) => {
      console.error(error);
    });

    const { textures } = this._generator;
    Object.assign(this._skyMaterial, textures);
    this._sunLight.transmittanceTexture = textures.transmittanceTexture; // eslint-disable-line require-atomic-updates
    this._skyLight.irradianceTexture = textures.irradianceTexture;
    Object.assign(this._aerialPerspective, textures);

    const group = new THREE.Group();
    group.name = "world";

    group.quaternion.copy(this._camera.quaternion);
    group.position.copy(this._camera.position);

    scene.add(group);
  }

  Update(dt: DOMHighResTimeStamp): void {
    this._dt = dt;
    this._elapsed += dt;

    const forward = this._camera.getWorldDirection(new THREE.Vector3());

    const azimuth = Math.atan2(forward.x, forward.z) + this._sunYawOffset;
    const elevation = this._sunPitchOffset;

    const maxElevation = THREE.MathUtils.degToRad(89);
    this._sunPitchOffset = THREE.MathUtils.clamp(
      this._sunPitchOffset,
      -maxElevation,
      maxElevation,
    );

    this._sunTargetDirection
      .set(
        Math.cos(elevation) * Math.sin(azimuth),
        Math.sin(elevation),
        Math.cos(elevation) * Math.cos(azimuth),
      )
      .normalize();

    // Smooth movement
    this._sunDirection.lerp(this._sunTargetDirection, 1 - Math.exp(-dt * 8));
    this._sunDirection.normalize();
    this._skyMaterial.sunDirection.copy(this._sunDirection);
    this._sunLight.sunDirection.copy(this._sunDirection);
    this._skyLight.sunDirection.copy(this._sunDirection);
    this._aerialPerspective.sunDirection.copy(this._sunDirection);

    this._sunLight.update();
    this._sunLight.update();
    this._skyLight.update();
  }

  Render(): void {}

  GetSunDirection(): THREE.Vector3 {
    return this._sunDirection;
  }

  private MoveSunLeft() {
    this._sunPitchOffset += this._sunMoveStep;
  }

  private MoveSunRight() {
    this._sunPitchOffset -= this._sunMoveStep;
  }

  private MoveSunUp() {
    this._sunYawOffset -= this._sunMoveStep;
  }

  private MoveSunDown() {
    this._sunYawOffset += this._sunMoveStep;
  }
}

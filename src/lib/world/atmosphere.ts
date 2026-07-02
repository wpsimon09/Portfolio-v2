import type EventBus from "$lib/core/events-bus";
import ISystem from "$lib/core/system";
import {
  AerialPerspectiveEffect,
  getECIToECEFRotationMatrix,
  getMoonDirectionECEF,
  getMoonDirectionECI,
  getSunDirectionECEF,
  getSunDirectionECI,
  PrecomputedTexturesGenerator,
  SkyLightProbe,
  SkyMaterial,
  StarsGeometry,
  StarsMaterial,
  SunDirectionalLight,
  type PrecomputedTextures,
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
  private _stars: THREE.Object3D;

  //===============================
  // Others
  private _generator: PrecomputedTexturesGenerator;

  private _elapsed = 0;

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

    //========================================
    // Atmosphere data set up
    this._sunDirection = new THREE.Vector3();
    this._moonDirection = new THREE.Vector3();
    // const up = Ellipsoid.WGS84.getSurfaceNormal(position);
    this._camera = camera;
    /*
    this._camera.position.copy(position);
    */
    //this._camera.up.copy(up);
    this._skyMaterial = new SkyMaterial();
    this._skyLight = new SkyLightProbe();
    this._skyLight.position.copy(position);

    this._skyMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      this._skyMaterial,
    );
    this._skyMesh.frustumCulled = false;

    this._sunLight = new SunDirectionalLight({ distance: 2000 });

    this._sunLight.target.position.copy(position);
    this._aerialPerspective = new AerialPerspectiveEffect(camera);

    this._starsMaterial = new StarsMaterial();
    this._starsMaterial.intensity = 10;

    //========================================
    // Generate the precomputed textures
    this._generator = new PrecomputedTexturesGenerator(renderer);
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
  }

  Update(dt: DOMHighResTimeStamp): void {
    const target = new THREE.Vector3(10, -6.5, 1);

    this._sunDirection.copy(target).sub(this._camera.position).normalize();

    this._skyMaterial.sunDirection.copy(this._sunDirection);
    this._sunLight.sunDirection.copy(this._sunDirection);
    this._skyLight.sunDirection.copy(this._sunDirection);
    this._aerialPerspective.sunDirection.copy(this._sunDirection);

    this._sunLight.target.position.copy(target);
    this._sunLight.update();
    this._sunLight.update();
    this._skyLight.update();
  }

  Render(): void {}
}

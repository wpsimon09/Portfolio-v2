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
import {
  GeometryPass,
  LensFlareEffect,
} from "@takram/three-geospatial-effects";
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
import { SkyMesh } from "three/examples/jsm/objects/SkyMesh.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { degToRad } from "three/src/math/MathUtils.js";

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
  private _starsMaterial!: StarsMaterial;
  private _atmosScene: THREE.Scene;
  private _position!: THREE.Vector3;
  //===============================
  // Others
  private _generator: PrecomputedTexturesGenerator;

  private _elapsed = 0;

  private _sunAzimuth = degToRad(0); // left/right angle
  private _sunElevation = degToRad(0); // up/down angle
  private _sunMoveStep = degToRad(5);

  private _east = new THREE.Vector3();
  private _north = new THREE.Vector3();
  private _up = new THREE.Vector3();

  private readonly _minElevation = degToRad(0.1); // slightly above horizon
  private readonly _maxElevation = degToRad(89.9); // avoid exactly overhead

  private _worldSunDirection = new THREE.Vector3();

  private _targetSunDirection = new THREE.Vector3();

  constructor(
    renderer: THREE.WebGLRenderer,
    composer: EffectComposer,
    camera: THREE.PerspectiveCamera,
    eventBus: EventBus,
  ) {
    super(eventBus);

    //==========================================================================================
    // calculates the position of the camera for the atmosphere based on the glossarial location
    this.CalculateGeodeticPositionsAndBasis();

    //========================================
    // Atmosphere data set up
    this._atmosScene = new THREE.Scene();
    this._sunLight = new SunDirectionalLight({ distance: 2000 });
    this._sunDirection = new THREE.Vector3(0.0, 0.0, 0.0);
    this._skyMaterial = new SkyMaterial();
    this._skyLight = new SkyLightProbe();
    this._generator = new PrecomputedTexturesGenerator(renderer);
    this._skyMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      this._skyMaterial,
    );
    this._skyMesh.layers.set(1);

    this._camera = camera.clone();
    this._camera.position.copy(this._position);
    this._camera.up.copy(this._up);
    this._camera.layers.set(1);
    this._camera.lookAt(this._position.clone().add(this._north));

    this._aerialPerspective = new AerialPerspectiveEffect(this._camera);

    this._skyLight.position.copy(this._position);

    this._skyMesh.frustumCulled = false;

    this._sunLight.target.position.copy(this._position);

    this._sunAzimuth = degToRad(40);
    this._sunElevation = degToRad(14.49);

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
    scene.add(this._skyLight);
    scene.add(this._sunLight);
    scene.add(this._skyMesh);
  }

  async Load(): Promise<void> {
    await this._generator.update();

    const { textures } = this._generator;
    Object.assign(this._skyMaterial, textures);
    this._sunLight.transmittanceTexture = textures.transmittanceTexture;
    this._skyLight.irradianceTexture = textures.irradianceTexture;
    Object.assign(this._aerialPerspective, textures);
  }

  Update(dt: DOMHighResTimeStamp): void {
    this._elapsed += dt;

    this.UpdateSunDirection();

    const speed = 5.0; // larger = faster
    const alpha = 1 - Math.exp(-speed * dt); // dt in seconds

    this._sunDirection.lerp(this._targetSunDirection, alpha).normalize();

    this._sunDirection.normalize();
    this._skyMaterial.sunDirection.copy(this._sunDirection);
    this._sunLight.sunDirection.copy(this._sunDirection);
    this._skyLight.sunDirection.copy(this._sunDirection);
    this._aerialPerspective.sunDirection.copy(this._sunDirection);

    this._eventBus.emit("sun_changed", {
      newDirection: this.ConvertAtmosphereSunToWorldDirection(),
    });

    this._sunLight.update();
    this._sunLight.update();
    this._skyLight.update();
  }

  Render(): void {}

  GetSunDirection(): THREE.Vector3 {
    return this._sunDirection;
  }

  private MoveSunLeft() {
    this._sunAzimuth -= this._sunMoveStep;
  }

  private MoveSunRight() {
    this._sunAzimuth += this._sunMoveStep;
  }

  private MoveSunUp(): void {
    this._sunElevation = THREE.MathUtils.clamp(
      this._sunElevation + this._sunMoveStep,
      this._minElevation,
      this._maxElevation,
    );
  }

  private MoveSunDown(): void {
    this._sunElevation = THREE.MathUtils.clamp(
      this._sunElevation - this._sunMoveStep,
      this._minElevation,
      this._maxElevation,
    );
  }
  public GetAerialPerspective(): AerialPerspectiveEffect {
    return this._aerialPerspective;
  }

  public GetSun() {
    return this._sunLight;
  }

  public GetAtmosphereScene(): THREE.Scene {
    return this._atmosScene;
  }

  public GetAtmosphereCamera(): THREE.Camera {
    return this._camera;
  }

  private UpdateSunDirection(): void {
    const cosElevation = Math.cos(this._sunElevation);
    //console.log("Elevation:", THREE.MathUtils.radToDeg(this._sunAzimuth));
    //console.log("Azimuth:", THREE.MathUtils.radToDeg(this._sunElevation));
    this._targetSunDirection
      .copy(this._east)
      .multiplyScalar(cosElevation * Math.sin(this._sunAzimuth))
      .addScaledVector(this._north, cosElevation * Math.cos(this._sunAzimuth))
      .addScaledVector(this._up, Math.sin(this._sunElevation))
      .normalize();
  }

  private CalculateGeodeticPositionsAndBasis() {
    const geodetic = new Geodetic(0, radians(67), 1000);
    this._position = geodetic.toECEF();
    this._up = Ellipsoid.WGS84.getSurfaceNormal(this._position).normalize();
    this._east.crossVectors(new THREE.Vector3(0, 0, -1), this._up).normalize();
    this._north.crossVectors(this._up, this._east).normalize();
  }

  private ConvertAtmosphereSunToWorldDirection(): THREE.Vector3 {
    // three.js world vectors
    const worldEast = new THREE.Vector3(1, 0, 0);
    const worldUp = new THREE.Vector3(0, 1, 0);
    const worldNorth = new THREE.Vector3(0, 0, -1);

    const e = this._sunDirection.dot(this._east);
    const n = this._sunDirection.dot(this._north);
    const u = this._sunDirection.dot(this._up);

    return this._worldSunDirection
      .copy(worldEast)
      .multiplyScalar(e)
      .addScaledVector(worldNorth, n)
      .addScaledVector(worldUp, u)
      .normalize();
  }

  public GetTranmittanceTexture(): THREE.Texture | null {
    return this._sunLight.transmittanceTexture;
  }
}

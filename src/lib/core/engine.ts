import * as THREE from "three";
import type ISystem from "./system";
import TestCube from "$lib/world/test-cube";
import EventBus from "./events-bus";
import Scroll from "./scroll-controll";
import CameraSystem from "./camera-system";
import { Atmosphere } from "@takram/three-atmosphere/r3f";
import AtmosphereSystem from "$lib/world/atmosphere";
import { FlyControls } from "three/addons/controls/FlyControls.js";
import {
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
  BloomEffect,
} from "postprocessing";
import { FirstPersonControls } from "three/addons/controls/FirstPersonControls.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import Ocean from "$lib/world/ocean";
import InputSystem from "./input-system";
import Island from "$lib/world/island";
import TitleScreenText from "$lib/world/title-screen-text";
import Birds from "$lib/world/birds";
import Terrain from "$lib/world/terrain";
import { LensFlareEffect } from "@takram/three-geospatial-effects";
import Projects from "$lib/world/projects";
import ShadowCaster from "$lib/world/shadow-caster";
import LightHouse from "$lib/world/light-house";
import { GodraysPass } from "three-good-godrays";
import { shadow } from "three/tsl";
import Lightning from "./lightning";
import { DisposeScene } from "$lib/utils";
export default class Engine {
  private readonly _canvas: HTMLCanvasElement;

  private _eventBus: EventBus;
  private _renderer!: THREE.WebGLRenderer;
  private _scene!: THREE.Scene;
  private _camera!: THREE.PerspectiveCamera;
  private _subsystems: Array<ISystem>;
  private _controls!: FlyControls;
  private _effectComposer!: EffectComposer;
  private _timer!: THREE.Timer;
  private _isVisible = true;
  private _disposed = false;

  private _skyRenderTarget!: THREE.RenderTarget3D;

  public constructor(canvas: HTMLCanvasElement) {
    this._canvas = canvas;
    this._eventBus = new EventBus();
    this._subsystems = new Array<ISystem>();
    this._timer = new THREE.Timer();
    this.Init();
  }

  private Init(): void {
    this._renderer = new THREE.WebGLRenderer({
      canvas: this._canvas,
      antialias: true,
    });

    this._renderer.toneMapping = THREE.NoToneMapping;
    this._renderer.toneMappingExposure = 3.0;
    this._renderer.shadowMap.enabled = true;
    this._renderer.shadowMap.enabled = true;
    this._renderer.shadowMap.type = THREE.PCFShadowMap;

    this._renderer.setPixelRatio(window.devicePixelRatio);

    this._renderer.setSize(window.innerWidth, window.innerHeight);

    this._effectComposer = new EffectComposer(this._renderer, {
      frameBufferType: THREE.HalfFloatType,
    });

    this._scene = new THREE.Scene();

    this._camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.01,
      100000,
    );

    this._camera.layers.set(0);
    this._controls = new FlyControls(this._camera, this._canvas);
    this._controls.movementSpeed = 0.0;

    // Looking
    this._controls.rollSpeed = Math.PI / 8; // Smooth sensitivity
    this._controls.dragToLook = false; // Only look while holding the mouse button
    this._controls.autoForward = false;

    window.addEventListener("resize", this.Resize);
  }

  public Stop(): void {
    this._renderer.setAnimationLoop(null);
  }

  public Continue(): void {
    if (this._disposed) return;
    this._renderer.setAnimationLoop(this.Render);
  }

  /**
   * Tears the engine down: stops rendering, removes window listeners and
   * frees the GPU memory. Safe to call while Start() is still loading;
   * Start() then bails out once its pending downloads finish.
   */
  public Destroy(): void {
    if (this._disposed) return;
    this._disposed = true;

    this.Stop();
    window.removeEventListener("resize", this.Resize);

    this._subsystems.forEach((system) => system.Dispose());

    this._controls.dispose();
    DisposeScene(this._scene);
    this._effectComposer.dispose();
    this._renderer.dispose();
    // release the WebGL context now instead of waiting for GC; browsers only
    // allow a handful of live contexts per page
    this._renderer.forceContextLoss();
  }

  public async Start(): Promise<void> {
    const atmosphere = new AtmosphereSystem(
      this._renderer,
      this._effectComposer,
      this._camera,
      this._eventBus,
    );

    const ambientLight = new THREE.AmbientLight(THREE.Color.NAMES.white, 0.002);
    //this._scene.add(ambientLight);
    this._subsystems.push(atmosphere);
    this._subsystems.push(new InputSystem(this._canvas, this._eventBus));
    this._subsystems.push(new CameraSystem(this._camera, this._eventBus));
    this._subsystems.push(new Scroll(1000, this._eventBus));

    const ocean = new Ocean(this._eventBus, atmosphere.GetSunDirection());
    this._subsystems.push(ocean);
    this._subsystems.push(new TitleScreenText(this._eventBus, this._camera));
    this._subsystems.push(new Island(this._eventBus));
    this._subsystems.push(new Birds(this._eventBus));
    this._subsystems.push(new Terrain(this._eventBus));
    this._subsystems.push(new Lightning(this._renderer, this._eventBus));

    const shadowCaster = new ShadowCaster(
      this._eventBus,
      atmosphere.GetSunDirection(),
    );

    this._subsystems.push(shadowCaster);
    this._subsystems.push(new LightHouse(this._eventBus));

    await Promise.all(this._subsystems.map((system) => system.Load()));

    // the page was left while the scene was still loading: free what
    // finished loading after Destroy() ran
    if (this._disposed) {
      this._subsystems.forEach((system) => system.Dispose());
      return;
    }

    //=================================
    // Populate scene with datae
    ocean.SetTransmitance(atmosphere.GetTranmittanceTexture());

    this._subsystems.forEach((system) => {
      system.AddToScene(this._scene);
    });

    // renders the scene geometry (layer 0)
    const geometryPass = new RenderPass(this._scene, this._camera);
    geometryPass.clear = true;
    this._effectComposer.addPass(geometryPass);

    // renders the atmosphere (layer 1)
    const skyPass = new RenderPass(
      this._scene,
      atmosphere.GetAtmosphereCamera(),
    );
    skyPass.clear = false;

    this._effectComposer.addPass(skyPass);

    // aerial perspective
    const aerialPerspective = new EffectPass(
      this._camera,
      atmosphere.GetAerialPerspective(),
    );

    this._effectComposer.addPass(aerialPerspective);

    // post processing
    this._effectComposer.addPass(
      new EffectPass(
        this._camera,
        new LensFlareEffect({ intensity: 0.02 }),
        new ToneMappingEffect({ mode: ToneMappingMode.AGX }),
      ),
    );

    const resolution = new THREE.Vector2(window.innerWidth, window.innerHeight);
    const bloomPass = new EffectPass(
      this._camera,
      new BloomEffect({
        luminanceThreshold: 0.65,
        luminanceSmoothing: 0.03,

        resolutionX: resolution.x * 0.5,
        resolutionY: resolution.y * 0.5,

        intensity: 1.5,
        mipmapBlur: false,
      }),
    );
    //this._effectComposer.addPass(bloomPass);

    const params = {
      density: 1 / 150,
      maxDensity: 0.65,
      edgeStrength: 50,
      edgeRadius: 9.2,
      distanceAttenuation: 3,
      color: new THREE.Color(0xffffff),
      raymarchSteps: 80,
      blur: true,
      gammaCorrection: true,
    };

    const godraysPass = new GodraysPass(
      shadowCaster.GetSun(),
      this._camera,
      params,
    );
    // If this is the last pass in your pipeline, set `renderToScreen` to `true`
    godraysPass.renderToScreen = false;
    this._effectComposer.addPass(godraysPass);

    this._renderer.setAnimationLoop(this.Render);
  }

  private Render = (time: DOMHighResTimeStamp): void => {
    this._timer.update(time);
    if (!this._isVisible) return;

    const dt = this._timer.getDelta();
    this._subsystems.forEach((system) => {
      system.Update(dt);
    });

    this._effectComposer.render();
    //this._renderer.clearDepth();
    //this._renderer.render(this._scene, this._camera);
    // render all the post processing
    this._controls.update(dt);
  };

  private Resize = (): void => {
    this._camera.aspect = window.innerWidth / window.innerHeight;
    this._camera.updateProjectionMatrix();

    this._renderer.setSize(window.innerWidth, window.innerHeight);
    this._effectComposer.setSize(window.innerWidth, window.innerHeight);
  };
}

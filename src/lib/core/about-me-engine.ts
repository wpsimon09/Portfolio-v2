import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

import type ISystem from "./system";
import AboutMePage from "$lib/world/about-me-section";
import EventBus from "./events-bus";
import AboutMeLighting from "./about-me-lightning";
import { Effect, EffectPass } from "postprocessing";
import { LensFlare } from "@takram/three-geospatial-effects/r3f";
import { LensFlareEffect } from "@takram/three-geospatial-effects";
import { DisposeScene } from "$lib/utils";

export default class AboutMeEngine {
  private readonly canvas: HTMLCanvasElement;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private subsystems: ISystem[] = [];
  private eventBus: EventBus;
  private disposed = false;

  public constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.eventBus = new EventBus();
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75,
      this.canvas.clientWidth / this.canvas.clientHeight,
      0.1,
      1_000,
    );

    // Place the camera away from the object.
    this.camera.position.set(0, 2, 6);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.shadowMap.enabled = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.1;
    this.renderer.setClearColor(THREE.Color.NAMES.white, 0.0);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(
      new UnrealBloomPass(
        new THREE.Vector2(this.canvas.clientWidth, this.canvas.clientHeight),
        0.1,
        0.4,
        1.2,
      ),
    );

    this.composer.addPass(new OutputPass());

    this.controls = new OrbitControls(this.camera, this.canvas);

    // The point the camera orbits around.
    this.controls.target.set(0, 0, 0);

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;

    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 15;

    this.controls.minPolarAngle = 0.2;
    this.controls.maxPolarAngle = Math.PI - 0.2;

    // Slightly left and above the object
    this.camera.position.set(-1.0, 0.0, 4.7);

    this.controls.update();

    window.addEventListener("resize", this.resize);
  }

  public async Start(): Promise<void> {
    const aboutMePage = new AboutMePage(this.camera, this.eventBus);
    this.subsystems.push(aboutMePage);
    this.subsystems.push(new AboutMeLighting(this.renderer, this.eventBus));
    await Promise.all(this.subsystems.map((system) => system.Load()));

    // the page was left while the scene was still loading
    if (this.disposed) {
      this.subsystems.forEach((system) => system.Dispose());
      return;
    }

    this.subsystems.forEach((system) => {
      system.AddToScene(this.scene);
    });

    this.renderer.setAnimationLoop(this.render);
  }

  public Stop(): void {
    this.renderer.setAnimationLoop(null);
  }

  public Destroy(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.Stop();

    window.removeEventListener("resize", this.resize);

    this.subsystems.forEach((system) => system.Dispose());
    this.controls.dispose();
    DisposeScene(this.scene);
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private render = (): void => {
    this.subsystems.forEach((system) => {
      system.Update(0);
    });

    this.controls.update();
    this.composer.render();
  };

  private resize = (): void => {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  };
}

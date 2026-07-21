import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import type ISystem from "./system";
import AboutMePage from "$lib/world/about-me-section";
import EventBus from "./events-bus";

export default class AboutMeEngine {
  private readonly canvas: HTMLCanvasElement;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private subsystems: ISystem[] = [];
  private eventBus: EventBus;

  public constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.eventBus = new EventBus();
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75,
      this.canvas.width / this.canvas.height,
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
    this.renderer.setSize(this.canvas.width, this.canvas.height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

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

    this.controls.update();

    window.addEventListener("resize", this.resize);
  }

  public async Start(): Promise<void> {
    const aboutMePage = new AboutMePage(this.eventBus);
    this.subsystems.push(aboutMePage);

    await Promise.all(this.subsystems.map((system) => system.Load()));

    this.subsystems.forEach((system) => {
      system.AddToScene(this.scene);
    });

    this.renderer.setAnimationLoop(this.render);
  }

  public Stop(): void {
    this.renderer.setAnimationLoop(null);
  }

  public Destroy(): void {
    this.Stop();

    window.removeEventListener("resize", this.resize);

    this.controls.dispose();
    this.renderer.dispose();
  }

  private render = (): void => {
    this.subsystems.forEach((system) => {
      system.Update(0);
    });

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  private resize = (): void => {
    const width = this.canvas.width;
    const height = this.canvas.height;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };
}

import { Scene, Vector3, Group } from "three";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import {
  DRACO_GLTF_CONFIG,
  DRACOLoader,
} from "three/examples/jsm/loaders/DRACOLoader.js";

export function GetWorldGroup(scene: Scene): Group {
  const world = scene.getObjectByName("world");

  if (!(world instanceof Group)) {
    throw new Error("World group not found.");
  }

  return world as Group;
}

export async function LoadModel(path: string): Promise<GLTF> {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(DRACO_GLTF_CONFIG);

  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);
  try {
    const gltf = await loader.loadAsync(path);
    return gltf;
  } catch (error) {
    console.error(error);
    throw new Error(`Model not found: ${path}`);
  }
}

export async function CreateTextMesh(
  text: string,
  size: number = 25,
  depth: number = 5,
  color: number = 0xffffff,
  fontPath: string = "fonts/FiraSans-Bold.json",
): Promise<THREE.Mesh> {
  const loader = new FontLoader();

  try {
    const font = await loader.loadAsync(fontPath);

    const geometry = new TextGeometry(text, {
      font,
      size,
      depth,
      curveSegments: 16,
    });

    const material = new THREE.MeshPhysicalMaterial({ color });

    return new THREE.Mesh(geometry, material);
  } catch (error) {
    console.error(error);
    throw new Error(`Failed to load font: ${fontPath}`);
  }
}

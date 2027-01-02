import { Scene, Vector3, Group } from "three";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import {
  DRACO_GLTF_CONFIG,
  DRACOLoader,
} from "three/examples/jsm/loaders/DRACOLoader.js";

export function GetWorldGroup(scene: Scene): Scene {
  return scene;
}

export const TERRAIN_HEIGHT = -80;
export const PROJECTS_SECTION_DEPTH = -480;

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
  } finally {
    // terminates the decoder web workers
    dracoLoader.dispose();
  }
}

/**
 * Frees the GPU resources (geometries, materials, textures) of everything in
 * the scene, including its background and environment maps.
 */
export function DisposeScene(scene: THREE.Scene): void {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();

  const collectTextures = (value: unknown) => {
    if (value instanceof THREE.Texture) textures.add(value);
  };

  collectTextures(scene.background);
  collectTextures(scene.environment);

  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);

    const material = mesh.material;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      materials.add(m);
      Object.values(m).forEach(collectTextures);
      // ShaderMaterial textures live in uniforms
      const uniforms = (m as THREE.ShaderMaterial).uniforms;
      if (uniforms) {
        Object.values(uniforms).forEach((u) => collectTextures(u?.value));
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
  scene.clear();
}

export async function CreateTextMesh(
  text: string,
  size: number = 25,
  depth: number = 2,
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

    const material = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.9,
      metalness: 0.1,
    });

    return new THREE.Mesh(geometry, material);
  } catch (error) {
    console.error(error);
    throw new Error(`Failed to load font: ${fontPath}`);
  }
}

export function GetWorldXAtScreenLeft(
  camera: THREE.PerspectiveCamera,
  z: number,
  paddingPx = 40,
) {
  const distance = Math.abs(camera.position.z - z);

  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const visibleHeight = 2 * Math.tan(vFov / 2) * distance;
  const visibleWidth = visibleHeight * camera.aspect;

  const paddingWorld = (paddingPx / window.innerWidth) * visibleWidth;

  return camera.position.x - visibleWidth / 2 + paddingWorld;
}

const raycaster = new THREE.Raycaster();

/**
 * Places the object on the terrain
 */
export function PlaceOnTerrain(
  object: THREE.Object3D,
  terrain: THREE.Mesh, // plane of the terrian
  x: number,
  z: number,
  yOffset = 0,
) {
  raycaster.set(new THREE.Vector3(x, 10000, z), new THREE.Vector3(0, -1, 0));

  const hits = raycaster.intersectObject(terrain, true);

  if (hits.length > 0) {
    object.position.set(x, hits[0].point.y + yOffset, z);
  }
}

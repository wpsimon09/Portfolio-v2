import { Scene, Vector3, Group } from "three";

export function GetWorldGroup(scene: Scene): Group {
  const world = scene.getObjectByName("world");

  if (!(world instanceof Group)) {
    throw new Error("World group not found.");
  }

  return world as Group;
}

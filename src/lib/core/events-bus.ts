import type { Vector3 } from "three";

type EventMap = {
  depthChanged: {
    progress: number;
    depth: number;
  };
  w_pressed: {};
  a_pressed: {};
  s_pressed: {};
  d_pressed: {};
  pointermove: {};

  sun_changed: {
    newDirection: Vector3;
  };
};

export default class EventBus {
  private listeners = new Map<string, Function[]>();

  on<K extends keyof EventMap>(event: K, fn: (payload: EventMap[K]) => void) {
    const list = this.listeners.get(event) ?? [];
    list.push(fn);
    this.listeners.set(event, list);
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]) {
    this.listeners.get(event)?.forEach((fn) => fn(payload));
  }
}

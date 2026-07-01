type EventMap = {
  depthChanged: {
    progress: number;
    depth: number;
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

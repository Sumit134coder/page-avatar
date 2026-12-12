type ListenerFn = (...args: unknown[]) => void;

/** Lightweight, strongly-typed event emitter with unsubscribe handles. */
export class TypedEventEmitter<TEvents extends { [K in keyof TEvents]: unknown[] }> {
  private readonly listeners = new Map<keyof TEvents, Set<ListenerFn>>();

  on<K extends keyof TEvents>(event: K, listener: (...args: TEvents[K]) => void): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as unknown as ListenerFn);
    return () => {
      this.off(event, listener);
    };
  }

  off<K extends keyof TEvents>(event: K, listener: (...args: TEvents[K]) => void): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.delete(listener as unknown as ListenerFn);
    if (set.size === 0) {
      this.listeners.delete(event);
    }
  }

  emit<K extends keyof TEvents>(event: K, ...args: TEvents[K]): void {
    const set = this.listeners.get(event);
    if (!set || set.size === 0) return;
    for (const listener of [...set]) {
      (listener as unknown as (...cbArgs: TEvents[K]) => void)(...args);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

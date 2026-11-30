import type { EventCallback, UnlistenFn } from "@tauri-apps/api/event";

const listeners = new Map<string, Set<(payload: unknown) => void>>();

export async function listen<T>(
  event: string,
  handler: EventCallback<T>,
): Promise<UnlistenFn> {
  const callbacks = listeners.get(event) ?? new Set();
  listeners.set(event, callbacks);
  const callback = (payload: unknown) =>
    handler({ event, id: 0, windowLabel: "main", payload: payload as T });
  callbacks.add(callback);
  return () => {
    callbacks.delete(callback);
    if (callbacks.size === 0) listeners.delete(event);
  };
}

export function emitPreview(event: string, payload: unknown) {
  listeners.get(event)?.forEach((callback) => callback(payload));
}

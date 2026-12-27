import type { DragDropEvent } from "@tauri-apps/api/webview";
import type { EventCallback, UnlistenFn } from "@tauri-apps/api/event";
import { listen } from "./tauri-event";

export const DRAG_DROP_EVENT = "tauri://drag-drop";

export function getCurrentWebview() {
  return {
    onDragDropEvent(handler: EventCallback<DragDropEvent>): Promise<UnlistenFn> {
      return listen<DragDropEvent>(DRAG_DROP_EVENT, handler);
    },
  };
}

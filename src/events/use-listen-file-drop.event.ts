import { getCurrentWebview } from "@tauri-apps/api/webview";
import { onCleanup, onMount } from "solid-js";

interface FileDropHandlers {
  onHover: (hovering: boolean) => void;
  onDrop: (paths: string[]) => void;
}

// Tauri intercepts OS file drops, so HTML drag events never fire for files.
// The webview reports them instead.
export const useListenFileDrop = ({ onHover, onDrop }: FileDropHandlers) => {
  let unlistenRef: Promise<() => void>;
  onMount(() => {
    unlistenRef = getCurrentWebview().onDragDropEvent((event) => {
      const payload = event.payload;
      if (payload.type === "enter") onHover(true);
      else if (payload.type === "drop") {
        onHover(false);
        onDrop(payload.paths);
      } else if (payload.type === "leave") onHover(false);
    });
  });
  onCleanup(() => {
    unlistenRef?.then((unlisten) => unlisten());
  });
};

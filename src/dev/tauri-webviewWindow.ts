// Mimics WebviewWindow with a browser popup, so the render window can be previewed in dev:ui
export class WebviewWindow {
  constructor(label: string, options: { url?: string } = {}) {
    window.open(options.url, label, "popup,width=640,height=720");
  }

  once(event: string, handler: (event: { payload?: unknown }) => void) {
    if (event === "tauri://created") queueMicrotask(() => handler({}));
  }
}

import { IVideoRenderRequest } from "@/types";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";

export const RENDER_WINDOW_PREFIX = "render-";
const RENDER_VIEW = "render";

/** True when this window was opened to show a render (see `openRenderWindow`). */
export const isRenderWindow = () =>
  new URLSearchParams(window.location.search).get("view") === RENDER_VIEW;

/** Reads the render request the window was opened with. */
export const getRenderRequest = (): IVideoRenderRequest => {
  const params = new URLSearchParams(window.location.search);
  return {
    inputVideo: params.get("inputVideo") ?? "",
    subtitleFile: params.get("subtitleFile") ?? "",
    outputVideo: params.get("outputVideo") ?? "",
  };
};

/**
 * Opens a new render window, which starts the render itself once it is ready.
 * Each render gets its own window, so several renders can run at the same time.
 */
export const openRenderWindow = async (
  request: IVideoRenderRequest,
): Promise<void> => {
  const params = new URLSearchParams({
    view: RENDER_VIEW,
    inputVideo: request.inputVideo,
    subtitleFile: request.subtitleFile,
    outputVideo: request.outputVideo,
  });
  const window = new WebviewWindow(`${RENDER_WINDOW_PREFIX}${crypto.randomUUID()}`, {
    url: `index.html?${params.toString()}`,
    title: "Rendering",
    width: 640,
    height: 720,
    minWidth: 360,
    center: true,
  });

  await new Promise<void>((resolve, reject) => {
    window.once("tauri://created", () => resolve());
    window.once("tauri://error", (event) => reject(event.payload));
  });
};

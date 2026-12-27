import { INVOKE_OUTPUT_PREVIEW_EVENT } from "@/config/events.config";
import { buildRenderInfo } from "@/events/build-render-info";
import { invoke } from "@tauri-apps/api/core";

/** Renders a short clip with the current encoder and audio options and resolves to its path. */
export const useInvokeOutputPreviewEvent = () => {
  return (inputVideo: string, subtitleFile: string) =>
    invoke<string>(INVOKE_OUTPUT_PREVIEW_EVENT, {
      renderInfo: buildRenderInfo(inputVideo, subtitleFile),
    });
};

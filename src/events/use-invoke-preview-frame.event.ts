import { INVOKE_PREVIEW_FRAME_EVENT } from "@/config/events.config";
import { buildRenderInfo } from "@/events/build-render-info";
import { invoke } from "@tauri-apps/api/core";

export const useInvokePreviewFrameEvent = () => {
  return (inputVideo: string, subtitleFile: string, timeSeconds: number) =>
    invoke<string>(INVOKE_PREVIEW_FRAME_EVENT, {
      renderInfo: buildRenderInfo(inputVideo, subtitleFile),
      timeSeconds,
    });
};

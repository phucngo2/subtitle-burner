import {
  INVOKE_RENDER_EVENT,
  INVOKE_RENDER_EVENT_WITHOUT_SUBTITLES,
} from "@/config/events.config";
import { buildRenderInfo } from "@/events/build-render-info";
import { IVideoRenderRequest } from "@/types";
import { generateVideoOutputPath } from "@/utils";
import { invoke } from "@tauri-apps/api/core";

export const useInvokeRenderEvent = () => {
  return (request: IVideoRenderRequest) => {
    const renderEvent = Boolean(request.subtitleFile)
      ? INVOKE_RENDER_EVENT
      : INVOKE_RENDER_EVENT_WITHOUT_SUBTITLES;
    invoke(renderEvent, {
      renderInfo: buildRenderInfo(
        request.inputVideo,
        request.subtitleFile,
        generateVideoOutputPath(request.inputVideo, request.outputVideo),
      ),
    });
  };
};

import { INVOKE_SUBTITLE_ENCODING_EVENT } from "@/config/events.config";
import { invoke } from "@tauri-apps/api/core";

export const useInvokeSubtitleEncodingEvent = () => {
  return (subtitlesFile: string) =>
    invoke<string>(INVOKE_SUBTITLE_ENCODING_EVENT, {
      subtitlesFile,
    });
};

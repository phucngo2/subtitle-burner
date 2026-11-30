import { INVOKE_FFMPEG_VERSION_EVENT } from "@/config/events.config";
import { invoke } from "@tauri-apps/api/core";

export const useInvokeFFmpegVersionEvent = () => {
  return () => {
    return invoke<string | null>(INVOKE_FFMPEG_VERSION_EVENT);
  };
};

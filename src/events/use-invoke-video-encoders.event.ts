import { INVOKE_VIDEO_ENCODERS_EVENT } from "@/config/events.config";
import { invoke } from "@tauri-apps/api/core";

export const useInvokeVideoEncodersEvent = () => {
  return () => invoke<string[]>(INVOKE_VIDEO_ENCODERS_EVENT);
};

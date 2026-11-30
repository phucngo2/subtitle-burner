import { invoke } from "@tauri-apps/api/core";

export const useInvokeFFmpegUninstallEvent = () => {
  return () => {
    return invoke("uninstall_ffmpeg");
  };
};

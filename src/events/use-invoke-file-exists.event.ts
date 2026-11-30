import { INVOKE_FILE_EXISTS_EVENT } from "@/config/events.config";
import { invoke } from "@tauri-apps/api/core";

export const useInvokeFileExistsEvent = () => {
  return async (path: string) => {
    try {
      return await invoke<boolean>(INVOKE_FILE_EXISTS_EVENT, {
        filePath: path,
      });
    } catch (err) {
      // If the check itself fails, behave as before and let the render proceed
      console.error("Failed to check if the output file exists:", err);
      return false;
    }
  };
};

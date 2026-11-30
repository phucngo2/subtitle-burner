import { getFolderPath } from "@/utils";
import { openPath } from "@tauri-apps/plugin-opener";
import { createSignal } from "solid-js";

export const useOpenOutputPath = (getPath: () => string | undefined) => {
  const [error, setError] = createSignal("");

  const open = async (target?: string) => {
    if (!target) return;
    setError("");
    try {
      await openPath(target);
    } catch (err) {
      console.error("Failed to open output path:", err);
      setError("Could not open the file or its location.");
    }
  };

  return {
    error,
    clearError: () => setError(""),
    openFile: () => open(getPath()),
    openFileLocation: () => {
      const path = getPath();
      return open(path ? getFolderPath(path) : undefined);
    },
  };
};

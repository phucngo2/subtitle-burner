import { KEY_OVERWRITE_OUTPUT, KEY_THEME } from "@/config/storage.config";

export const AppStorage = {
  setTheme(theme: string) {
    localStorage.setItem(KEY_THEME, theme);
  },
  getTheme() {
    return localStorage.getItem(KEY_THEME);
  },
  setOverwriteOutput(overwrite: boolean) {
    localStorage.setItem(KEY_OVERWRITE_OUTPUT, String(overwrite));
  },
  getOverwriteOutput() {
    return localStorage.getItem(KEY_OVERWRITE_OUTPUT) === "true";
  },
};

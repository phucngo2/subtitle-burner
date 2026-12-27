import { DEFAULT_OUTPUT_NAME_TEMPLATE } from "@/config/output-name.config";
import {
  KEY_ALLOW_FILE_DROP,
  KEY_AUTO_CHECK_UPDATE,
  KEY_OUTPUT_NAME_TEMPLATE,
  KEY_OVERWRITE_OUTPUT,
  KEY_THEME,
} from "@/config/storage.config";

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
  setAllowFileDrop(allow: boolean) {
    localStorage.setItem(KEY_ALLOW_FILE_DROP, String(allow));
  },
  // On by default, so only an explicit "false" turns it off
  getAllowFileDrop() {
    return localStorage.getItem(KEY_ALLOW_FILE_DROP) !== "false";
  },
  setAutoCheckUpdate(enabled: boolean) {
    localStorage.setItem(KEY_AUTO_CHECK_UPDATE, String(enabled));
  },
  // Off by default, so only an explicit "true" turns it on
  getAutoCheckUpdate() {
    return localStorage.getItem(KEY_AUTO_CHECK_UPDATE) === "true";
  },
  setOutputNameTemplate(template: string) {
    localStorage.setItem(KEY_OUTPUT_NAME_TEMPLATE, template);
  },
  getOutputNameTemplate() {
    return (
      localStorage.getItem(KEY_OUTPUT_NAME_TEMPLATE) ||
      DEFAULT_OUTPUT_NAME_TEMPLATE
    );
  },
};

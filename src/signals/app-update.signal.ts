import {
  APP_UPDATE_PROGRESS_EVENT,
  INVOKE_CHECK_APP_UPDATE,
  INVOKE_INSTALL_APP_UPDATE,
} from "@/config/events.config";
import { AppStorage } from "@/utils";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { createSignal } from "solid-js";

export interface AppUpdateInfo {
  version: string;
  current_version: string;
}

export interface AppUpdateProgress {
  downloaded: number;
  total: number | null;
}

const [autoCheckUpdate, _setAutoCheckUpdate] = createSignal(
  AppStorage.getAutoCheckUpdate(),
);
const [availableUpdate, setAvailableUpdate] = createSignal<AppUpdateInfo | null>(
  null,
);
const [checkingUpdate, setCheckingUpdate] = createSignal(false);
const [updateChecked, setUpdateChecked] = createSignal(false);
const [updateError, setUpdateError] = createSignal("");
const [installingUpdate, setInstallingUpdate] = createSignal(false);
const [updateProgress, setUpdateProgress] = createSignal<AppUpdateProgress | null>(
  null,
);

// Shows the red badge on the settings button only while auto check is on
const updateBadgeVisible = () => autoCheckUpdate() && availableUpdate() !== null;

listen<AppUpdateProgress>(APP_UPDATE_PROGRESS_EVENT, (event) =>
  setUpdateProgress(event.payload),
);

// Auto checks fail silently; manual checks surface the error in Settings
async function checkForUpdate({ silent = false } = {}) {
  if (checkingUpdate()) return;
  setCheckingUpdate(true);
  if (!silent) setUpdateError("");
  try {
    setAvailableUpdate(
      await invoke<AppUpdateInfo | null>(INVOKE_CHECK_APP_UPDATE),
    );
    setUpdateChecked(true);
  } catch (error) {
    if (!silent) setUpdateError(String(error));
  } finally {
    setCheckingUpdate(false);
  }
}

// On success the backend restarts the app, so the finally block only matters on failure
async function installUpdate() {
  setInstallingUpdate(true);
  setUpdateError("");
  setUpdateProgress(null);
  try {
    await invoke(INVOKE_INSTALL_APP_UPDATE);
  } catch (error) {
    setUpdateError(String(error));
  } finally {
    setInstallingUpdate(false);
  }
}

// Turning auto check on also checks right away
function setAutoCheckUpdate(enabled: boolean) {
  AppStorage.setAutoCheckUpdate(enabled);
  _setAutoCheckUpdate(enabled);
  if (enabled) checkForUpdate({ silent: true });
}

export {
  autoCheckUpdate,
  availableUpdate,
  checkForUpdate,
  checkingUpdate,
  installUpdate,
  installingUpdate,
  setAutoCheckUpdate,
  updateBadgeVisible,
  updateChecked,
  updateError,
  updateProgress,
};

import { DEFAULT_OUTPUT_NAME_TEMPLATE } from "@/config/output-name.config";
import { Toggle } from "@/components/Toggle";
import { FFmpegVersion } from "@/components/FFmpegVersion";
import { ThemeController } from "@/components/ThemeController";
import { allowFileDrop, setAllowFileDrop } from "@/signals/allow-file-drop.signal";
import {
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
} from "@/signals/app-update.signal";
import { outputNameTemplate, setOutputNameTemplate } from "@/signals/output-name-template.signal";
import { overwriteOutput, setOverwriteOutput } from "@/signals/overwrite.signal";
import {
  settingsOpen,
  setSettingsOpen,
} from "@/signals/settings-dialog.signal";
import { getVersion } from "@tauri-apps/api/app";
import {
  CogIcon,
  DownloadIcon,
  FilmIcon,
  PaletteIcon,
  RefreshCwIcon,
  ReplaceIcon,
  SaveIcon,
  XIcon,
} from "lucide-solid";
import {
  Component,
  createEffect,
  createSignal,
  createUniqueId,
  For,
  onMount,
  Show,
} from "solid-js";

type SettingsTab = "render" | "theme" | "updates";

const TABS: { id: SettingsTab; label: string; icon: Component<{ size?: number }> }[] = [
  { id: "render", label: "Render", icon: FilmIcon },
  { id: "theme", label: "Theme", icon: PaletteIcon },
  { id: "updates", label: "Updates", icon: RefreshCwIcon },
];

export const SettingsDialog: Component<{}> = () => {
  let dialogRef!: HTMLDialogElement;
  const titleId = createUniqueId();
  const templateId = createUniqueId();
  const [appVersion, setAppVersion] = createSignal("");
  const [activeTab, setActiveTab] = createSignal<SettingsTab>("render");

  onMount(() => {
    getVersion().then(setAppVersion);
  });

  // Undefined when the server sent no size, which renders an indeterminate bar
  const progressPercent = () => {
    const progress = updateProgress();
    return progress?.total
      ? Math.round((progress.downloaded / progress.total) * 100)
      : undefined;
  };

  createEffect(() => {
    if (settingsOpen() && !dialogRef.open) {
      dialogRef.showModal();
    } else if (!settingsOpen() && dialogRef.open) {
      dialogRef.close();
    }
  });

  return (
    <dialog
      ref={dialogRef}
      class="modal"
      aria-labelledby={titleId}
      // Native Esc closes the dialog; onClose keeps the signal in sync with it
      onClose={() => setSettingsOpen(false)}
    >
      <div class="modal-box flex flex-col w-full max-w-xl max-h-[85dvh] overflow-hidden p-0">
        <div class="flex flex-col gap-6 shrink-0 px-6 pt-6">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span class="text-primary flex shrink-0">
                <CogIcon size={24} />
              </span>
              <h2 id={titleId} class="text-lg font-bold">
                Settings
              </h2>
            </div>
            <button
              type="button"
              class="btn btn-soft btn-circle btn-sm"
              aria-label="Close settings"
              onClick={() => setSettingsOpen(false)}
            >
              <XIcon size={16} />
            </button>
          </div>

          <div role="tablist" class="tabs tabs-box w-full">
            <For each={TABS}>
              {(tab) => (
                <button
                  type="button"
                  role="tab"
                  class="tab flex-1 gap-2"
                  classList={{ "tab-active": activeTab() === tab.id }}
                  aria-selected={activeTab() === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  <Show when={tab.id === "updates" && updateBadgeVisible()}>
                    <span
                      class="size-2 rounded-full bg-error"
                      aria-label="Update available"
                    />
                  </Show>
                </button>
              )}
            </For>
          </div>
        </div>

        <div class="min-h-0 overflow-y-auto">
          <div class="flex flex-col gap-6 px-6 pt-6 pb-6">
          <Show when={activeTab() === "render"}>
            <div class="flex flex-col gap-1">
              <Toggle
                label="Overwrite existing file"
                hint="Skip the confirmation when the output file already exists"
                Icon={<ReplaceIcon size={20} />}
                checked={overwriteOutput()}
                onChange={setOverwriteOutput}
              />
              <Toggle
                label="Allow file drop"
                hint="Drop a video and subtitle file anywhere in the window to fill the form"
                Icon={<DownloadIcon size={20} />}
                checked={allowFileDrop()}
                onChange={setAllowFileDrop}
              />
              <div class="w-full flex flex-col gap-2 py-2">
                <div class="flex items-center gap-3 min-w-0">
                  <SaveIcon size={20} />
                  <div class="flex flex-col min-w-0">
                    <label for={templateId} class="field-label">
                      Output file name template
                    </label>
                    <span class="field-hint">
                      Use {"{name}"} for the input file name, e.g. {"{name}"}
                      _subtitled
                    </span>
                  </div>
                </div>
                <input
                  id={templateId}
                  type="text"
                  class="input w-full"
                  value={outputNameTemplate()}
                  placeholder={DEFAULT_OUTPUT_NAME_TEMPLATE}
                  onChange={(e) =>
                    setOutputNameTemplate(
                      e.currentTarget.value.replace(/[\\/]/g, "").trim(),
                    )
                  }
                />
              </div>
            </div>
          </Show>

          <Show when={activeTab() === "theme"}>
            <ThemeController />
          </Show>

          <Show when={activeTab() === "updates"}>
            <div class="flex flex-col gap-4">
              <FFmpegVersion />
              <div class="flex items-center justify-between gap-4">
                <div class="flex flex-col gap-0.5">
                  <span class="field-label">App version</span>
                  <span class="field-hint">
                    <Show
                      when={!checkingUpdate()}
                      fallback="Checking for updates..."
                    >
                      <Show
                        when={availableUpdate()}
                        fallback={
                          updateChecked()
                            ? "You're up to date"
                            : "Not checked yet"
                        }
                      >
                        {(update) => (
                          <span class="font-medium text-primary">
                            {`Version ${update().version} is available`}
                          </span>
                        )}
                      </Show>
                    </Show>
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <Show when={appVersion()}>
                    <span class="badge badge-sm tabular">v{appVersion()}</span>
                  </Show>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline"
                    disabled={checkingUpdate() || installingUpdate()}
                    onClick={() => checkForUpdate()}
                  >
                    <Show
                      when={checkingUpdate()}
                      fallback={<RefreshCwIcon size={14} />}
                    >
                      <span class="loading loading-spinner loading-xs" />
                    </Show>
                    Check
                  </button>
                </div>
              </div>
              <Toggle
                label="Check for updates automatically"
                hint="Checks on startup and shows a badge on the settings button when a new version is available"
                Icon={<RefreshCwIcon size={20} />}
                checked={autoCheckUpdate()}
                onChange={setAutoCheckUpdate}
              />
              <Show when={availableUpdate()}>
                <div class="flex flex-col gap-3">
                  <Show when={installingUpdate()}>
                    <Show
                      when={progressPercent() !== undefined}
                      fallback={
                        <progress class="progress progress-primary w-full" />
                      }
                    >
                      <progress
                        class="progress progress-primary w-full"
                        value={progressPercent()}
                        max={100}
                      />
                    </Show>
                  </Show>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm self-end"
                    disabled={installingUpdate()}
                    onClick={() => installUpdate()}
                  >
                    <DownloadIcon size={14} />
                    {installingUpdate()
                      ? "Installing..."
                      : "Download and install"}
                  </button>
                </div>
              </Show>
              <Show when={updateError()}>
                <p class="text-sm text-error break-words">{updateError()}</p>
              </Show>
            </div>
          </Show>
          </div>
        </div>
      </div>
      <div
        class="modal-backdrop"
        aria-hidden="true"
        onClick={() => setSettingsOpen(false)}
      />
    </dialog>
  );
};

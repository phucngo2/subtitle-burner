import { Header } from "@/components";
import { FFmpegMessage } from "@/components/FFmpegMessage";
import { FFmpegVersion } from "@/components/FFmpegVersion";
import { ThemeController } from "@/components/ThemeController";
import { getVersion } from "@tauri-apps/api/app";
import { Component, createSignal, onMount, Show } from "solid-js";

const Settings: Component<{}> = () => {
  const [activeTab, setActiveTab] = createSignal<"settings" | "theme">(
    "settings",
  );
  const [appVersion, setAppVersion] = createSignal("");
  onMount(() => {
    getVersion().then(setAppVersion);
  });

  return (
    <div class="flex flex-col items-center gap-8 w-full">
      <Header title="⚙️ Settings ⚙️" />
      <div class="flex flex-col items-center gap-4 w-full">
        <div class="glass-card flex flex-col w-full gap-5 p-8">
          <div role="tablist" class="tabs tabs-box">
            <button
              role="tab"
              class="tab flex-1"
              classList={{ "tab-active": activeTab() === "settings" }}
              onClick={() => setActiveTab("settings")}
            >
              Settings
            </button>
            <button
              role="tab"
              class="tab flex-1"
              classList={{ "tab-active": activeTab() === "theme" }}
              onClick={() => setActiveTab("theme")}
            >
              Theme
            </button>
          </div>
          <Show when={activeTab() === "settings"}>
            <FFmpegVersion />
            <Show when={appVersion()}>
              <div class="flex w-full items-center justify-center mt-6">
                <span class="badge badge-sm tabular">v{appVersion()}</span>
              </div>
            </Show>
          </Show>
          <Show when={activeTab() === "theme"}>
            <ThemeController />
          </Show>
        </div>
        <FFmpegMessage />
      </div>
    </div>
  );
};

export default Settings;

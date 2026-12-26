import { Header } from "@/components";
import { FFmpegMessage } from "@/components/FFmpegMessage";
import { FFmpegVersion } from "@/components/FFmpegVersion";
import { getVersion } from "@tauri-apps/api/app";
import { CogIcon } from "lucide-solid";
import { Component, createSignal, onMount, Show } from "solid-js";

const Settings: Component<{}> = () => {
  const [appVersion, setAppVersion] = createSignal("");
  onMount(() => {
    getVersion().then(setAppVersion);
  });

  return (
    <div class="flex flex-col items-center gap-8 w-full">
      <Header title="Settings" icon={<CogIcon size={24} />} />
      <div class="flex flex-col items-center gap-4 w-full">
        <div class="surface-card flex flex-col w-full gap-5 p-8">
          <FFmpegVersion />
          <Show when={appVersion()}>
            <div class="flex w-full items-center justify-center mt-6">
              <span class="badge badge-sm tabular">v{appVersion()}</span>
            </div>
          </Show>
        </div>
        <FFmpegMessage />
      </div>
    </div>
  );
};

export default Settings;

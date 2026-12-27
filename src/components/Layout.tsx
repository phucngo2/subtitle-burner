import { RENDERING_PATH } from "@/config/routes.config";
import { SettingsDialog } from "@/components/SettingsDialog";
import {
  autoCheckUpdate,
  checkForUpdate,
  updateBadgeVisible,
} from "@/signals/app-update.signal";
import { setSettingsOpen } from "@/signals/settings-dialog.signal";
import { useLocation } from "@solidjs/router";
import { CogIcon } from "lucide-solid";
import { Component, JSXElement, lazy, onMount, Show } from "solid-js";

const PreviewControls =
  import.meta.env.DEV && import.meta.env.MODE === "ui"
    ? lazy(() => import("@/dev/PreviewControls"))
    : () => null;

interface Props {
  children?: JSXElement;
}

const Layout: Component<Props> = (props) => {
  const location = useLocation();

  onMount(() => {
    if (autoCheckUpdate()) checkForUpdate({ silent: true });
  });

  return (
    <div class="w-dvw h-dvh min-w-[360px] flex flex-col items-center">
      <PreviewControls />
      {/* Hidden during rendering so settings can't change FFmpeg mid-render */}
      <Show when={location.pathname !== RENDERING_PATH}>
        <button
          type="button"
          class="btn btn-soft btn-circle fixed top-4 right-4 z-10"
          aria-label="Open settings"
          title="Settings"
          onClick={() => setSettingsOpen(true)}
        >
          <CogIcon size={20} />
          <Show when={updateBadgeVisible()}>
            <span
              class="absolute top-px right-px size-2 rounded-full bg-error"
              aria-label="Update available"
            />
          </Show>
        </button>
      </Show>
      <div class="app-layout page-enter p-8">{props.children}</div>
      <SettingsDialog />
    </div>
  );
};

export default Layout;

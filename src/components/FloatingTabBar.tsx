import { HOME_PATH, SETTINGS_PATH } from "@/config/routes.config";
import { useLocation, useNavigate } from "@solidjs/router";
import { CogIcon, HomeIcon } from "lucide-solid";
import { Component, For, Show } from "solid-js";

const TABS = [
  { path: HOME_PATH, label: "Home", Icon: HomeIcon },
  { path: SETTINGS_PATH, label: "Settings", Icon: CogIcon },
];

export const FloatingTabBar: Component<{}> = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isVisible = () => TABS.some((tab) => tab.path === location.pathname);

  return (
    <Show when={isVisible()}>
      <nav class="floating-tabs" aria-label="Main navigation">
        <For each={TABS}>
          {(tab) => (
            <button
              type="button"
              class="floating-tab"
              aria-current={location.pathname === tab.path ? "page" : undefined}
              onClick={() => navigate(tab.path)}
            >
              <tab.Icon size={18} />
              <span>{tab.label}</span>
            </button>
          )}
        </For>
      </nav>
    </Show>
  );
};

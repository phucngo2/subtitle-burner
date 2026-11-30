import {
  ERROR_PATH,
  HOME_PATH,
  SETTINGS_PATH,
  SUCCESS_PATH,
  THEME_PATH,
} from "@/config/routes.config";
import { useLocation, useNavigate } from "@solidjs/router";
import { CogIcon, HomeIcon, PaletteIcon } from "lucide-solid";
import { Component, For, Show } from "solid-js";

const TABS = [
  { path: HOME_PATH, label: "Home", Icon: HomeIcon },
  { path: THEME_PATH, label: "Theme", Icon: PaletteIcon },
  { path: SETTINGS_PATH, label: "Settings", Icon: CogIcon },
];

// Result screens keep the bar so the user can navigate away, but have no active tab
const VISIBLE_PATHS = [...TABS.map((tab) => tab.path), SUCCESS_PATH, ERROR_PATH];

export const FloatingTabBar: Component<{}> = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isVisible = () => VISIBLE_PATHS.includes(location.pathname);

  return (
    <Show when={isVisible()}>
      <nav class="floating-bar floating-tabs" aria-label="Main navigation">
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

import { THEMES } from "@/config/themes.config";
import { appTheme, setAppTheme } from "@/signals";
import { capitalizeFirstLetter } from "@/utils";
import { Component, For } from "solid-js";

export const ThemeController: Component<{}> = () => {
  return (
    <div class="w-full flex flex-col gap-3">
      <span class="field-label">Appearance</span>
      <div class="grid grid-cols-4 gap-3 max-h-80 overflow-y-auto p-1">
        <For each={THEMES}>
          {(theme) => (
            <button
              type="button"
              class="theme-swatch flex flex-col items-center gap-1.5 cursor-pointer rounded-box"
              aria-pressed={appTheme() === theme}
              onClick={() => setAppTheme(theme)}
            >
              <div
                data-theme={theme}
                class="w-full rounded-box bg-base-100 p-2 flex flex-col gap-1.5 border-2 transition-all hover:scale-105"
                classList={{
                  "border-base-content": appTheme() === theme,
                  "border-base-content/20": appTheme() !== theme,
                }}
              >
                <div class="h-1.5 w-3/4 rounded-full bg-base-content/30" />
                <div class="flex gap-1">
                  <span class="size-3 rounded-full bg-primary" />
                  <span class="size-3 rounded-full bg-secondary" />
                  <span class="size-3 rounded-full bg-accent" />
                  <span class="size-3 rounded-full bg-neutral" />
                </div>
              </div>
              <span
                class="text-xs"
                classList={{ "font-bold": appTheme() === theme }}
              >
                {capitalizeFirstLetter(theme)}
              </span>
            </button>
          )}
        </For>
      </div>
    </div>
  );
};

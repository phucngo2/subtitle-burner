import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";

const previewModule = (name: string) =>
  decodeURIComponent(new URL(`./src/dev/tauri-${name}.ts`, import.meta.url).pathname)
    .replace(/^\/(?=[A-Za-z]:\/)/, "");

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [solid(), tailwindcss()],
  resolve: {
    tsconfigPaths: true,
    alias:
      command === "serve" && mode === "ui"
        ? [
            {
              find: /^@tauri-apps\/api$/,
              replacement: previewModule("core"),
            },
            ...["event", "dialog", "app", "shell"].map((module) => ({
              find: `@tauri-apps/api/${module}`,
              replacement: previewModule(module),
            })),
          ]
        : [],
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: mode === "ui" && command === "serve" ? 1421 : 1420,
    strictPort: mode !== "ui" || command !== "serve",
    watch: {
      // 3. tell vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
}));

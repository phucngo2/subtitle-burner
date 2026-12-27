import {
  ERROR_PATH,
  HOME_PATH,
  RENDERING_PATH,
  SUCCESS_PATH,
} from "@/config/routes.config";
import {
  FFMPEG_STATE,
  ffmpegState,
  setFFmpegDownloadedMb,
  setFFmpegDownloadProgress,
  setFFmpegState,
  setFFmpegTotalMb,
  setFFmpegVersion,
} from "@/signals/ffmpeg-info.signal";
import { DEV_AUTO_FILL_EVENT } from "@/config/events.config";
import { THEMES } from "@/config/themes.config";
import { IVideoRenderRequest } from "@/types";
import { appTheme, setAppTheme } from "@/signals";
import { capitalizeFirstLetter } from "@/utils";
import { useLocation, useNavigate } from "@solidjs/router";
import { WandSparklesIcon } from "lucide-solid";
import { For } from "solid-js";
import {
  cancelPreviewRender,
  PREVIEW_OUTPUT,
  PREVIEW_VERSION,
  previewProgress,
  setOutputExists,
  setRenderOutcome,
  setUpdateScenario,
  updateScenario,
} from "./tauri-core";
import { emitPreview } from "./tauri-event";
import { DRAG_DROP_EVENT } from "./tauri-webview";

const AUTO_FILL_VALUES: IVideoRenderRequest = {
  inputVideo: "C:\\Preview\\video.mp4",
  subtitleFile: "C:\\Preview\\subtitles.srt",
  outputVideo: "demo_output",
};
const DROP_PREVIEW_VIDEO = "C:\\Preview\\dropped-video.mkv";
const DROP_PREVIEW_SUBTITLE = "C:\\Preview\\dropped-subtitles.ass";

export default function PreviewControls() {
  const navigate = useNavigate();
  const location = useLocation();

  const changeScreen = (path: string) => {
    cancelPreviewRender();
    navigate(path, {
      state:
        path === SUCCESS_PATH ? { outputFilePath: PREVIEW_OUTPUT } : undefined,
    });
    if (path === RENDERING_PATH) {
      window.setTimeout(() => previewProgress(3), 300);
    }
  };

  const changeFFmpegState = (state: string) => {
    setFFmpegState(state);
    setFFmpegVersion(state === FFMPEG_STATE.INSTALLED ? PREVIEW_VERSION : "");
    setFFmpegDownloadProgress(60);
    setFFmpegDownloadedMb(60);
    setFFmpegTotalMb(100);
  };

  return (
    <aside
      class="w-full p-4 bg-base-200 flex flex-wrap gap-3"
      aria-label="UI preview controls"
    >
      <div class="w-full font-bold">UI preview — simulated backend</div>
      <label class="flex flex-col gap-1">
        Screen
        <select
          class="select select-sm"
          value={location.pathname}
          onChange={(event) => changeScreen(event.currentTarget.value)}
        >
          <option value={HOME_PATH}>Home</option>
          <option value={RENDERING_PATH}>Rendering</option>
          <option value={SUCCESS_PATH}>Success</option>
          <option value={ERROR_PATH}>Error</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        FFmpeg
        <select
          class="select select-sm"
          value={ffmpegState()}
          onChange={(event) => changeFFmpegState(event.currentTarget.value)}
        >
          <option value={FFMPEG_STATE.CHECKING}>Checking</option>
          <option value={FFMPEG_STATE.NOT_INSTALLED}>Not installed</option>
          <option value={FFMPEG_STATE.INSTALLING}>Installing</option>
          <option value={FFMPEG_STATE.UNINSTALLING}>Uninstalling</option>
          <option value={FFMPEG_STATE.INSTALLED}>Installed</option>
          <option value={FFMPEG_STATE.ERROR}>Error</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        Theme
        <select
          class="select select-sm"
          value={appTheme()}
          onChange={(event) => setAppTheme(event.currentTarget.value)}
        >
          <For each={THEMES}>
            {(theme) => (
              <option value={theme}>{capitalizeFirstLetter(theme)}</option>
            )}
          </For>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        Render outcome
        <select
          class="select select-sm"
          onChange={(event) =>
            setRenderOutcome(
              event.currentTarget.value === "error" ? "error" : "success",
            )
          }
        >
          <option value="success">Success</option>
          <option value="error">Error</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        Output file
        <select
          class="select select-sm"
          onChange={(event) =>
            setOutputExists(event.currentTarget.value === "exists")
          }
        >
          <option value="new">Does not exist</option>
          <option value="exists">Already exists</option>
        </select>
      </label>
      <label class="flex flex-col gap-1">
        Update check
        <select
          class="select select-sm"
          value={updateScenario}
          onChange={(event) =>
            setUpdateScenario(
              event.currentTarget.value as typeof updateScenario,
            )
          }
        >
          <option value="up-to-date">Up to date</option>
          <option value="available">New version available</option>
          <option value="error">Check fails</option>
        </select>
      </label>
      <button
        type="button"
        class="btn btn-sm btn-outline btn-warning self-end"
        disabled={location.pathname !== HOME_PATH}
        title={
          location.pathname === HOME_PATH
            ? undefined
            : "Switch to the Home screen to auto fill the form"
        }
        onClick={() =>
          window.dispatchEvent(
            new CustomEvent(DEV_AUTO_FILL_EVENT, { detail: AUTO_FILL_VALUES }),
          )
        }
      >
        <WandSparklesIcon size={14} />
        Auto fill form
      </button>
      <button
        type="button"
        class="btn btn-sm btn-outline self-end"
        disabled={location.pathname !== HOME_PATH}
        title={
          location.pathname === HOME_PATH
            ? undefined
            : "Switch to the Home screen to simulate a file drop"
        }
        onClick={() =>
          emitPreview(DRAG_DROP_EVENT, {
            type: "drop",
            paths: [DROP_PREVIEW_VIDEO, DROP_PREVIEW_SUBTITLE],
            position: { x: 0, y: 0 },
          })
        }
      >
        Simulate file drop
      </button>
    </aside>
  );
}

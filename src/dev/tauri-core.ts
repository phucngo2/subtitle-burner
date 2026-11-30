import {
  FFMPEG_DOWNLOAD_PROGRESS_EVENT,
  FFMPEG_DOWNLOAD_SUCCESS_EVENT,
  FFMPEG_UNINSTALL_SUCCESS_EVENT,
  INVOKE_FFMPEG_DOWNLOAD_EVENT,
  INVOKE_CANCEL_RENDER_EVENT,
  INVOKE_FFMPEG_VERSION_EVENT,
  INVOKE_FILE_EXISTS_EVENT,
  INVOKE_OPEN_FILE_EVENT,
  INVOKE_RENDER_EVENT,
  INVOKE_RENDER_EVENT_WITHOUT_SUBTITLES,
  RENDER_CANCELLED_EVENT,
  RENDER_ERROR_EVENT,
  RENDER_SUCCESS_EVENT,
  RENDERING_EVENT,
} from "@/config/events.config";
import { emitPreview } from "./tauri-event";

export const PREVIEW_VERSION = "ffmpeg preview";
export const PREVIEW_OUTPUT = "C:\\Preview\\output.mp4";
export let renderOutcome: "success" | "error" = "success";
export let outputExists = false;
let renderTimer: number | undefined;

export function cancelPreviewRender() {
  window.clearInterval(renderTimer);
  renderTimer = undefined;
}

export function setOutputExists(exists: boolean) {
  outputExists = exists;
}

export function setRenderOutcome(outcome: "success" | "error") {
  renderOutcome = outcome;
}

export function previewProgress(step: number) {
  emitPreview(RENDERING_EVENT, {
    bitrate_kbps: 2400,
    fps: 30,
    frame: step * 150,
    size_kb: step * 1500,
    speed: 1.2,
    time: `00:00:${String(step * 5).padStart(2, "0")}`,
    percent: Math.min(100, step * 20),
  });
}

export async function invoke(command: string, args?: Record<string, unknown>) {
  switch (command) {
    case INVOKE_FFMPEG_VERSION_EVENT:
      return PREVIEW_VERSION;
    case INVOKE_FFMPEG_DOWNLOAD_EVENT: {
      let step = 0;
      const timer = window.setInterval(() => {
        step += 1;
        emitPreview(FFMPEG_DOWNLOAD_PROGRESS_EVENT, {
          percent: step * 20,
          downloaded_mb: step * 20,
          total_mb: 100,
        });
        if (step === 5) {
          window.clearInterval(timer);
          emitPreview(FFMPEG_DOWNLOAD_SUCCESS_EVENT, null);
        }
      }, 500);
      return;
    }
    case "uninstall_ffmpeg":
      window.setTimeout(
        () => emitPreview(FFMPEG_UNINSTALL_SUCCESS_EVENT, null),
        500,
      );
      return;
    case INVOKE_RENDER_EVENT:
    case INVOKE_RENDER_EVENT_WITHOUT_SUBTITLES: {
      cancelPreviewRender();
      const outcome = renderOutcome;
      const renderInfo = args?.renderInfo;
      const output =
        typeof renderInfo === "object" &&
        renderInfo !== null &&
        "output_video" in renderInfo &&
        typeof renderInfo.output_video === "string"
          ? renderInfo.output_video
          : PREVIEW_OUTPUT;
      let step = 0;
      renderTimer = window.setInterval(() => {
        step += 1;
        previewProgress(step);
        if (step === 5) {
          cancelPreviewRender();
          emitPreview(
            outcome === "success" ? RENDER_SUCCESS_EVENT : RENDER_ERROR_EVENT,
            output,
          );
        }
      }, 600);
      return;
    }
    case INVOKE_CANCEL_RENDER_EVENT:
      cancelPreviewRender();
      // Simulates ffmpeg exiting and the partial file being deleted
      window.setTimeout(() => emitPreview(RENDER_CANCELLED_EVENT, null), 1500);
      return true;
    case INVOKE_FILE_EXISTS_EVENT:
      return outputExists;
    case INVOKE_OPEN_FILE_EVENT:
      window.alert(
        `UI preview: no file was opened.\n${String(args?.filePath ?? "")}`,
      );
      return;
    default:
      throw new Error(`UI preview does not implement Tauri command: ${command}`);
  }
}

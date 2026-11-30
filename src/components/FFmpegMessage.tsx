import {
  FFMPEG_STATE,
  ffmpegState,
  ffmpegDownloadProgress,
  ffmpegDownloadedMb,
  ffmpegTotalMb,
} from "@/signals/ffmpeg-info.signal";
import { Component, Match, Switch } from "solid-js";

export const FFmpegMessage: Component<{}> = () => {
  return (
    <div class="w-full flex justify-center text-center" role="status">
      <Switch fallback={<></>}>
        <Match when={ffmpegState() == FFMPEG_STATE.NOT_INSTALLED}>
          <div class="status-pill">
            <div class="flex flex-col items-center gap-0.5">
              <div class="flex items-center gap-3">
                <span class="status status-warning" aria-hidden="true"></span>
                <span>🥲 FFmpeg is not installed! 😥</span>
              </div>
              <div class="field-hint">
                Please go to the Settings to install FFmpeg!
              </div>
            </div>
          </div>
        </Match>
        <Match when={ffmpegState() == FFMPEG_STATE.ERROR}>
          <div class="status-pill">
            <span class="status status-error" aria-hidden="true"></span>
            <div>😵 FFmpeg failed to install! 😨</div>
          </div>
        </Match>
        <Match when={ffmpegState() == FFMPEG_STATE.INSTALLING}>
          <div class="status-pill status-pill-block">
            <div class="flex items-center justify-center gap-3 tabular">
              <span
                class="status status-info animate-pulse"
                aria-hidden="true"
              ></span>
              <div>
                🤖 Installing... {ffmpegDownloadedMb().toFixed(1)} MB /{" "}
                {ffmpegTotalMb().toFixed(1)} MB 🚀 {ffmpegDownloadProgress()}%
              </div>
            </div>
            <div
              class="progress-track text-secondary"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={ffmpegDownloadProgress()}
            >
              <div
                class="progress-fill"
                style={{ width: `${ffmpegDownloadProgress()}%` }}
              ></div>
            </div>
          </div>
        </Match>
        <Match when={ffmpegState() == FFMPEG_STATE.INSTALLED}>
          <div class="status-pill">
            <span class="status status-success" aria-hidden="true"></span>
            <div>🐱 FFmpeg installed! 😊</div>
          </div>
        </Match>
      </Switch>
    </div>
  );
};

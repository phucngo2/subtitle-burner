import { useInvokeFFmpegDownloadEvent } from "@/events/use-invoke-ffmpeg-download.event";
import { useInvokeFFmpegUninstallEvent } from "@/events/use-invoke-ffmpeg-uninstall.event";
import { useListenFFmpegUninstallResult } from "@/events/use-listen-ffmpeg-uninstall.event";
import {
  FFMPEG_STATE,
  ffmpegState,
  ffmpegVersion,
  setFFmpegState,
  setFFmpegVersion,
  setFFmpegDownloadProgress,
} from "@/signals/ffmpeg-info.signal";
import { CheckIcon, DownloadIcon } from "lucide-solid";
import { Component, Match, Show, Switch } from "solid-js";

export const FFmpegVersion: Component<{}> = () => {
  const invokeDownloadFFmpeg = useInvokeFFmpegDownloadEvent();
  const invokeUninstallFFmpeg = useInvokeFFmpegUninstallEvent();

  useListenFFmpegUninstallResult({
    onSuccess: () => {
      setFFmpegVersion("");
      setFFmpegState(FFMPEG_STATE.NOT_INSTALLED);
    },
    onError: () => {},
  });

  const handleInstall = () => {
    setFFmpegDownloadProgress(0);
    setFFmpegState(FFMPEG_STATE.INSTALLING);
    invokeDownloadFFmpeg();
  };

  //@ts-ignore
  const handleUninstall = () => {
    setFFmpegState(FFMPEG_STATE.UNINSTALLING);
    invokeUninstallFFmpeg();
  };

  return (
    <div class="flex items-center justify-between gap-4">
      <div class="flex flex-col gap-0.5">
        <span class="field-label">FFmpeg</span>
        <Show when={ffmpegState() != FFMPEG_STATE.INSTALLED}>
          <span class="field-hint">
            <Switch fallback="Not installed">
              <Match when={ffmpegState() == FFMPEG_STATE.CHECKING}>Checking...</Match>
              <Match when={ffmpegState() == FFMPEG_STATE.INSTALLING}>Downloading...</Match>
              <Match when={ffmpegState() == FFMPEG_STATE.UNINSTALLING}>Uninstalling...</Match>
            </Switch>
          </span>
        </Show>
      </div>
      <div class="flex items-center gap-2">
        <Show when={ffmpegVersion()}>
          <span class="badge badge-sm tabular">{ffmpegVersion()}</span>
        </Show>
        <Switch
          fallback={
            <button type="button" class="btn btn-sm btn-outline" onClick={handleInstall}>
              <DownloadIcon size={14} />
              Install
            </button>
          }
        >
          <Match when={ffmpegState() == FFMPEG_STATE.CHECKING}>
            <button type="button" class="btn btn-sm btn-outline" disabled>
              <span class="loading loading-spinner loading-xs" />
              Checking
            </button>
          </Match>
          <Match when={ffmpegState() == FFMPEG_STATE.INSTALLING}>
            <button type="button" class="btn btn-sm btn-outline" disabled>
              <span class="loading loading-spinner loading-xs" />
              Installing
            </button>
          </Match>
          <Match when={ffmpegState() == FFMPEG_STATE.UNINSTALLING}>
            <button type="button" class="btn btn-sm btn-soft btn-error" disabled>
              <span class="loading loading-spinner loading-xs" />
              Uninstalling
            </button>
          </Match>
          <Match when={ffmpegState() == FFMPEG_STATE.INSTALLED}>
            <span class="btn btn-sm btn-soft btn-success pointer-events-none" aria-disabled="true">
              <CheckIcon size={14} />
              Installed
            </span>
            {/* <button class="btn btn-error" onClick={handleUninstall}>
              Uninstall
            </button> */}
          </Match>
        </Switch>
      </div>
    </div>
  );
};

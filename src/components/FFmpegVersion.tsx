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
import { TagIcon } from "lucide-solid";
import { Component, Match, Switch } from "solid-js";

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
    <label class="w-full flex flex-col gap-2 py-2">
      {/* Top Label */}
      <div class="text-sm">
        <span>FFmpeg Version</span>
      </div>
      <div class="join">
        {/* Input Component with Icon */}
        <div class="join-item min-w-0 flex-1 input cursor-pointer flex items-center gap-3">
          <TagIcon />
          <input
            type="text"
            class="min-w-0 grow cursor-pointer"
            readonly
            placeholder="FFmpeg not found!"
            value={ffmpegVersion() || "FFmpeg not found!"}
            name="ffmpeg-version"
          />
        </div>

        <Switch
          fallback={
            <button class="join-item btn btn-secondary" onClick={handleInstall}>
              Install
            </button>
          }
        >
          <Match when={ffmpegState() == FFMPEG_STATE.CHECKING}>
            <button class="join-item btn btn-secondary" disabled>
              <span class="loading loading-spinner loading-md"></span>
              Checking
            </button>
          </Match>
          <Match when={ffmpegState() == FFMPEG_STATE.INSTALLING}>
            <button class="join-item btn btn-secondary" disabled>
              <span class="loading loading-spinner loading-md"></span>
              Installing
            </button>
          </Match>
          <Match when={ffmpegState() == FFMPEG_STATE.UNINSTALLING}>
            <button class="join-item btn btn-error" disabled>
              <span class="loading loading-spinner loading-md"></span>
              Uninstalling
            </button>
          </Match>
          <Match when={ffmpegState() == FFMPEG_STATE.INSTALLED}>
            <button class="join-item btn btn-primary">Installed</button>
            {/* <button class="join-item btn btn-error" onClick={handleUninstall}>
              Uninstall
            </button> */}
          </Match>
        </Switch>
      </div>
    </label>
  );
};

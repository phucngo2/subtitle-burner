import {
  ActivityIcon,
  ClapperboardIcon,
  ClockIcon,
  GaugeIcon,
  HardDriveIcon,
  ZapIcon,
} from "lucide-solid";
import { Component, createSignal, For, onCleanup, onMount } from "solid-js";
import { ProgressBar } from "./ProgressBar";
import { useListenRenderingEvent } from "@/events/use-listen-rendering-progress.event";
import { createStore } from "solid-js/store";
import { IVideoRenderProgressInfo } from "@/types";
import {
  formatBitrate,
  formatDuration,
  humanFileSize,
  parseFfmpegTime,
} from "@/utils";

const NO_TIME = "--:--";

export const RenderProgressInfo: Component<{}> = () => {
  const [store, setStore] =
    createStore<IVideoRenderProgressInfo>(storeInitialValue);
  const [elapsed, setElapsed] = createSignal(0);

  useListenRenderingEvent((event) => {
    setStore(event.payload as IVideoRenderProgressInfo);
  });

  onMount(() => {
    setStore(storeInitialValue);
    const startedAt = Date.now();
    const timer = window.setInterval(
      () => setElapsed((Date.now() - startedAt) / 1000),
      1000,
    );
    onCleanup(() => window.clearInterval(timer));
  });

  const percent = () => store.percent ?? undefined;

  // Extrapolates from how long the render has taken so far
  const remaining = () => {
    const done = percent();
    if (done === undefined || done <= 0 || elapsed() < 1) return NO_TIME;
    return `~${formatDuration((elapsed() * (100 - done)) / done)}`;
  };

  const processedTime = () => {
    const seconds = parseFfmpegTime(store.time);
    return seconds === undefined ? NO_TIME : formatDuration(seconds);
  };

  const metrics = () => [
    { label: "FPS", value: store.fps.toLocaleString(), Icon: ActivityIcon },
    { label: "Speed", value: `${store.speed.toFixed(1)}x`, Icon: ZapIcon },
    { label: "Bitrate", value: formatBitrate(store.bitrate_kbps), Icon: GaugeIcon },
    {
      label: "Size",
      value: humanFileSize(store.size_kb * 1000, true),
      Icon: HardDriveIcon,
    },
    { label: "Frames", value: store.frame.toLocaleString(), Icon: ClapperboardIcon },
    { label: "Processed", value: processedTime(), Icon: ClockIcon },
  ];

  return (
    <div class="w-full flex flex-col gap-4">
      <div class="surface-card w-full p-4 flex flex-col gap-3">
        <div class="flex items-baseline justify-between gap-4">
          <h2 class="text-lg font-semibold">Rendering progress</h2>
          <span class="text-2xl font-semibold text-primary tabular">
            {percent() === undefined ? "--" : `${Math.floor(percent()!)}%`}
          </span>
        </div>
        <ProgressBar value={percent()} label="Rendering" />
        <div class="flex justify-between gap-4 text-sm text-base-content/70 tabular">
          <span>Elapsed: {formatDuration(elapsed())}</span>
          <span>Remaining: {remaining()}</span>
        </div>
      </div>

      <div class="w-full grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-6">
        <For each={metrics()}>
          {(metric) => (
            <div class="surface-card p-4 flex flex-col gap-2 min-w-0">
              <div class="flex items-center gap-2 text-sm text-base-content/70">
                <metric.Icon size={16} class="shrink-0" />
                <span class="truncate">{metric.label}</span>
              </div>
              <div
                class="text-lg sm:text-xl font-semibold tabular truncate"
                title={metric.value}
              >
                {metric.value}
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
};

const storeInitialValue = {
  bitrate_kbps: 0,
  fps: 0,
  frame: 0,
  size_kb: 0,
  speed: 0,
  time: "Processing...",
  percent: null,
};

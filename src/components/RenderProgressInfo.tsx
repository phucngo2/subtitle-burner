import {
  ActivityIcon,
  ClapperboardIcon,
  ClockIcon,
  GaugeIcon,
  HardDriveIcon,
  ZapIcon,
} from "lucide-solid";
import { Component, onMount } from "solid-js";
import { InfoItem } from "./InfoItem";
import { useListenRenderingEvent } from "@/events/use-listen-rendering-progress.event";
import { createStore } from "solid-js/store";
import { IVideoRenderProgressInfo } from "@/types";
import { humanFileSize } from "@/utils";

export const RenderProgressInfo: Component<{}> = () => {
  const [store, setStore] =
    createStore<IVideoRenderProgressInfo>(storeInitialValue);

  useListenRenderingEvent((event) => {
    setStore(event.payload as IVideoRenderProgressInfo);
  });

  onMount(() => {
    setStore(storeInitialValue);
  });

  return (
    <div class="flex flex-col w-full items-center gap-3.5">
      <InfoItem title="FPS" value={store.fps} Icon={<ActivityIcon size={20} />} />
      <InfoItem
        title="Speed"
        value={store.speed.toLocaleString()}
        Icon={<ZapIcon size={20} />}
      />
      <InfoItem
        title="BitRate"
        Icon={<GaugeIcon size={20} />}
        value={`${store.bitrate_kbps.toLocaleString()} kbps`}
      />
      <InfoItem
        title="Size"
        Icon={<HardDriveIcon size={20} />}
        value={humanFileSize(store.size_kb * 1000, true)}
      />
      <InfoItem
        title="Frame"
        value={store.frame.toLocaleString()}
        Icon={<ClapperboardIcon size={20} />}
      />
      <InfoItem title="Time" value={store.time} Icon={<ClockIcon size={20} />} />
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
};

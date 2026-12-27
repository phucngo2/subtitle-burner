import { AppStorage } from "@/utils";
import { createSignal } from "solid-js";

const [videoEncoder, _setVideoEncoder] = createSignal(
  AppStorage.getVideoEncoder(),
);
const [audioOption, _setAudioOption] = createSignal(AppStorage.getAudioOption());

function setVideoEncoder(encoder: string) {
  AppStorage.setVideoEncoder(encoder);
  _setVideoEncoder(encoder);
}

function setAudioOption(option: string) {
  AppStorage.setAudioOption(option);
  _setAudioOption(option);
}

export { videoEncoder, setVideoEncoder, audioOption, setAudioOption };

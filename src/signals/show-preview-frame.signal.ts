import { AppStorage } from "@/utils";
import { createSignal } from "solid-js";

const [showPreviewFrame, _setShowPreviewFrame] = createSignal(
  AppStorage.getShowPreviewFrame(),
);

function setShowPreviewFrame(show: boolean) {
  AppStorage.setShowPreviewFrame(show);
  _setShowPreviewFrame(show);
}

export { showPreviewFrame, setShowPreviewFrame };

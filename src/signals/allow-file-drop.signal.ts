import { AppStorage } from "@/utils";
import { createSignal } from "solid-js";

const [allowFileDrop, _setAllowFileDrop] = createSignal(
  AppStorage.getAllowFileDrop(),
);

function setAllowFileDrop(allow: boolean) {
  AppStorage.setAllowFileDrop(allow);
  _setAllowFileDrop(allow);
}

export { allowFileDrop, setAllowFileDrop };

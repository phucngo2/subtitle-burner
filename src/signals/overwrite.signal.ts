import { AppStorage } from "@/utils";
import { createSignal } from "solid-js";

const [overwriteOutput, _setOverwriteOutput] = createSignal(
  AppStorage.getOverwriteOutput(),
);

function setOverwriteOutput(overwrite: boolean) {
  AppStorage.setOverwriteOutput(overwrite);
  _setOverwriteOutput(overwrite);
}

export { overwriteOutput, setOverwriteOutput };

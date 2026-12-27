import { AppStorage } from "@/utils";
import { createSignal } from "solid-js";

const [outputNameTemplate, _setOutputNameTemplate] = createSignal(
  AppStorage.getOutputNameTemplate(),
);

function setOutputNameTemplate(template: string) {
  AppStorage.setOutputNameTemplate(template);
  _setOutputNameTemplate(template);
}

export { outputNameTemplate, setOutputNameTemplate };

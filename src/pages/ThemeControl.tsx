import { Header } from "@/components";
import { ThemeController } from "@/components/ThemeController";
import { PaletteIcon } from "lucide-solid";
import { Component } from "solid-js";

const ThemeControl: Component<{}> = () => {
  return (
    <div class="flex flex-col items-center gap-8 w-full">
      <Header title="Theme" icon={<PaletteIcon size={24} />} />
      <div class="surface-card flex flex-col w-full p-8">
        <ThemeController />
      </div>
    </div>
  );
};

export default ThemeControl;

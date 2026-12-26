import { Header, RenderForm } from "@/components";
import { FFmpegMessage } from "@/components/FFmpegMessage";
import { HomeIcon } from "lucide-solid";
import { Component } from "solid-js";

const Home: Component<{}> = () => {
  return (
    <div class="flex flex-col items-center gap-8 w-full">
      <Header title="Subtitle Burner" icon={<HomeIcon size={24} />} />
      <div class="flex flex-col items-center gap-4 w-full">
        <RenderForm />
        <FFmpegMessage />
      </div>
    </div>
  );
};

export default Home;

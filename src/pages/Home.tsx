import { Header, RenderForm } from "@/components";
import { FFmpegMessage } from "@/components/FFmpegMessage";
import { Component } from "solid-js";

const Home: Component<{}> = () => {
  return (
    <div class="flex flex-col items-center gap-8 w-full">
      <Header title="🔥 Subtitle Burner 🔥" />
      <div class="flex flex-col items-center gap-4 w-full">
        <RenderForm />
        <FFmpegMessage />
      </div>
    </div>
  );
};

export default Home;

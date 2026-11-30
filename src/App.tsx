import { Routes } from "@/components/Router";
import { ScreenLoading } from "@/components/ScreenLoading";
import { ThemeHolder } from "@/components/ThemeHolder";
import { useCheckFFmpegOnMount, useFFmpegDownloadResult } from "@/hooks";
import { Suspense } from "solid-js";
import "./App.css";

function App() {
  useCheckFFmpegOnMount();
  useFFmpegDownloadResult();

  return (
    <>
      <ThemeHolder />
      <Suspense fallback={<ScreenLoading />}>
        <Routes />
      </Suspense>
    </>
  );
}

export default App;

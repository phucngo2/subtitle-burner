import { Routes } from "@/components/Router";
import { ScreenLoading } from "@/components/ScreenLoading";
import { ThemeHolder } from "@/components/ThemeHolder";
import { useCheckFFmpegOnMount, useFFmpegDownloadResult } from "@/hooks";
import { isRenderWindow } from "@/utils/render-window";
import { lazy, Suspense } from "solid-js";
import "./App.css";

const RenderProgress = lazy(() => import("@/pages/RenderProgress"));

// The render window only shows the render; it doesn't check FFmpeg or load the main screens
function RenderWindow() {
  return (
    <div class="w-dvw h-dvh min-w-[360px] flex flex-col items-center">
      <div class="app-layout page-enter p-8">
        <Suspense fallback={<ScreenLoading />}>
          <RenderProgress />
        </Suspense>
      </div>
    </div>
  );
}

function MainWindow() {
  useCheckFFmpegOnMount();
  useFFmpegDownloadResult();

  return (
    <Suspense fallback={<ScreenLoading />}>
      <Routes />
    </Suspense>
  );
}

function App() {
  return (
    <>
      <ThemeHolder />
      {isRenderWindow() ? <RenderWindow /> : <MainWindow />}
    </>
  );
}

export default App;

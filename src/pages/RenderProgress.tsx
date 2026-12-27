import { Header } from "@/components";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PathChip } from "@/components/PathChip";
import { RenderFramePreview } from "@/components/RenderFramePreview";
import {
  initialRenderProgress,
  RenderProgressInfo,
} from "@/components/RenderProgressInfo";
import { WaveDots } from "@/components/WaveDots";
import {
  RENDER_ERROR_EVENT,
  RENDER_SUCCESS_EVENT,
  RENDERING_EVENT,
} from "@/config/events.config";
import { useInvokeCancelRenderEvent } from "@/events/use-invoke-cancel-render.event";
import { useInvokeRenderEvent } from "@/events/use-invoke-render.event";
import { useOpenOutputPath } from "@/hooks";
import { showPreviewFrame } from "@/signals/show-preview-frame.signal";
import { getRenderRequest } from "@/utils/render-window";
import { parseFfmpegTime } from "@/utils";
import { IVideoRenderProgressInfo } from "@/types";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import {
  CircleCheckBigIcon,
  CircleXIcon,
  FileIcon,
  FilmIcon,
  FolderSearch,
  OctagonXIcon,
  XIcon,
} from "lucide-solid";
import {
  Component,
  createSignal,
  onCleanup,
  onMount,
  Show,
} from "solid-js";

type Stage = "rendering" | "success" | "error";

/**
 * Content of the separate render window. It listens for the render events first,
 * then starts the render, so no progress event is missed.
 */
const RenderProgress: Component<{}> = () => {
  const request = getRenderRequest();
  const invokeRenderEvent = useInvokeRenderEvent();
  const invokeCancelRender = useInvokeCancelRenderEvent();

  const [stage, setStage] = createSignal<Stage>("rendering");
  const [progress, setProgress] =
    createSignal<IVideoRenderProgressInfo>(initialRenderProgress);
  const [outputFilePath, setOutputFilePath] = createSignal("");
  const [errorMessage, setErrorMessage] = createSignal("");
  const { error: openError, openFile, openFileLocation } = useOpenOutputPath(
    outputFilePath,
  );

  const [confirmOpen, setConfirmOpen] = createSignal(false);
  const [cancelling, setCancelling] = createSignal(false);
  const [cancelError, setCancelError] = createSignal("");

  const closeWindow = () => getCurrentWindow().close();

  const listeners: Promise<UnlistenFn[]> = Promise.all([
    listen<IVideoRenderProgressInfo>(RENDERING_EVENT, (event) =>
      setProgress(event.payload),
    ),
    listen<string>(RENDER_SUCCESS_EVENT, (event) => {
      setOutputFilePath(event.payload);
      setStage("success");
    }),
    listen<unknown>(RENDER_ERROR_EVENT, (event) => {
      setErrorMessage(typeof event.payload === "string" ? event.payload : "");
      setStage("error");
    }),
  ]);

  onMount(() => {
    if (!request.inputVideo) {
      setErrorMessage("No video was selected for rendering.");
      setStage("error");
      return;
    }
    listeners.then(() => invokeRenderEvent(request));
  });

  onCleanup(() => {
    listeners.then((unlisten) => unlisten.forEach((fn) => fn()));
  });

  const openConfirm = () => {
    setCancelError("");
    setConfirmOpen(true);
  };

  const handleConfirmCancel = async () => {
    setCancelError("");
    setCancelling(true);
    const cancelled = await invokeCancelRender();
    if (cancelled) {
      // The partial output is already deleted, so the window can close
      await closeWindow();
    } else {
      setCancelling(false);
      setCancelError("Could not cancel the rendering. Please try again.");
    }
  };

  return (
    <div class="w-full flex flex-col items-center gap-6">
      <Show when={stage() === "rendering"}>
        <Header title="Rendering" icon={<FilmIcon size={24} />} suffix={<WaveDots />} />
        <RenderProgressInfo progress={progress()} />
        <Show when={showPreviewFrame()}>
          <div class="w-full max-w-3xl">
            <RenderFramePreview
              inputVideo={request.inputVideo}
              subtitleFile={request.subtitleFile}
              seconds={parseFfmpegTime(progress().time)}
              percent={progress().percent}
            />
          </div>
        </Show>
        <button type="button" class="btn btn-soft btn-error" onClick={openConfirm}>
          <CircleXIcon size={16} />
          <span>Cancel Rendering</span>
        </button>
      </Show>
      <Show when={stage() === "success"}>
        <div class="flex flex-col items-center gap-4 surface-card p-8 w-full">
          <CircleCheckBigIcon class="result-icon text-success" size={48} strokeWidth={2} />
          <Header title="Success!" />
          <PathChip path={outputFilePath()} />
        </div>
        <div class="flex flex-wrap justify-center gap-2">
          <button class="btn" onClick={openFileLocation}>
            <FolderSearch />
            <span>File Location</span>
          </button>
          <button class="btn" onClick={openFile}>
            <FileIcon />
            <span>Open File</span>
          </button>
          <button class="btn btn-primary" onClick={closeWindow}>
            <XIcon />
            <span>Close</span>
          </button>
        </div>
        <Show when={openError()}>
          <p class="text-error text-sm" role="alert">
            {openError()}
          </p>
        </Show>
      </Show>
      <Show when={stage() === "error"}>
        <div class="flex flex-col items-center gap-4 surface-card p-8 w-full">
          <CircleXIcon class="result-icon text-error" size={48} strokeWidth={2} />
          <Header title="Failed!" />
          <Show when={errorMessage()}>
            <p class="text-sm text-center text-error break-words" role="alert">
              {errorMessage()}
            </p>
          </Show>
        </div>
        <button class="btn btn-primary" onClick={closeWindow}>
          <XIcon />
          <span>Close</span>
        </button>
      </Show>

      <ConfirmDialog
        open={confirmOpen()}
        title="Cancel rendering?"
        titleClass="text-error"
        Icon={<OctagonXIcon size={24} />}
        description="The rendering will stop and the partially rendered file will be deleted."
        confirmLabel="Yes, cancel"
        cancelLabel="Keep rendering"
        confirmClass="btn-error"
        busy={cancelling()}
        busyLabel="Cancelling..."
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmOpen(false)}
      >
        <Show when={cancelError()}>
          <p class="text-error text-sm" role="alert">
            {cancelError()}
          </p>
        </Show>
      </ConfirmDialog>
    </div>
  );
};

export default RenderProgress;

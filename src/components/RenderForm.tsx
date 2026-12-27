import { Button, FilePicker, Input } from "@/components";
import {
  SUBTITLE_FILE_EXTENSIONS,
  VIDEO_FILE_EXTENSIONS,
} from "@/config/file-extensions.config";
import { DEV_AUTO_FILL_EVENT } from "@/config/events.config";
import { RENDERING_PATH } from "@/config/routes.config";
import { OverwriteDialog } from "@/components/OverwriteDialog";
import { PreviewFramePanel } from "@/components/PreviewFramePanel";
import { useInvokeFileExistsEvent } from "@/events/use-invoke-file-exists.event";
import { useInvokeOpenFileEvent } from "@/events/use-invoke-open-file.event";
import { useInvokeOutputPreviewEvent } from "@/events/use-invoke-output-preview.event";
import { useInvokeRenderEvent } from "@/events/use-invoke-render.event";
import { useInvokeSubtitleEncodingEvent } from "@/events/use-invoke-subtitle-encoding.event";
import { useListenFileDrop } from "@/events/use-listen-file-drop.event";
import { ffmpegVersion } from "@/signals/ffmpeg-info.signal";
import { allowFileDrop } from "@/signals/allow-file-drop.signal";
import { overwriteOutput } from "@/signals/overwrite.signal";
import { outputNameTemplate } from "@/signals/output-name-template.signal";
import { setRenderInputs } from "@/signals/render-inputs.signal";
import { showPreviewFrame } from "@/signals/show-preview-frame.signal";
import { IVideoRenderRequest } from "@/types";
import {
  applyOutputNameTemplate,
  generateVideoExtension,
  generateVideoOutputPath,
  getFileValidator,
} from "@/utils";
import { useNavigate } from "@solidjs/router";
import { createForm } from "@tanstack/solid-form";
import {
  EyeIcon,
  FileTextIcon,
  PaintbrushIcon,
  RocketIcon,
  SaveIcon,
  VideoIcon,
} from "lucide-solid";
import {
  Component,
  createResource,
  createSignal,
  JSX,
  onCleanup,
  onMount,
  Show,
} from "solid-js";

export const RenderForm: Component<{}> = () => {
  const invokeRenderEvent = useInvokeRenderEvent();
  const invokeFileExistsEvent = useInvokeFileExistsEvent();
  const invokeOutputPreview = useInvokeOutputPreviewEvent();
  const invokeOpenFile = useInvokeOpenFileEvent();
  const invokeSubtitleEncoding = useInvokeSubtitleEncodingEvent();
  const navigate = useNavigate();
  const [isDropActive, setIsDropActive] = createSignal(false);
  const [outputPreviewBusy, setOutputPreviewBusy] = createSignal(false);
  const [outputPreviewError, setOutputPreviewError] = createSignal("");

  // Set while waiting for the user to confirm overwriting an existing output file
  const [pendingRequest, setPendingRequest] =
    createSignal<IVideoRenderRequest | null>(null);

  const startRender = (request: IVideoRenderRequest) => {
    setRenderInputs({
      inputVideo: request.inputVideo,
      subtitleFile: request.subtitleFile,
    });
    invokeRenderEvent(request);
    navigate(RENDERING_PATH);
  };

  const form = createForm(() => ({
    defaultValues: {
      inputVideo: "",
      subtitleFile: "",
      outputVideo: "",
    } as IVideoRenderRequest,
    onSubmit: async ({ value }) => {
      if (!overwriteOutput()) {
        const outputPath = generateVideoOutputPath(
          value.inputVideo,
          value.outputVideo,
          outputNameTemplate(),
        );
        if (await invokeFileExistsEvent(outputPath)) {
          setPendingRequest({ ...value });
          return;
        }
      }
      startRender(value);
    },
  }));

  const inputVideo = form.useSelector((state) => state.values.inputVideo);
  const subtitleFile = form.useSelector((state) => state.values.subtitleFile);

  const [subtitleEncoding] = createResource(
    () => subtitleFile() || undefined,
    (path) =>
      invokeSubtitleEncoding(path).catch((err) => {
        console.error("Failed to detect the subtitle encoding:", err);
        return "";
      }),
  );

  const handleOutputPreview = async () => {
    setOutputPreviewBusy(true);
    setOutputPreviewError("");
    try {
      const path = await invokeOutputPreview(inputVideo(), subtitleFile());
      invokeOpenFile(path);
    } catch (err) {
      setOutputPreviewError(String(err));
    } finally {
      setOutputPreviewBusy(false);
    }
  };

  const handleClearAll = () => {
    form.reset();
  };

  // Fills the first dropped video and subtitle file; other files are ignored
  const handleFileDrop = (paths: string[]) => {
    if (!allowFileDrop()) return;
    const matches = (extensions: string[]) =>
      paths.find((path) =>
        extensions.includes(generateVideoExtension(path).toLowerCase()),
      );
    const video = matches(VIDEO_FILE_EXTENSIONS);
    const subtitle = matches(SUBTITLE_FILE_EXTENSIONS);
    if (video) form.setFieldValue("inputVideo", video);
    if (subtitle) form.setFieldValue("subtitleFile", subtitle);
  };

  useListenFileDrop({
    onHover: (hovering) => setIsDropActive(hovering && allowFileDrop()),
    onDrop: handleFileDrop,
  });

  if (import.meta.env.DEV) {
    const handleAutoFill = (event: Event) => {
      const values = (event as CustomEvent<IVideoRenderRequest>).detail;
      (Object.keys(values) as (keyof IVideoRenderRequest)[]).forEach((key) =>
        form.setFieldValue(key, values[key]),
      );
    };
    onMount(() => window.addEventListener(DEV_AUTO_FILL_EVENT, handleAutoFill));
    onCleanup(() =>
      window.removeEventListener(DEV_AUTO_FILL_EVENT, handleAutoFill),
    );
  }

  const handleSubmit: JSX.EventHandler<HTMLFormElement, SubmitEvent> = (e) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  const pendingOutputPath = () => {
    const request = pendingRequest();
    return request
      ? generateVideoOutputPath(
          request.inputVideo,
          request.outputVideo,
          outputNameTemplate(),
        )
      : "";
  };

  const handleConfirmOverwrite = () => {
    const request = pendingRequest();
    setPendingRequest(null);
    if (request) startRender(request);
  };

  const extension = () => {
    const ext = generateVideoExtension(inputVideo());
    return ext ? `.${ext}` : "";
  };

  // Render
  return (
    <form
      onSubmit={handleSubmit}
      class="surface-card flex flex-col w-full gap-0.5 items-center p-8"
      classList={{ "drop-active": isDropActive() }}
    >
      <form.Field
        name="inputVideo"
        validators={getFileValidator({
          fieldName: "Input Video",
          fileExtensions: VIDEO_FILE_EXTENSIONS,
        })}
      >
        {(field) => (
          <FilePicker
            label="Input Video"
            field={field}
            required
            allowedExtensions={VIDEO_FILE_EXTENSIONS}
            Icon={<VideoIcon />}
          />
        )}
      </form.Field>
      <form.Field
        name="subtitleFile"
        validators={getFileValidator({
          fieldName: "Subtitle File",
          fileExtensions: SUBTITLE_FILE_EXTENSIONS,
          isRequired: false,
        })}
      >
        {(field) => (
          <FilePicker
            label="Subtitle File"
            field={field}
            allowedExtensions={SUBTITLE_FILE_EXTENSIONS}
            Icon={<FileTextIcon />}
          />
        )}
      </form.Field>
      <Show when={subtitleEncoding()}>
        {(encoding) => (
          <p class="field-hint w-full pl-1">
            Encoding: {encoding()}
            {encoding() === "UTF-8"
              ? ""
              : " (will be converted to UTF-8 for rendering)"}
          </p>
        )}
      </Show>
      <form.Field name="outputVideo">
        {(field) => (
          <Input
            label="Output Filename"
            field={field}
            Icon={<SaveIcon />}
            badge={extension()}
            placeholder="Enter output file name (Optional)"
            helper={`If left empty, the output file will be "${applyOutputNameTemplate(outputNameTemplate(), "[Input Filename]")}.[Input File Extension]" (template set in Settings)`}
          />
        )}
      </form.Field>
      <Show when={showPreviewFrame()}>
        <div class="w-full mt-3.5">
          <PreviewFramePanel
            inputVideo={inputVideo()}
            subtitleFile={subtitleFile()}
            disabled={!ffmpegVersion()}
          />
        </div>
      </Show>
      <div class="w-full flex flex-row flex-wrap items-center justify-center gap-4 mt-3.5">
        <Button
          type="button"
          onClick={handleClearAll}
          Icon={<PaintbrushIcon />}
        >
          Clear All
        </Button>
        <Button
          type="button"
          onClick={handleOutputPreview}
          Icon={<EyeIcon />}
          disabled={!inputVideo() || !ffmpegVersion() || outputPreviewBusy()}
          title={ffmpegVersion() ? undefined : "Install FFmpeg in Settings first"}
        >
          <Show
            when={outputPreviewBusy()}
            fallback="Output Preview"
          >
            <span class="loading loading-spinner loading-xs" />
            Encoding...
          </Show>
        </Button>
        <Button
          type="submit"
          classList={{
            "btn-primary": true,
          }}
          Icon={<RocketIcon />}
          disabled={!ffmpegVersion()}
          title={ffmpegVersion() ? undefined : "Install FFmpeg in Settings first"}
        >
          Render
        </Button>
      </div>
      <Show when={outputPreviewError()}>
        <p class="text-error text-sm mt-2 break-words" role="alert">
          {outputPreviewError()}
        </p>
      </Show>
      <OverwriteDialog
        open={pendingRequest() !== null}
        filePath={pendingOutputPath()}
        onConfirm={handleConfirmOverwrite}
        onCancel={() => setPendingRequest(null)}
      />
    </form>
  );
};

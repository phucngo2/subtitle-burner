import { useInvokePreviewFrameEvent } from "@/events/use-invoke-preview-frame.event";
import { formatDuration } from "@/utils";
import { Component, createEffect, createSignal, on, Show, untrack } from "solid-js";

interface Props {
  inputVideo: string;
  subtitleFile: string;
  // Position the render has reached, in seconds
  seconds?: number;
  // Overall progress of the render, used to decide when to refresh the frame
  percent?: number | null;
}

// A new frame is shown every time the render moves on by this many percent
const REFRESH_STEP_PERCENT = 5;

/**
 * Shows the frame at the position the render has reached, so it is clear which part of the
 * video is being rendered. Only one frame is generated at a time; if the render moves on while
 * a frame is being generated, the latest position is generated next.
 */
export const RenderFramePreview: Component<Props> = (props) => {
  const invokePreviewFrame = useInvokePreviewFrameEvent();
  const [image, setImage] = createSignal("");
  const [shownAt, setShownAt] = createSignal<number>();
  const [error, setError] = createSignal("");
  let busy = false;
  let queued = false;

  const showFrame = async () => {
    const time = untrack(() => props.seconds);
    if (time === undefined || !props.inputVideo) return;
    if (busy) {
      queued = true;
      return;
    }
    busy = true;
    try {
      const frame = await invokePreviewFrame(props.inputVideo, props.subtitleFile, time);
      setImage(frame);
      setShownAt(time);
      setError("");
    } catch (err) {
      setError(String(err));
    } finally {
      busy = false;
    }
    if (queued) {
      queued = false;
      void showFrame();
    }
  };

  const progressStep = () =>
    props.percent == null ? undefined : Math.floor(props.percent / REFRESH_STEP_PERCENT);

  createEffect(
    on(progressStep, (step) => {
      if (step !== undefined) void showFrame();
    }),
  );

  return (
    <div class="flex flex-col gap-3 rounded-box bg-base-200 p-4">
      <Show
        when={image()}
        fallback={<p class="field-hint text-center">Preview appears once the render starts</p>}
      >
        <img
          src={image()}
          alt="Frame being rendered"
          class="w-full rounded-box bg-base-300"
        />
        <Show when={shownAt() !== undefined}>
          <p class="field-hint text-center">
            Frame at {formatDuration(shownAt() ?? 0)}
          </p>
        </Show>
      </Show>
      <Show when={error()}>
        <p class="text-error text-sm break-words" role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
};

import { Button } from "@/components/Button";
import { useInvokePreviewFrameEvent } from "@/events/use-invoke-preview-frame.event";
import { FilmIcon } from "lucide-solid";
import {
  Component,
  createEffect,
  createSignal,
  onCleanup,
  Show,
} from "solid-js";

interface Props {
  inputVideo: string;
  subtitleFile: string;
  disabled: boolean;
}

// Wait after the last change so typing a time doesn't start a render per keystroke
const REGENERATE_DELAY_MS = 400;

export const PreviewFramePanel: Component<Props> = (props) => {
  const invokePreviewFrame = useInvokePreviewFrameEvent();
  const [seconds, setSeconds] = createSignal(10);
  const [image, setImage] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal("");
  let latestRequest = 0;

  const generate = async () => {
    const time = seconds();
    if (!props.inputVideo || props.disabled) return;
    if (!Number.isFinite(time) || time < 0) {
      setError("Enter a time of 0 seconds or more");
      return;
    }
    const request = ++latestRequest;
    setBusy(true);
    setError("");
    try {
      const frame = await invokePreviewFrame(props.inputVideo, props.subtitleFile, time);
      if (request === latestRequest) setImage(frame);
    } catch (err) {
      if (request === latestRequest) setError(String(err));
    } finally {
      if (request === latestRequest) setBusy(false);
    }
  };

  createEffect(() => {
    // Read every input here so a change to any of them regenerates the frame
    const time = seconds();
    const video = props.inputVideo;
    void props.subtitleFile;
    void props.disabled;
    void time;

    if (!video) {
      latestRequest++;
      setImage("");
      setError("");
      setBusy(false);
      return;
    }
    const timer = setTimeout(generate, REGENERATE_DELAY_MS);
    onCleanup(() => clearTimeout(timer));
  });

  return (
    <div class="flex flex-col gap-3 rounded-box bg-base-200 p-4">
      <div class="flex flex-wrap items-center gap-3">
        <label class="flex items-center gap-2">
          <span class="field-label shrink-0">Time (seconds)</span>
          <input
            type="number"
            min="0"
            step="0.1"
            class="input input-sm w-28"
            value={seconds()}
            onInput={(e) => setSeconds(e.currentTarget.valueAsNumber)}
          />
        </label>
        <Button
          type="button"
          onClick={generate}
          Icon={<FilmIcon />}
          disabled={props.disabled || !props.inputVideo || busy()}
          title={props.disabled ? "Install FFmpeg in Settings first" : undefined}
        >
          {busy() ? "Generating..." : "Refresh Frame"}
        </Button>
      </div>
      <Show when={!props.inputVideo}>
        <p class="field-hint">Choose an input video to see its frame</p>
      </Show>
      <Show when={props.disabled && props.inputVideo}>
        <p class="field-hint">Install FFmpeg in Settings to see the frame</p>
      </Show>
      <Show when={image()}>
        <img
          src={image()}
          alt="Preview frame"
          class="w-full rounded-box bg-base-300"
        />
      </Show>
      <Show when={error()}>
        <p class="text-error text-sm break-words" role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
};

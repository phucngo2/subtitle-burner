import { Header, RenderProgressInfo } from "@/components";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { WaveDots } from "@/components/WaveDots";
import { ERROR_PATH, HOME_PATH, SUCCESS_PATH } from "@/config/routes.config";
import { useInvokeCancelRenderEvent } from "@/events/use-invoke-cancel-render.event";
import { useListenRenderResult } from "@/events/use-listen-render-result.event";
import { useNavigate } from "@solidjs/router";
import { CircleXIcon, FilmIcon, OctagonXIcon } from "lucide-solid";
import { Component, createSignal, Show } from "solid-js";

const RenderProgress: Component<{}> = () => {
  const navigate = useNavigate();
  const invokeCancelRender = useInvokeCancelRenderEvent();

  const [confirmOpen, setConfirmOpen] = createSignal(false);
  const [cancelling, setCancelling] = createSignal(false);
  const [cancelError, setCancelError] = createSignal("");

  useListenRenderResult({
    onSuccess(event) {
      navigate(SUCCESS_PATH, {
        state: {
          outputFilePath: event.payload,
        },
      });
    },
    onError(_) {
      navigate(ERROR_PATH);
    },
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
      // The dialog goes away with the page
      navigate(HOME_PATH);
    } else {
      setCancelling(false);
      setCancelError("Could not cancel the rendering. Please try again.");
    }
  };

  return (
    <div class="flex flex-col items-center gap-8">
      <Header title="Rendering" icon={<FilmIcon size={24} />} suffix={<WaveDots />} />
      <RenderProgressInfo />
      <button type="button" class="btn btn-soft btn-error" onClick={openConfirm}>
        <CircleXIcon size={16} />
        <span>Cancel Rendering</span>
      </button>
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

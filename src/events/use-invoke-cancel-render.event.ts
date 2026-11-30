import {
  INVOKE_CANCEL_RENDER_EVENT,
  RENDER_CANCELLED_EVENT,
} from "@/config/events.config";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

const CANCEL_TIMEOUT_MS = 10_000;

/** Resolves true once the render has been stopped and its partial output cleaned up. */
export const useInvokeCancelRenderEvent = () => {
  return async () => {
    let resolveCancelled!: () => void;
    const cancelled = new Promise<void>((resolve) => {
      resolveCancelled = resolve;
    });
    // Listen before invoking so the event can't be missed
    const unlisten = await listen(RENDER_CANCELLED_EVENT, () =>
      resolveCancelled(),
    );
    let timer: number | undefined;
    try {
      const stopping = await invoke<boolean>(INVOKE_CANCEL_RENDER_EVENT);
      if (stopping) {
        await Promise.race([
          cancelled,
          new Promise<never>((_, reject) => {
            timer = window.setTimeout(
              () => reject(new Error("Timed out waiting for the cancellation")),
              CANCEL_TIMEOUT_MS,
            );
          }),
        ]);
      }
      return true;
    } catch (err) {
      console.error("Failed to cancel the render:", err);
      return false;
    } finally {
      window.clearTimeout(timer);
      unlisten();
    }
  };
};

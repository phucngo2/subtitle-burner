import { Header } from "@/components";
import { HOME_PATH } from "@/config/routes.config";
import { ISuccessState } from "@/types";
import { getFolderPath } from "@/utils";
import { useLocation, useNavigate } from "@solidjs/router";
import { openPath } from "@tauri-apps/plugin-opener";
import {
  CheckIcon,
  CircleCheckBigIcon,
  CopyIcon,
  FileIcon,
  FolderOpenIcon,
  HomeIcon,
} from "lucide-solid";
import { Component, createSignal, onCleanup, Show } from "solid-js";

const Success: Component<{}> = () => {
  const navigate = useNavigate();
  const handleBackToHome = () => {
    navigate(HOME_PATH);
  };

  const { state } = useLocation<ISuccessState>();
  const outputFilePath = state?.outputFilePath;
  const [openError, setOpenError] = createSignal("");

  const openOutputPath = async (path: string) => {
    setOpenError("");
    try {
      await openPath(path);
    } catch (error) {
      console.error("Failed to open output path:", error);
      setOpenError("Could not open the file or its location.");
    }
  };

  const openFileLocation = () => {
    if (outputFilePath) {
      void openOutputPath(getFolderPath(outputFilePath));
    }
  };

  const openFile = () => {
    if (outputFilePath) {
      void openOutputPath(outputFilePath);
    }
  };

  const [copied, setCopied] = createSignal(false);
  let copiedTimer: number | undefined;
  onCleanup(() => clearTimeout(copiedTimer));

  const writeToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Some webviews block the async API; fall back to a temporary selection
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (!ok) throw new Error("copy failed");
    }
  };

  const copyPath = async () => {
    if (!outputFilePath) return;
    try {
      await writeToClipboard(outputFilePath);
      setCopied(true);
      clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div class="w-full flex flex-col items-center gap-8">
      <Header title="🔥 Result 🔥" />
      <div class="w-full flex flex-col items-center">
        <div class="text-success flex flex-col items-center gap-4 glass-card p-8 pb-12 w-full">
          <CircleCheckBigIcon class="result-icon" size={48} strokeWidth={2} />
          <Header title="Success!" plain />
          <Show when={outputFilePath}>
            <div class="path-chip">
              <span class="path-chip-text" title={outputFilePath}>
                <bdi>{outputFilePath}</bdi>
              </span>
              <button
                type="button"
                class="path-copy"
                aria-label={copied() ? "Copied" : "Copy file path"}
                title={copied() ? "Copied!" : "Copy file path"}
                onClick={copyPath}
              >
                <Show when={copied()} fallback={<CopyIcon size={14} />}>
                  <CheckIcon size={14} class="text-success" />
                </Show>
              </button>
            </div>
          </Show>
        </div>
        <div class="relative -mt-5 flex flex-wrap justify-center gap-2">
          <button class="btn btn-floating" onClick={handleBackToHome}>
            <HomeIcon />
            <span>Back to Home</span>
          </button>
          <button class="btn btn-info" onClick={openFileLocation}>
            <FolderOpenIcon />
            <span>Open File Location</span>
          </button>
          <button class="btn btn-secondary" onClick={openFile}>
            <FileIcon />
            <span>Open File</span>
          </button>
        </div>
        <Show when={openError()}>
          <p class="text-error mt-4" role="alert">{openError()}</p>
        </Show>
      </div>
    </div>
  );
};

export default Success;

import { CheckIcon, CopyIcon } from "lucide-solid";
import { Component, createSignal, onCleanup, Show } from "solid-js";

interface Props {
  path: string;
  class?: string;
}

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

export const PathChip: Component<Props> = (props) => {
  const [copied, setCopied] = createSignal(false);
  let copiedTimer: number | undefined;
  onCleanup(() => clearTimeout(copiedTimer));

  const copyPath = async () => {
    try {
      await writeToClipboard(props.path);
      setCopied(true);
      clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div class={`path-chip ${props.class ?? ""}`}>
      <span class="path-chip-text" title={props.path}>
        <bdi>{props.path}</bdi>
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
  );
};

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PathChip } from "@/components/PathChip";
import { useOpenOutputPath } from "@/hooks";
import { FileIcon, FolderSearch, TriangleAlertIcon } from "lucide-solid";
import { Component, createMemo, Show } from "solid-js";

interface Props {
  open: boolean;
  filePath: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const OverwriteDialog: Component<Props> = (props) => {
  // The parent clears filePath as soon as the dialog starts closing; keep showing the last
  // path so the content doesn't collapse during the closing transition.
  const displayPath = createMemo<string>((prev) => props.filePath || prev, "");

  const { error, clearError, openFile, openFileLocation } =
    useOpenOutputPath(displayPath);

  return (
    <ConfirmDialog
      open={props.open}
      title="File already exists"
      titleClass="text-warning"
      Icon={<TriangleAlertIcon size={24} />}
      description="The output file below already exists. Do you want to overwrite it?"
      confirmLabel="Overwrite"
      confirmClass="btn-error"
      onOpen={clearError}
      onConfirm={props.onConfirm}
      onCancel={props.onCancel}
    >
      <div class="flex flex-wrap gap-2 sm:flex-nowrap">
        <div class="w-full min-w-0 sm:flex-1">
          <PathChip path={displayPath()} class="w-full" />
        </div>

        <button
          type="button"
          class="btn btn-sm btn-info min-w-0 flex-1 sm:flex-none"
          onClick={openFileLocation}
        >
          <FolderSearch size={16} class="shrink-0" />
          <span class="truncate">File Location</span>
        </button>

        <button
          type="button"
          class="btn btn-sm btn-secondary min-w-0 flex-1 sm:flex-none"
          onClick={openFile}
        >
          <FileIcon size={16} class="shrink-0" />
          <span class="truncate">Open File</span>
        </button>
      </div>
      <Show when={error()}>
        <p class="text-error text-sm" role="alert">
          {error()}
        </p>
      </Show>
    </ConfirmDialog>
  );
};

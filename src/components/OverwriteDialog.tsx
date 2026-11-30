import { PathChip } from "@/components/PathChip";
import { useOpenOutputPath } from "@/hooks";
import { FileIcon, FolderOpenIcon, TriangleAlertIcon } from "lucide-solid";
import { Component, createEffect, createMemo, Show } from "solid-js";

interface Props {
  open: boolean;
  filePath: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const OverwriteDialog: Component<Props> = (props) => {
  let dialogRef!: HTMLDialogElement;

  // The parent clears filePath as soon as the dialog starts closing; keep showing the last
  // path so the content doesn't collapse during the closing transition.
  const displayPath = createMemo<string>((prev) => props.filePath || prev, "");

  const { error, clearError, openFile, openFileLocation } = useOpenOutputPath(
    displayPath,
  );

  createEffect(() => {
    if (props.open && !dialogRef.open) {
      clearError();
      dialogRef.showModal();
    } else if (!props.open && dialogRef.open) {
      dialogRef.close();
    }
  });

  return (
    <dialog
      ref={dialogRef}
      class="modal"
      aria-labelledby="overwrite-dialog-title"
      // Esc: keep the dialog controlled by props.open instead of letting the browser close it
      onCancel={(e) => {
        e.preventDefault();
        props.onCancel();
      }}
    >
      <div class="modal-box flex flex-col gap-4">
        <div class="flex items-center gap-3 text-warning">
          <TriangleAlertIcon size={24} />
          <h3 id="overwrite-dialog-title" class="text-lg font-bold">
            File already exists
          </h3>
        </div>
        <p class="text-sm">
          The output file below already exists. Do you want to overwrite it?
        </p>
        <PathChip path={displayPath()} class="self-start" />
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-sm btn-info"
            onClick={openFileLocation}
          >
            <FolderOpenIcon size={16} />
            <span>Open File Location</span>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-secondary"
            onClick={openFile}
          >
            <FileIcon size={16} />
            <span>Open File</span>
          </button>
        </div>
        <Show when={error()}>
          <p class="text-error text-sm" role="alert">
            {error()}
          </p>
        </Show>
        <div class="modal-action mt-0">
          <button type="button" class="btn" autofocus onClick={props.onCancel}>
            Cancel
          </button>
          <button type="button" class="btn btn-error" onClick={props.onConfirm}>
            Overwrite
          </button>
        </div>
      </div>
      <div class="modal-backdrop" aria-hidden="true" onClick={props.onCancel} />
    </dialog>
  );
};

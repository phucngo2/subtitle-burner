import { TriangleAlertIcon } from "lucide-solid";
import { Component, createEffect } from "solid-js";

interface Props {
  open: boolean;
  filePath: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const OverwriteDialog: Component<Props> = (props) => {
  let dialogRef!: HTMLDialogElement;

  createEffect(() => {
    if (props.open && !dialogRef.open) {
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
        <div class="path-chip self-start">
          <span class="path-chip-text pr-2" title={props.filePath}>
            <bdi>{props.filePath}</bdi>
          </span>
        </div>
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

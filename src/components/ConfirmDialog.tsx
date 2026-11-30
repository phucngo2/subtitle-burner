import { Component, createEffect, createUniqueId, JSXElement } from "solid-js";

interface Props {
  open: boolean;
  title: string;
  Icon?: JSXElement;
  /** Tailwind text color class for the header, e.g. "text-warning" */
  titleClass?: string;
  description?: string;
  children?: JSXElement;
  confirmLabel: string;
  cancelLabel?: string;
  confirmClass?: string;
  busy?: boolean;
  busyLabel?: string;
  onOpen?: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: Component<Props> = (props) => {
  let dialogRef!: HTMLDialogElement;
  const titleId = createUniqueId();

  createEffect(() => {
    if (props.open && !dialogRef.open) {
      props.onOpen?.();
      dialogRef.showModal();
    } else if (!props.open && dialogRef.open) {
      dialogRef.close();
    }
  });

  const cancel = () => {
    if (!props.busy) props.onCancel();
  };

  return (
    <dialog
      ref={dialogRef}
      class="modal"
      aria-labelledby={titleId}
      // Esc: keep the dialog controlled by props.open instead of letting the browser close it
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
    >
      <div class="modal-box flex flex-col gap-4">
        <div class={`flex items-center gap-3 ${props.titleClass ?? ""}`}>
          {props.Icon}
          <h3 id={titleId} class="text-lg font-bold">
            {props.title}
          </h3>
        </div>
        {props.description && <p class="text-sm">{props.description}</p>}
        {props.children}
        <div class="modal-action mt-0">
          <button
            type="button"
            class="btn"
            autofocus
            disabled={props.busy}
            onClick={cancel}
          >
            {props.cancelLabel ?? "Cancel"}
          </button>
          <button
            type="button"
            class={`btn ${props.confirmClass ?? "btn-primary"}`}
            disabled={props.busy}
            onClick={props.onConfirm}
          >
            {props.busy && <span class="loading loading-spinner loading-sm" />}
            {props.busy ? (props.busyLabel ?? props.confirmLabel) : props.confirmLabel}
          </button>
        </div>
      </div>
      <div class="modal-backdrop" aria-hidden="true" onClick={cancel} />
    </dialog>
  );
};

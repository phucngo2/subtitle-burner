import { AnyFieldApi } from "@tanstack/solid-form";
import { open } from "@tauri-apps/plugin-dialog";
import { XIcon } from "lucide-solid";
import { Component, JSXElement, Show } from "solid-js";

interface Props {
  label: string;
  field: () => AnyFieldApi;
  allowedExtensions?: string[];
  required?: boolean;
  Icon?: JSXElement;
}

export const FilePicker: Component<Props> = (props) => {
  const handleOpenDialog = async () => {
    let dialogOptions = props.allowedExtensions
      ? {
          filters: [
            {
              extensions: props.allowedExtensions,
              name: "*",
            },
          ],
        }
      : undefined;
    let result = await open(dialogOptions);
    if (typeof result === "string") {
      props.field().handleChange(result);
    }
  };

  const hasError = () =>
    props.field().state.meta.isTouched && props.field().state.meta.errors.length;

  return (
    <label class="w-full flex flex-col gap-2 py-2">
      {/* Top Label */}
      <div class="flex items-center justify-between gap-2 text-sm">
        <span class="field-label">
          <Show when={props.required}>
            <span class="text-error" aria-hidden="true">
              *{" "}
            </span>
          </Show>
          {props.label}
        </span>
        <span class="field-hint">({props.allowedExtensions?.join(", ")})</span>
      </div>

      {/* Input Component with Icon */}
      <div
        class="input w-full cursor-pointer flex items-center gap-3"
        classList={{ "input-invalid": !!hasError() }}
      >
        {props.Icon}
        <input
          type="text"
          class="min-w-0 grow cursor-pointer"
          value={props.field().state.value}
          onClick={(e) => {
            e.preventDefault();
            void handleOpenDialog();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              void handleOpenDialog();
            }
          }}
          readonly
          title={props.field().state.value}
          placeholder="No file chosen"
          name={props.field().name}
        />
        <Show when={props.field().state.value}>
          <button
            type="button"
            class="input-clear"
            aria-label={`Clear ${props.label}`}
            onClick={() => props.field().handleChange("")}
          >
            <XIcon size={16} />
          </button>
        </Show>
      </div>

      {/* Bottom Label - Validation message */}
      <Show when={hasError()}>
        <div class="field-error" role="alert">
          {props.field().state.meta.errors.join(", ")}
        </div>
      </Show>
    </label>
  );
};

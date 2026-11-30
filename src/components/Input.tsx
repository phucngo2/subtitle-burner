import { AnyFieldApi } from "@tanstack/solid-form";
import { XIcon } from "lucide-solid";
import { Component, createUniqueId, JSXElement, Show } from "solid-js";

interface Props {
  label: string;
  field: () => AnyFieldApi;
  allowedExtensions?: string[];
  required?: boolean;
  Icon?: JSXElement;
  placeholder?: string;
  badge?: string;
  helper?: string;
}

export const Input: Component<Props> = (props) => {
  const helperId = createUniqueId();
  let inputRef!: HTMLInputElement;

  const handleClear = () => {
    props.field().handleChange("");
    inputRef.focus();
  };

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
        <Show when={props.allowedExtensions}>
          <span class="field-hint">({props.allowedExtensions?.join(", ")})</span>
        </Show>
      </div>

      {/* Input Component with Icon */}
      <div class="input w-full flex items-center gap-3">
        <span class="shrink-0">{props.Icon}</span>
        <input
          ref={inputRef}
          type="text"
          class="min-w-0 grow"
          value={props.field().state.value}
          placeholder={props.placeholder ?? `Enter ${props.label}`}
          name={props.field().name}
          aria-label={props.label}
          aria-describedby={props.helper ? helperId : undefined}
          onInput={(e) => props.field().handleChange(e.currentTarget.value)}
          onBlur={() => props.field().handleBlur()}
        />
        <Show when={props.field().state.value}>
          <button
            type="button"
            class="input-clear"
            aria-label={`Clear ${props.label}`}
            onClick={handleClear}
          >
            <XIcon size={16} />
          </button>
        </Show>
        <Show when={props.badge}>
          <span class="badge badge-neutral">{props.badge}</span>
        </Show>
      </div>

      <Show when={props.helper}>
        <div id={helperId} class="field-hint">
          {props.helper}
        </div>
      </Show>

      {/* Bottom Label - Validation message */}
      <Show
        when={
          props.field().state.meta.isTouched &&
          props.field().state.meta.errors.length
        }
      >
        <div class="field-error" role="alert">
          {props.field().state.meta.errors.join(", ")}
        </div>
      </Show>
    </label>
  );
};

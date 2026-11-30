import { AnyFieldApi } from "@tanstack/solid-form";
import { Component, JSXElement, Show } from "solid-js";

interface Props {
  label: string;
  field: () => AnyFieldApi;
  allowedExtensions?: string[];
  required?: boolean;
  Icon?: JSXElement;
  placeholder?: string;
  badge?: string;
}

export const Input: Component<Props> = (props) => {
  return (
    <label class="w-full flex flex-col gap-2 py-2">
      {/* Top Label */}
      <div class="flex items-center justify-between gap-2 text-sm">
        <span>
          <Show when={props.required}>
            <span class="text-red-500">* </span>
          </Show>
          {props.label}
        </span>
        <Show when={props.allowedExtensions}>
          <span class="text-xs">
            ({props.allowedExtensions?.join(", ")})
          </span>
        </Show>
      </div>

      {/* Input Component with Icon */}
      <div class="input w-full flex items-center gap-3">
        <span class="shrink-0">{props.Icon}</span>
        <input
          type="text"
          class="min-w-0 grow"
          value={props.field().state.value}
          placeholder={props.placeholder ?? `Enter ${props.label}`}
          name={props.field().name}
          onInput={(e) => props.field().handleChange(e.currentTarget.value)}
          onBlur={() => props.field().handleBlur()}
        />
        <Show when={props.badge}>
          <span class="badge badge-neutral">{props.badge}</span>
        </Show>
      </div>

      {/* Bottom Label - Validation message */}
      <Show
        when={
          props.field().state.meta.isTouched &&
          props.field().state.meta.errors.length
        }
      >
        <div>
          <span class="text-xs text-red-500">
            {props.field().state.meta.errors.join(", ")}
          </span>
        </div>
      </Show>
    </label>
  );
};

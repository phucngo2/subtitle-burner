import { Component, JSXElement, Show } from "solid-js";

interface Props {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  Icon?: JSXElement;
}

export const Toggle: Component<Props> = (props) => {
  return (
    <label class="w-full flex items-center justify-between gap-4 py-2 cursor-pointer">
      <div class="flex items-center gap-3 min-w-0">
        {props.Icon}
        <div class="flex flex-col min-w-0">
          <span class="field-label">{props.label}</span>
          <Show when={props.hint}>
            <span class="field-hint">{props.hint}</span>
          </Show>
        </div>
      </div>
      <input
        type="checkbox"
        role="switch"
        aria-label={props.label}
        class="toggle toggle-primary shrink-0"
        checked={props.checked}
        onChange={(e) => props.onChange(e.currentTarget.checked)}
      />
    </label>
  );
};

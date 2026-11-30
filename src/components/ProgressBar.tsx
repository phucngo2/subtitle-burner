import { Component, Show } from "solid-js";

interface Props {
  /** 0-100. Leave undefined when the total is unknown to show an indeterminate bar. */
  value?: number | null;
  label: string;
  /** Tailwind text color class, the bar fills with the current color */
  colorClass?: string;
}

export const ProgressBar: Component<Props> = (props) => {
  const isDeterminate = () => typeof props.value === "number";
  const percent = () => Math.min(100, Math.max(0, props.value ?? 0));

  return (
    <div
      class={`progress-track ${props.colorClass ?? "text-primary"}`}
      classList={{ "progress-indeterminate": !isDeterminate() }}
      role="progressbar"
      aria-label={props.label}
      aria-busy={!isDeterminate()}
      aria-valuemin={isDeterminate() ? 0 : undefined}
      aria-valuemax={isDeterminate() ? 100 : undefined}
      aria-valuenow={isDeterminate() ? Math.round(percent()) : undefined}
    >
      <Show when={isDeterminate()}>
        <div class="progress-fill" style={{ width: `${percent()}%` }}></div>
      </Show>
    </div>
  );
};

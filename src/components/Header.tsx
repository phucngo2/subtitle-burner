import { Component, JSXElement, Show } from "solid-js";

interface Props {
  title: JSXElement;
  /** Shown before the title */
  icon?: JSXElement;
  /** Rendered after the title (e.g. animated dots) */
  suffix?: JSXElement;
}

export const Header: Component<Props> = (props) => {
  return (
    <h1 class="flex items-center gap-2.5 font-semibold text-2xl tracking-tight">
      <Show when={props.icon}>
        <span class="text-primary flex shrink-0">{props.icon}</span>
      </Show>
      {props.title}
      {props.suffix}
    </h1>
  );
};

import { Component, For, JSXElement } from "solid-js";

interface Props {
  title: JSXElement;
  plain?: boolean;
  /** Rendered after the title, outside the gradient text (e.g. animated dots) */
  suffix?: JSXElement;
}

const EMOJI_REGEX =
  /(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)/u;

// Emojis must stay outside the gradient text, otherwise they render as tinted silhouettes.
const GradientTitle: Component<{ text: string }> = (props) => (
  <For each={props.text.split(EMOJI_REGEX)}>
    {(part, index) =>
      index() % 2 === 1 ? (
        <span>{part}</span>
      ) : (
        <span class="gradient-text">{part}</span>
      )
    }
  </For>
);

export const Header: Component<Props> = (props) => {
  return (
    <h1 class="font-extrabold text-3xl tracking-tight">
      {typeof props.title === "string" && !props.plain ? (
        <GradientTitle text={props.title} />
      ) : (
        props.title
      )}
      {props.suffix}
    </h1>
  );
};

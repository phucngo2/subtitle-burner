import { Component, JSXElement } from "solid-js";

interface Props {
  title: string;
  value: string | number;
  Icon?: JSXElement;
}

export const InfoItem: Component<Props> = (props) => {
  return (
    <div class="glass-card-soft flex flex-row items-center justify-between py-3 px-6 text-base font-semibold w-full">
      <div class="flex items-center gap-3">
        {props.Icon}
        <span>{props.title}</span>
      </div>
      <span class="badge tabular px-5 py-3">{props.value}</span>
    </div>
  );
};

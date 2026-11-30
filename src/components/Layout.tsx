import { Component, JSXElement, lazy } from "solid-js";

const PreviewControls =
  import.meta.env.DEV && import.meta.env.MODE === "ui"
    ? lazy(() => import("@/dev/PreviewControls"))
    : () => null;

interface Props {
  children?: JSXElement;
}

const Layout: Component<Props> = (props) => {
  return (
    <div class="w-screen flex flex-col items-center">
      <PreviewControls />
      <div class="app-layout p-8">{props.children}</div>
    </div>
  );
};

export default Layout;

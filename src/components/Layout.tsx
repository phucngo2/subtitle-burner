import { Component, JSXElement, lazy } from "solid-js";
import { FloatingTabBar } from "./FloatingTabBar";

const PreviewControls =
  import.meta.env.DEV && import.meta.env.MODE === "ui"
    ? lazy(() => import("@/dev/PreviewControls"))
    : () => null;

interface Props {
  children?: JSXElement;
}

const Layout: Component<Props> = (props) => {
  return (
    <div class="w-screen h-screen flex flex-col items-center">
      <PreviewControls />
      <div class="app-layout page-enter p-8">{props.children}</div>
      <FloatingTabBar />
    </div>
  );
};

export default Layout;

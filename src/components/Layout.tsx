import { Component, JSXElement, lazy } from "solid-js";
import { FloatingDock, FloatingDockProvider } from "./FloatingDock";

const PreviewControls =
  import.meta.env.DEV && import.meta.env.MODE === "ui"
    ? lazy(() => import("@/dev/PreviewControls"))
    : () => null;

interface Props {
  children?: JSXElement;
}

const Layout: Component<Props> = (props) => {
  return (
    <FloatingDockProvider>
      <div class="w-dvw h-dvh min-w-[360px] flex flex-col items-center">
        <PreviewControls />
        <div class="app-layout page-enter p-8">{props.children}</div>
        <FloatingDock />
      </div>
    </FloatingDockProvider>
  );
};

export default Layout;

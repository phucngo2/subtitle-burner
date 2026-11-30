import {
  Accessor,
  Component,
  createContext,
  createSignal,
  JSXElement,
  onCleanup,
  onMount,
  useContext,
} from "solid-js";
import { FloatingTabBar } from "./FloatingTabBar";

const DockContext = createContext<{
  actionsSlot: Accessor<HTMLElement | undefined>;
  setActionsSlot: (el: HTMLElement) => void;
}>();

export const FloatingDockProvider: Component<{ children?: JSXElement }> = (
  props,
) => {
  const [actionsSlot, setActionsSlot] = createSignal<HTMLElement>();
  return (
    <DockContext.Provider value={{ actionsSlot, setActionsSlot }}>
      {props.children}
    </DockContext.Provider>
  );
};

/** Fixed bottom area holding the page's floating actions (if any) above the tab bar. */
export const FloatingDock: Component<{}> = () => {
  const context = useContext(DockContext)!;
  let dockRef!: HTMLDivElement;

  // Lets the page content reserve exactly the space the dock covers
  onMount(() => {
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty(
        "--dock-height",
        `${dockRef.getBoundingClientRect().height}px`,
      );
    });
    observer.observe(dockRef);
    onCleanup(() => observer.disconnect());
  });

  return (
    <div ref={dockRef} class="floating-dock">
      <div ref={context.setActionsSlot} class="floating-actions-slot" />
      <FloatingTabBar />
    </div>
  );
};


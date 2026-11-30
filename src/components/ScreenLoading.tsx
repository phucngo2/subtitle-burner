import { Component } from "solid-js";

export const ScreenLoading: Component<{}> = () => {
  return (
    <div class="w-screen h-screen bg-base-100 text-base-content flex items-center justify-center">
      <span class="loading loading-dots loading-md"></span>
    </div>
  );
};

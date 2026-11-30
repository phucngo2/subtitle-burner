import { Header } from "@/components";
import { PathChip } from "@/components/PathChip";
import { HOME_PATH } from "@/config/routes.config";
import { useOpenOutputPath } from "@/hooks";
import { ISuccessState } from "@/types";
import { useLocation, useNavigate } from "@solidjs/router";
import {
  CircleCheckBigIcon,
  FileIcon,
  FolderSearch,
  HomeIcon,
} from "lucide-solid";
import { Component, Show } from "solid-js";

const Success: Component<{}> = () => {
  const navigate = useNavigate();
  const handleBackToHome = () => {
    navigate(HOME_PATH);
  };

  const { state } = useLocation<ISuccessState>();
  const outputFilePath = state?.outputFilePath;
  const {
    error: openError,
    openFile,
    openFileLocation,
  } = useOpenOutputPath(() => outputFilePath);

  return (
    <div class="w-full flex flex-col items-center gap-8">
      <Header title="🔥 Result 🔥" />
      <div class="w-full flex flex-col items-center">
        <div class="text-success flex flex-col items-center gap-4 glass-card p-8 pb-12 w-full">
          <CircleCheckBigIcon class="result-icon" size={48} strokeWidth={2} />
          <Header title="Success!" plain />
          <Show when={outputFilePath}>
            <PathChip path={outputFilePath!} />
          </Show>
        </div>
        <div class="relative -mt-5 flex flex-wrap justify-center gap-2">
          <button class="btn btn-floating" onClick={handleBackToHome}>
            <HomeIcon />
            <span>Home</span>
          </button>
          <button class="btn btn-info" onClick={openFileLocation}>
            <FolderSearch />
            <span>File Location</span>
          </button>
          <button class="btn btn-secondary" onClick={openFile}>
            <FileIcon />
            <span>Open File</span>
          </button>
        </div>
        <Show when={openError()}>
          <p class="text-error mt-4" role="alert">
            {openError()}
          </p>
        </Show>
      </div>
    </div>
  );
};

export default Success;

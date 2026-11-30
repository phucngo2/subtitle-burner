import { Header } from "@/components";
import { HOME_PATH } from "@/config/routes.config";
import { useNavigate } from "@solidjs/router";
import { CircleXIcon, HomeIcon } from "lucide-solid";
import { Component } from "solid-js";

const Error: Component<{}> = () => {
  const navigate = useNavigate();
  const handleBackToHome = () => {
    navigate(HOME_PATH);
  };

  return (
    <div class="flex flex-col items-center gap-8">
      <Header title="😥 Oops... 🍌" />
      <div class="w-full flex flex-col items-center">
        <div class="text-error flex flex-col items-center gap-4 glass-card p-8 pb-12 w-full">
          <CircleXIcon class="result-icon" size={48} strokeWidth={2} />
          <Header title="Failed!" plain />
        </div>
        <button class="btn btn-floating -mt-5 relative" onClick={handleBackToHome}>
          <HomeIcon />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );
};

export default Error;

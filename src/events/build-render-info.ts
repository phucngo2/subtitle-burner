import { videoEncoder, audioOption } from "@/signals/render-options.signal";

/** Payload shared by the render and preview commands. Subtitle paths are escaped on the Rust side. */
export const buildRenderInfo = (
  inputVideo: string,
  subtitleFile: string,
  outputVideo = "",
) => ({
  input_video: inputVideo,
  subtitles_file: subtitleFile,
  output_video: outputVideo,
  video_encoder: videoEncoder(),
  audio_option: audioOption(),
});

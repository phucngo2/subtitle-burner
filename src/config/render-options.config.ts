// Ids must match the allowlists in src-tauri/src/utils/ffmpeg_args.rs
export const VIDEO_ENCODER_OPTIONS = [
  { id: "auto", label: "Container default" },
  { id: "libx264", label: "H.264 (x264, CPU)" },
  { id: "libx265", label: "H.265 (x265, CPU)" },
  { id: "libsvtav1", label: "AV1 (SVT-AV1, CPU)" },
  { id: "h264_videotoolbox", label: "H.264 (VideoToolbox, macOS)" },
  { id: "hevc_videotoolbox", label: "H.265 (VideoToolbox, macOS)" },
  { id: "h264_nvenc", label: "H.264 (NVENC, NVIDIA)" },
  { id: "hevc_nvenc", label: "H.265 (NVENC, NVIDIA)" },
] as const;

export const AUDIO_OPTIONS = [
  { id: "copy", label: "Copy original" },
  { id: "aac-128", label: "AAC 128 kbps" },
  { id: "aac-192", label: "AAC 192 kbps" },
  { id: "opus-128", label: "Opus 128 kbps" },
  { id: "none", label: "No audio" },
] as const;

export const DEFAULT_VIDEO_ENCODER = "auto";
export const DEFAULT_AUDIO_OPTION = "copy";

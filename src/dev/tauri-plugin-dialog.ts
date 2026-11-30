export async function open(options?: { filters?: { extensions: string[] }[] }) {
  const extensions = options?.filters?.[0]?.extensions ?? [];
  const sample = extensions.includes("mp4")
    ? "C:\\Preview\\video.mp4"
    : "C:\\Preview\\subtitles.srt";
  return window.prompt("UI preview: enter a simulated file path", sample);
}

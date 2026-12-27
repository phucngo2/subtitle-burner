import {
  DEFAULT_OUTPUT_NAME_TEMPLATE,
  OUTPUT_NAME_PLACEHOLDER,
} from "@/config/output-name.config";

export const formatSubtitleFilePath = (subtitleFilePath?: string | null) => {
  if (!subtitleFilePath) return "";
  // Example subtitle path: E\\:\\\\test.srt
  return subtitleFilePath.replace(/\\/g, "\\\\").replace(/:/g, "\\:");
};

export const generateVideoExtension = (videoInputPath?: string | null) =>
  videoInputPath ? videoInputPath.split(".").pop() || "" : "";

export const splitFilePath = (filePath: string) => {
  const lastSeparator = Math.max(
    filePath.lastIndexOf("\\"),
    filePath.lastIndexOf("/"),
  );
  // Keeps the trailing separator so the original style (\ or /) is preserved
  const folder = filePath.slice(0, lastSeparator + 1);
  const fileName = filePath.slice(lastSeparator + 1);
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex > 0
    ? {
        folder,
        name: fileName.slice(0, dotIndex),
        extension: fileName.slice(dotIndex + 1),
      }
    : { folder, name: fileName, extension: "" };
};

/** Replaces the {name} placeholder with the input file name. Falls back to the default template when empty. */
export const applyOutputNameTemplate = (template: string, name: string) =>
  (template || DEFAULT_OUTPUT_NAME_TEMPLATE)
    .split(OUTPUT_NAME_PLACEHOLDER)
    .join(name);

export const generateVideoOutputPath = (
  videoInputPath?: string | null,
  videoOutputPath?: string | null,
  outputNameTemplate?: string,
) => {
  if (!videoInputPath) return "";
  const { folder, name, extension } = splitFilePath(videoInputPath);
  const outputName =
    videoOutputPath || applyOutputNameTemplate(outputNameTemplate ?? "", name);
  return `${folder}${outputName}${extension ? `.${extension}` : ""}`;
};

export const getFolderPath = (filePath: string) =>
  splitFilePath(filePath).folder.replace(/[\\/]$/, "");

/**
 * Format bytes as human-readable text.
 *
 * @param bytes Number of bytes.
 * @param si True to use metric (SI) units, aka powers of 1000. False to use
 *           binary (IEC), aka powers of 1024.
 * @param dp Number of decimal places to display.
 *
 * @return Formatted string.
 *
 * https://stackoverflow.com/questions/10420352/converting-file-size-in-bytes-to-human-readable-string
 */
export function humanFileSize(bytes: number, si = false, dp = 1) {
  const thresh = si ? 1000 : 1024;

  if (Math.abs(bytes) < thresh) {
    return bytes + " B";
  }

  const units = si
    ? ["kB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]
    : ["KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"];
  let u = -1;
  const r = 10 ** dp;

  do {
    bytes /= thresh;
    ++u;
  } while (
    Math.round(Math.abs(bytes) * r) / r >= thresh &&
    u < units.length - 1
  );

  return bytes.toFixed(dp) + " " + units[u];
}

export function capitalizeFirstLetter(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Formats seconds as mm:ss, or h:mm:ss when an hour or more. */
export const formatDuration = (totalSeconds: number) => {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${minutes}:${secs}` : `${minutes}:${secs}`;
};

/** Parses ffmpeg's HH:MM:SS.xx timestamp into seconds, or undefined when it isn't one. */
export const parseFfmpegTime = (time: string) => {
  const parts = time.trim().split(":");
  if (parts.length !== 3) return undefined;
  const [hours, minutes, seconds] = parts.map(Number);
  if ([hours, minutes, seconds].some(Number.isNaN)) return undefined;
  return hours * 3600 + minutes * 60 + seconds;
};

export const formatBitrate = (kbps: number) =>
  kbps >= 1000 ? `${(kbps / 1000).toFixed(1)} Mbps` : `${Math.round(kbps)} kbps`;

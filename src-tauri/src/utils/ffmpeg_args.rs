use std::path::Path;
use std::process::{Command, Output};

/// Video encoder ids (also the ffmpeg encoder names) mapped to their quality arguments.
/// Only these ids are accepted from the UI, so arbitrary ffmpeg arguments can't be passed in.
type ArgTable = &'static [(&'static str, &'static [&'static str])];

const VIDEO_ENCODERS: ArgTable = &[
    ("libx264", &["-crf", "23", "-preset", "medium"]),
    ("libx265", &["-crf", "28", "-preset", "medium", "-tag:v", "hvc1"]),
    ("libsvtav1", &["-crf", "30", "-preset", "6"]),
    ("h264_videotoolbox", &["-q:v", "65"]),
    ("hevc_videotoolbox", &["-q:v", "65", "-tag:v", "hvc1"]),
    ("h264_nvenc", &["-rc", "vbr", "-cq", "23"]),
    ("hevc_nvenc", &["-rc", "vbr", "-cq", "28", "-tag:v", "hvc1"]),
];

const AUDIO_OPTIONS: ArgTable = &[
    ("copy", &["-c:a", "copy"]),
    ("aac-128", &["-c:a", "aac", "-b:a", "128k"]),
    ("aac-192", &["-c:a", "aac", "-b:a", "192k"]),
    ("opus-128", &["-c:a", "libopus", "-b:a", "128k"]),
    ("none", &["-an"]),
];

const DEFAULT_VIDEO_ENCODER: &str = "auto";
const DEFAULT_AUDIO_OPTION: &str = "copy";
/// Leaves the video codec to ffmpeg's default for the output container
const AUTO_VIDEO_ENCODER: &str = "auto";

fn lookup(
    table: ArgTable,
    id: Option<&str>,
    default: &str,
    kind: &str,
) -> Result<&'static [&'static str], String> {
    let id = id.filter(|id| !id.is_empty()).unwrap_or(default);
    table
        .iter()
        .find(|(name, _)| *name == id)
        .map(|(_, args)| *args)
        .ok_or_else(|| format!("Unsupported {} option: {}", kind, id))
}

/// Fails when the output container cannot hold the chosen video encoder or audio option.
fn check_container(output_path: &str, video_id: &str, audio_id: &str) -> Result<(), String> {
    let extension = Path::new(output_path)
        .extension()
        .and_then(|ext| ext.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    match extension.as_str() {
        "webm" => {
            if !matches!(video_id, AUTO_VIDEO_ENCODER | "libsvtav1") {
                return Err("WebM supports only Auto or AV1 (SVT-AV1) video. Change the video encoder in Settings.".to_string());
            }
            if matches!(audio_id, "aac-128" | "aac-192") {
                return Err("WebM does not support AAC audio. Choose Copy original, Opus 128 kbps or No audio in Settings.".to_string());
            }
        }
        "mov" => {
            if video_id == "libsvtav1" {
                return Err("MOV does not support AV1 video. Change the video encoder in Settings.".to_string());
            }
            if audio_id == "opus-128" {
                return Err("MOV does not support Opus audio. Change the audio option in Settings.".to_string());
            }
        }
        _ => {}
    }
    Ok(())
}

/// Returns the video and audio ffmpeg arguments for the chosen options and output file.
pub fn encoder_args(
    video_encoder: Option<&str>,
    audio_option: Option<&str>,
    output_path: &str,
) -> Result<Vec<String>, String> {
    let video_id = video_encoder
        .filter(|id| !id.is_empty())
        .unwrap_or(DEFAULT_VIDEO_ENCODER);
    let audio_id = audio_option
        .filter(|id| !id.is_empty())
        .unwrap_or(DEFAULT_AUDIO_OPTION);
    check_container(output_path, video_id, audio_id)?;
    let audio = lookup(AUDIO_OPTIONS, Some(audio_id), DEFAULT_AUDIO_OPTION, "audio")?;

    let mut args = Vec::new();
    if video_id != AUTO_VIDEO_ENCODER {
        let video = lookup(VIDEO_ENCODERS, Some(video_id), DEFAULT_VIDEO_ENCODER, "video encoder")?;
        args.push("-c:v".to_string());
        args.push(video_id.to_string());
        args.extend(video.iter().map(|arg| arg.to_string()));
    }
    args.extend(audio.iter().map(|arg| arg.to_string()));
    Ok(args)
}

/// Lists the video encoders the installed ffmpeg supports, preceded by Auto.
pub fn available_video_encoders() -> Result<Vec<String>, String> {
    let output = ffmpeg_output(&["-hide_banner", "-encoders"])?;
    let listing = String::from_utf8_lossy(&output.stdout);
    // Each encoder line looks like " V....D libx264  H.264 / AVC ...": flags, then name
    let encoders = listing.lines().filter_map(|line| {
        let mut columns = line.split_whitespace();
        let flags = columns.next()?;
        let name = columns.next()?;
        let is_video = flags.starts_with('V');
        (is_video && VIDEO_ENCODERS.iter().any(|(id, _)| *id == name)).then(|| name.to_string())
    });
    Ok(std::iter::once(AUTO_VIDEO_ENCODER.to_string())
        .chain(encoders)
        .collect())
}

/// Runs ffmpeg synchronously and returns its output. Errors carry the last line ffmpeg printed.
pub fn ffmpeg_output(args: &[&str]) -> Result<Output, String> {
    let mut command = Command::new(ffmpeg_sidecar::paths::ffmpeg_path());
    command.args(args);
    #[cfg(target_os = "windows")]
    std::os::windows::process::CommandExt::creation_flags(&mut command, 0x08000000);
    command
        .output()
        .map_err(|err| format!("Failed to start ffmpeg: {}", err))
}

const NO_SUBTITLES_FILTER_MESSAGE: &str =
    "This FFmpeg build has no subtitles filter (it lacks libass). Install an FFmpeg build with libass.";

/// Fails when the installed ffmpeg was built without the `subtitles` filter (libass).
pub fn ensure_subtitles_filter() -> Result<(), String> {
    let output = ffmpeg_output(&["-hide_banner", "-filters"])?;
    let listing = String::from_utf8_lossy(&output.stdout);
    // Each filter line looks like " T.. subtitles  V->V  Render text subtitles...": flags, then name
    let has_filter = listing
        .lines()
        .any(|line| line.split_whitespace().nth(1) == Some("subtitles"));
    if has_filter {
        Ok(())
    } else {
        Err(NO_SUBTITLES_FILTER_MESSAGE.to_string())
    }
}

/// Runs ffmpeg with the given arguments and fails with its last error line when it exits non-zero.
pub fn run_ffmpeg(args: &[String]) -> Result<Output, String> {
    let refs: Vec<&str> = args.iter().map(String::as_str).collect();
    let output = ffmpeg_output(&refs)?;
    if output.status.success() {
        return Ok(output);
    }
    let stderr = String::from_utf8_lossy(&output.stderr);
    // The real cause is printed before the generic "Error opening output files" line
    if stderr.contains("No such filter") {
        return Err(NO_SUBTITLES_FILTER_MESSAGE.to_string());
    }
    let last_line = stderr
        .lines()
        .rev()
        .find(|line| !line.trim().is_empty())
        .unwrap_or("ffmpeg exited with an error");
    Err(last_line.trim().to_string())
}

#[cfg(test)]
mod tests {
    use super::encoder_args;

    #[test]
    fn auto_video_leaves_the_codec_to_ffmpeg() {
        let args = encoder_args(Some("auto"), Some("copy"), "clip.mp4").unwrap();
        assert_eq!(args, vec!["-c:a", "copy"]);
    }

    #[test]
    fn webm_rejects_codecs_it_cannot_hold() {
        assert!(encoder_args(Some("libx264"), Some("copy"), "clip.webm").is_err());
        assert!(encoder_args(Some("auto"), Some("aac-128"), "clip.webm").is_err());
        assert!(encoder_args(Some("libsvtav1"), Some("opus-128"), "clip.webm").is_ok());
    }

    #[test]
    fn mov_rejects_av1_and_opus() {
        assert!(encoder_args(Some("libsvtav1"), Some("copy"), "clip.MOV").is_err());
        assert!(encoder_args(Some("libx264"), Some("opus-128"), "clip.mov").is_err());
    }
}

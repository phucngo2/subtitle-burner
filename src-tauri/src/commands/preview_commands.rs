use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use base64::{engine::general_purpose::STANDARD, Engine as _};

use crate::commands::ffmpeg_commands::build_render_plan;
use crate::models::render_info::RenderInfo;
use crate::utils::ffmpeg_args::run_ffmpeg;
use crate::utils::subtitle_encoding::subtitles_filter;

/// Length of the clip written by the output preview
const OUTPUT_PREVIEW_SECONDS: u32 = 10;

/// Returns one frame at `time_seconds` as a PNG data URL, with the subtitles burned in.
#[tauri::command]
pub async fn preview_frame(render_info: RenderInfo, time_seconds: f64) -> Result<String, String> {
    if !time_seconds.is_finite() || time_seconds < 0.0 {
        return Err("Enter a time of 0 seconds or more".to_string());
    }

    tauri::async_runtime::spawn_blocking(move || {
        let mut args = vec![
            "-hide_banner".to_string(),
            "-loglevel".to_string(),
            "error".to_string(),
            "-i".to_string(),
            render_info.input_video.clone(),
        ];
        // The seek goes after -i so the subtitle timing matches the full render
        let mut temp_subtitle = None;
        if !render_info.subtitles_file.is_empty() {
            let (filter, temp) = subtitles_filter(&render_info.subtitles_file)?;
            args.push("-vf".to_string());
            args.push(filter);
            temp_subtitle = temp;
        }
        args.extend(
            [
                "-ss",
                &time_seconds.to_string(),
                "-frames:v",
                "1",
                "-c:v",
                "png",
                "-f",
                "image2pipe",
                "pipe:1",
            ]
            .map(String::from),
        );

        let output = run_ffmpeg(&args)?;
        drop(temp_subtitle);
        Ok(format!(
            "data:image/png;base64,{}",
            STANDARD.encode(&output.stdout)
        ))
    })
    .await
    .map_err(|err| err.to_string())?
}

/// Renders a short clip with the chosen encoder and audio options and returns its path.
#[tauri::command]
pub async fn render_output_preview(mut render_info: RenderInfo) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let extension = Path::new(&render_info.input_video)
            .extension()
            .and_then(|ext| ext.to_str())
            .unwrap_or("mp4")
            .to_string();
        let millis = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|duration| duration.as_millis())
            .unwrap_or_default();
        let output = std::env::temp_dir().join(format!(
            "subtitle-burner-preview-{}.{}",
            millis, extension
        ));
        render_info.output_video = output.to_string_lossy().into_owned();

        let with_subtitles = !render_info.subtitles_file.is_empty();
        let (args, _temp_subtitle) =
            build_render_plan(&render_info, with_subtitles, Some(OUTPUT_PREVIEW_SECONDS))?;
        run_ffmpeg(&args)?;
        Ok(render_info.output_video)
    })
    .await
    .map_err(|err| err.to_string())?
}

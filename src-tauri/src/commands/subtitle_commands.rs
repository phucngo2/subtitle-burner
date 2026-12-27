use crate::utils::subtitle_encoding::subtitle_encoding_name;

/// Returns the detected encoding label of a subtitle file, such as "UTF-8" or "windows-1252".
#[tauri::command]
pub async fn detect_subtitle_encoding(subtitles_file: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || subtitle_encoding_name(&subtitles_file))
        .await
        .map_err(|err| err.to_string())?
}

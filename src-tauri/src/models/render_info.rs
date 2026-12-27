use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct RenderInfo {
    pub input_video: String,
    #[serde(default)]
    pub subtitles_file: String,
    #[serde(default)]
    pub output_video: String,
    #[serde(default)]
    pub video_encoder: Option<String>,
    #[serde(default)]
    pub audio_option: Option<String>,
}

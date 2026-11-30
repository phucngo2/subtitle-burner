use serde::Serialize;

#[derive(Serialize, Clone)]
pub struct RenderProgress {
    bitrate_kbps: f32,
    fps: f32,
    frame: u32,
    size_kb: u32,
    speed: f32,
    time: String,
    // None when the input duration is unknown, so the UI can fall back to an indeterminate bar
    percent: Option<f32>,
}

impl RenderProgress {
    pub fn new(
        bitrate_kbps: f32,
        fps: f32,
        frame: u32,
        size_kb: u32,
        speed: f32,
        time: String,
        total_secs: f64,
    ) -> Self {
        let percent = if total_secs > 0.0 {
            parse_time_secs(&time).map(|elapsed| ((elapsed / total_secs) * 100.0).clamp(0.0, 100.0) as f32)
        } else {
            None
        };

        Self {
            bitrate_kbps,
            fps,
            frame,
            size_kb,
            speed,
            time,
            percent,
        }
    }
}

/// Parses ffmpeg's `HH:MM:SS.xx` timestamp into seconds.
fn parse_time_secs(time: &str) -> Option<f64> {
    let mut parts = time.trim().split(':');
    let hours: f64 = parts.next()?.parse().ok()?;
    let minutes: f64 = parts.next()?.parse().ok()?;
    let seconds: f64 = parts.next()?.parse().ok()?;
    if parts.next().is_some() {
        return None;
    }
    Some(hours * 3600.0 + minutes * 60.0 + seconds)
}

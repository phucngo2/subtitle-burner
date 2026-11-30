use ffmpeg_sidecar::child::FfmpegChild;
use std::sync::atomic::AtomicBool;
use std::sync::Mutex;

/// Shared between the render thread and `cancel_render`.
#[derive(Default)]
pub struct RenderState {
    /// The running ffmpeg process, so it can be killed from another command.
    pub child: Mutex<Option<FfmpegChild>>,
    /// Set by `cancel_render` so the render thread knows the stop was requested.
    pub cancelled: AtomicBool,
}

use ffmpeg_sidecar::child::FfmpegChild;
use std::collections::HashMap;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex};

/// One render. Shared between its render thread and the commands that stop it.
#[derive(Default)]
pub struct RenderJob {
    /// The file this render writes to, so two renders cannot write the same output.
    pub output: String,
    /// The running ffmpeg process, so it can be killed from another command.
    pub child: Mutex<Option<FfmpegChild>>,
    /// Set when a stop is requested so the render thread knows it was not a failure.
    pub cancelled: AtomicBool,
}

/// The renders in progress, keyed by the label of the window that started them.
#[derive(Default)]
pub struct RenderState {
    jobs: Mutex<HashMap<String, Arc<RenderJob>>>,
}

impl RenderState {
    /// Registers a render for the window. Fails if that window already has one running,
    /// or if any window is already rendering to the same output file.
    pub fn start(&self, label: &str, output: &str) -> Result<Arc<RenderJob>, String> {
        let mut jobs = self.jobs.lock().map_err(|err| err.to_string())?;
        if jobs.contains_key(label) {
            return Err("This window is already rendering.".to_string());
        }
        if jobs.values().any(|job| job.output == output) {
            return Err(format!(
                "Another render is already writing to this output file: {}",
                output
            ));
        }
        let job = Arc::new(RenderJob {
            output: output.to_string(),
            ..Default::default()
        });
        jobs.insert(label.to_string(), job.clone());
        Ok(job)
    }

    pub fn finish(&self, label: &str) {
        if let Ok(mut jobs) = self.jobs.lock() {
            jobs.remove(label);
        }
    }

    pub fn get(&self, label: &str) -> Option<Arc<RenderJob>> {
        self.jobs.lock().ok()?.get(label).cloned()
    }
}

#[cfg(test)]
mod tests {
    use super::RenderState;

    #[test]
    fn rejects_a_second_render_to_the_same_output() {
        let state = RenderState::default();
        let _first = state.start("render-a", "/videos/out.mp4").unwrap();
        assert!(state.start("render-b", "/videos/out.mp4").is_err());
        assert!(state.start("render-b", "/videos/other.mp4").is_ok());
    }

    #[test]
    fn finished_render_frees_its_output() {
        let state = RenderState::default();
        state.start("render-a", "/videos/out.mp4").unwrap();
        state.finish("render-a");
        assert!(state.start("render-b", "/videos/out.mp4").is_ok());
    }
}

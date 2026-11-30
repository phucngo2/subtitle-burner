use std::error::Error;

use tauri::{App, LogicalSize, Manager};

const MAX_WIDTH: f64 = 768.0;
const MAX_HEIGHT: f64 = 1024.0;
const MIN_WIDTH: f64 = 360.0;
const MIN_HEIGHT: f64 = 480.0;
const SCREEN_MARGIN: f64 = 160.0;

pub fn setup_window(app: &mut App) -> Result<(), Box<dyn Error>> {
    let window = app
        .get_webview_window("main")
        .expect("Main window not found");

    if let Some(monitor) = window.current_monitor()? {
        let scale_factor = monitor.scale_factor();

        let screen_width = monitor.size().width as f64 / scale_factor;

        let screen_height = monitor.size().height as f64 / scale_factor;

        let width = (screen_width - SCREEN_MARGIN).min(MAX_WIDTH).max(MIN_WIDTH);

        let height = (screen_height - SCREEN_MARGIN)
            .min(MAX_HEIGHT)
            .max(MIN_HEIGHT);

        window.set_size(LogicalSize::new(width, height))?;
    }

    Ok(())
}

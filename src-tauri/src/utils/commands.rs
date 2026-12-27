use tauri::{Builder, Wry};

use crate::commands;

pub fn register_commands(builder: Builder<Wry>) -> Builder<Wry> {
    builder.invoke_handler(tauri::generate_handler![
        commands::app_commands::exit_app,
        commands::ffmpeg_commands::render,
        commands::ffmpeg_commands::render_without_subtitles,
        commands::ffmpeg_commands::cancel_render,
        commands::ffmpeg_commands::get_ffmpeg_version,
        commands::ffmpeg_commands::download_ffmpeg,
        commands::ffmpeg_commands::uninstall_ffmpeg,
        commands::file_commands::open_file,
        commands::file_commands::file_exists,
        commands::update_commands::check_app_update,
        commands::update_commands::install_app_update
    ])
}

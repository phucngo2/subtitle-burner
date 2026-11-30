// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod models;
mod utils;

fn main() {
    tauri::Builder::default()
        .manage(models::render_state::RenderState::default())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            commands::app_commands::exit_app,
            commands::ffmpeg_commands::render,
            commands::ffmpeg_commands::render_without_subtitles,
            commands::ffmpeg_commands::cancel_render,
            commands::ffmpeg_commands::get_ffmpeg_version,
            commands::ffmpeg_commands::download_ffmpeg,
            commands::ffmpeg_commands::uninstall_ffmpeg,
            commands::file_commands::open_file,
            commands::file_commands::file_exists
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

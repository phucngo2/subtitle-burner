#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod models;
mod utils;

fn main() {
    utils::commands::register_commands(
        tauri::Builder::default()
            .manage(models::render_state::RenderState::default())
            .plugin(tauri_plugin_dialog::init())
            .plugin(tauri_plugin_opener::init())
            .plugin(
                tauri_plugin_updater::Builder::new()
                    .pubkey(commands::update_commands::UPDATER_PUBKEY.unwrap_or_default())
                    .build(),
            )
            .setup(utils::window::setup_window)
            .on_window_event(utils::window::on_window_event),
    )
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

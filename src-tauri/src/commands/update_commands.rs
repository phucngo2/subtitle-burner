use serde::Serialize;
use tauri::{AppHandle, Emitter, Url};
use tauri_plugin_updater::{Update, Updater, UpdaterExt};

use crate::utils::consts::APP_UPDATE_PROGRESS_EVENT;

// Injected by build.rs from the environment or src-tauri/.env
pub const UPDATER_PUBKEY: Option<&str> = option_env!("UPDATER_PUBKEY");
const UPDATER_ENDPOINT: Option<&str> = option_env!("UPDATER_ENDPOINT");

#[derive(Serialize)]
pub struct AppUpdateInfo {
    version: String,
    current_version: String,
    notes: Option<String>,
}

#[derive(Clone, Serialize)]
pub struct AppUpdateProgress {
    downloaded: usize,
    total: Option<u64>,
}

fn build_updater(app: &AppHandle) -> Result<Updater, String> {
    let endpoint = UPDATER_ENDPOINT
        .filter(|value| !value.is_empty())
        .ok_or("Update endpoint is not configured")?;
    if UPDATER_PUBKEY.unwrap_or_default().is_empty() {
        return Err("Update public key is not configured".into());
    }
    let url = Url::parse(endpoint).map_err(|e| e.to_string())?;
    app.updater_builder()
        .endpoints(vec![url])
        .map_err(|e| e.to_string())?
        .build()
        .map_err(|e| e.to_string())
}

fn to_info(update: &Update) -> AppUpdateInfo {
    AppUpdateInfo {
        version: update.version.clone(),
        current_version: update.current_version.clone(),
        notes: update.body.clone(),
    }
}

#[tauri::command]
pub async fn check_app_update(app: AppHandle) -> Result<Option<AppUpdateInfo>, String> {
    let update = build_updater(&app)?
        .check()
        .await
        .map_err(|e| e.to_string())?;
    Ok(update.as_ref().map(to_info))
}

#[tauri::command]
pub async fn install_app_update(app: AppHandle) -> Result<(), String> {
    let update = build_updater(&app)?
        .check()
        .await
        .map_err(|e| e.to_string())?
        .ok_or("No update available")?;

    let progress_app = app.clone();
    let mut downloaded = 0usize;
    update
        .download_and_install(
            move |chunk_length, total| {
                downloaded += chunk_length;
                let _ = progress_app.emit(
                    APP_UPDATE_PROGRESS_EVENT,
                    AppUpdateProgress { downloaded, total },
                );
            },
            || {},
        )
        .await
        .map_err(|e| e.to_string())?;

    app.restart()
}

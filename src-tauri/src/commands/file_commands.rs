#[tauri::command]
pub fn file_exists(file_path: String) -> bool {
    std::path::Path::new(&file_path).exists()
}

#[tauri::command]
pub fn open_file(file_path: String) -> Result<(), String> {
    if let Err(e) = tauri_plugin_opener::open_path(file_path, None::<&str>) {
        return Err(format!("Failed to open file: {}", e));
    }
    Ok(())
}

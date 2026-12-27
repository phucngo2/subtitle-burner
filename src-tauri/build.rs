use std::{env, fs, path::Path};

// Settings baked into the binary at compile time. Keep secrets out of the repo:
// set them as environment variables (CI secrets) or in the git-ignored src-tauri/.env
const BUILD_SETTINGS: [&str; 2] = ["UPDATER_PUBKEY", "UPDATER_ENDPOINT"];

fn main() {
    println!("cargo:rerun-if-changed=.env");
    for key in BUILD_SETTINGS {
        println!("cargo:rerun-if-env-changed={key}");
        if let Some(value) = read_setting(key) {
            println!("cargo:rustc-env={key}={value}");
        }
    }
    tauri_build::build()
}

// Real environment variables win over the .env file
fn read_setting(key: &str) -> Option<String> {
    let value = env::var(key).ok().or_else(|| read_from_env_file(key))?;
    let value = value.trim().to_string();
    (!value.is_empty()).then_some(value)
}

fn read_from_env_file(key: &str) -> Option<String> {
    let manifest_dir = env::var("CARGO_MANIFEST_DIR").ok()?;
    let content = fs::read_to_string(Path::new(&manifest_dir).join(".env")).ok()?;
    content.lines().find_map(|line| {
        let (name, value) = line.split_once('=')?;
        (name.trim() == key).then(|| value.trim().trim_matches('"').to_string())
    })
}

use encoding_rs::{Encoding, UTF_8};
use std::fs;
use std::path::{Path, PathBuf};

/// A temporary file that is deleted when dropped.
pub struct TempFile(PathBuf);

impl TempFile {
    pub fn path(&self) -> &Path {
        &self.0
    }
}

impl Drop for TempFile {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

/// Detects the text encoding from the BOM, then from UTF-8 validity, then from a statistical guess.
pub fn detect_encoding(bytes: &[u8]) -> &'static Encoding {
    if let Some((encoding, _)) = Encoding::for_bom(bytes) {
        return encoding;
    }
    if std::str::from_utf8(bytes).is_ok() {
        return UTF_8;
    }
    let mut detector = chardetng::EncodingDetector::new(chardetng::Iso2022JpDetection::Deny);
    detector.feed(bytes, true);
    detector.guess(None, chardetng::Utf8Detection::Deny)
}

/// Returns a UTF-8 copy of a subtitle file when it isn't UTF-8 already.
/// Returns None when the original file can be used as is.
pub fn prepare_subtitle_file(subtitles_file: &str) -> Result<Option<TempFile>, String> {
    let bytes = fs::read(subtitles_file)
        .map_err(|err| format!("Failed to read the subtitle file: {}", err))?;
    let encoding = detect_encoding(&bytes);
    if encoding == UTF_8 {
        return Ok(None);
    }

    // decode() also strips the BOM of the detected encoding
    let (text, _, _) = encoding.decode(&bytes);
    let file_name = Path::new(subtitles_file)
        .file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_else(|| "subtitles.srt".to_string());
    let path = std::env::temp_dir().join(format!(
        "subtitle-burner-{}-{}",
        std::process::id(),
        file_name
    ));
    fs::write(&path, text.as_bytes())
        .map_err(|err| format!("Failed to convert the subtitle file to UTF-8: {}", err))?;
    Ok(Some(TempFile(path)))
}

/// Escapes a path for use inside ffmpeg's subtitles filter.
fn escape_filter_path(path: &str) -> String {
    path.replace('\\', "\\\\").replace(':', "\\:")
}

/// Builds the `subtitles=` filter for a subtitle file. Non-UTF-8 files are converted first;
/// keep the returned TempFile alive until ffmpeg has finished reading it.
pub fn subtitles_filter(subtitles_file: &str) -> Result<(String, Option<TempFile>), String> {
    let temp = prepare_subtitle_file(subtitles_file)?;
    let source = temp
        .as_ref()
        .map(|file| file.path().to_string_lossy().into_owned())
        .unwrap_or_else(|| subtitles_file.to_string());
    Ok((format!("subtitles='{}'", escape_filter_path(&source)), temp))
}

/// Returns the encoding name of a subtitle file, for example "UTF-8" or "windows-1252".
pub fn subtitle_encoding_name(subtitles_file: &str) -> Result<String, String> {
    let bytes = fs::read(subtitles_file)
        .map_err(|err| format!("Failed to read the subtitle file: {}", err))?;
    Ok(detect_encoding(&bytes).name().to_string())
}

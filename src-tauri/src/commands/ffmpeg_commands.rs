use ffmpeg_sidecar::command::FfmpegCommand;
use ffmpeg_sidecar::event::FfmpegEvent;
use ffmpeg_sidecar::download::{auto_download_with_progress, FfmpegDownloadProgressEvent};
use ffmpeg_sidecar::version::ffmpeg_version;
use std::thread;
use std::fs::File;
use std::io::{Read, Write};
use std::path::Path;
use serde::Serialize;
use std::sync::atomic::Ordering;
use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};

use crate::models::{
    render_info::RenderInfo, render_progress::RenderProgress,
    render_state::{RenderJob, RenderState},
};
use crate::utils::consts;
use crate::utils::ffmpeg_args::{
    available_video_encoders, encoder_args, ensure_subtitles_filter,
};
use crate::utils::subtitle_encoding::{subtitles_filter, TempFile};

#[derive(Serialize, Clone)]
struct DownloadProgress {
    percent: u64,
    downloaded_mb: f64,
    total_mb: f64,
}

/// Tells the render window the render failed. An empty message means the reason is not known.
fn emit_render_failure(app_handle: &AppHandle, label: &str, message: &str) {
    app_handle
        .emit_to(label, consts::RENDERING_ERROR_EVENT, message)
        .unwrap_or_else(|err| {
            eprintln!("Failed to emit render failure event: {}", err);
        });
}

/// Starts a render for the window it was requested from. The window's render is registered
/// until the render thread ends, so that window's cancel and close can stop it.
fn run_render(
    app_handle: AppHandle,
    label: String,
    plan: Result<(Vec<String>, Option<TempFile>), String>,
    output_video: String,
) {
    let job = match app_handle.state::<RenderState>().start(&label, &output_video) {
        Ok(job) => job,
        Err(err) => {
            emit_render_failure(&app_handle, &label, &err);
            return;
        }
    };

    thread::spawn(move || {
        execute_render(&app_handle, &label, &job, plan, output_video);
        app_handle.state::<RenderState>().finish(&label);
    });
}

fn execute_render(
    app_handle: &AppHandle,
    label: &str,
    job: &RenderJob,
    plan: Result<(Vec<String>, Option<TempFile>), String>,
    output_video: String,
) {
    // The temporary subtitle copy (if any) is deleted when this function ends
    let (args, _temp_subtitle) = match plan {
        Ok(plan) => plan,
        Err(err) => {
            eprintln!("Failed to prepare the render: {}", err);
            emit_render_failure(app_handle, label, &err);
            return;
        }
    };

    let mut total_secs: f64 = 0.0;

    let mut child = match FfmpegCommand::new().args(&args).spawn() {
        Ok(child) => child,
        Err(err) => {
            eprintln!("Failed to start ffmpeg: {}", err);
            emit_render_failure(app_handle, label, "");
            return;
        }
    };
    let events = match child.iter() {
        Ok(events) => events,
        Err(err) => {
            eprintln!("Failed to read ffmpeg output: {}", err);
            let _ = child.kill();
            emit_render_failure(app_handle, label, "");
            return;
        }
    };

    // Share the process so the stop commands can kill it while the events are consumed
    *job.child.lock().unwrap() = Some(child);
    // A stop requested before the process was shared could not kill it, so do it now
    if job.cancelled.load(Ordering::SeqCst) {
        if let Some(child) = job.child.lock().unwrap().as_mut() {
            let _ = child.kill();
        }
    }

    let result: Result<(), std::io::Error> = events
        .filter_map(|event| match event {
            FfmpegEvent::ParsedDuration(duration) => {
                // Only the first input's duration is used for the percentage
                if total_secs == 0.0 {
                    total_secs = duration.duration;
                }
                None
            }
            FfmpegEvent::Progress(progress) => Some(RenderProgress::new(
                progress.bitrate_kbps,
                progress.fps,
                progress.frame,
                progress.size_kb,
                progress.speed,
                progress.time,
                total_secs,
            )),
            _ => None,
        })
        .try_for_each(|progress: RenderProgress| {
            app_handle
                .emit_to(label, consts::RENDERING_EVENT, progress)
                .map_err(|err: tauri::Error| {
                    eprintln!("Error emitting rendering event: {}", err);
                    // Return an error to stop iteration
                    std::io::Error::new(std::io::ErrorKind::Other, "Event emission error")
                })
        });

    // Take the process out first so the lock is not held while waiting for it
    let finished_child = job.child.lock().unwrap().take();
    if let Some(mut child) = finished_child {
        if result.is_err() {
            let _ = child.kill();
        }
        let _ = child.wait();
    }

    if job.cancelled.swap(false, Ordering::SeqCst) {
        // The process has exited, so the partial output is no longer locked
        if let Err(err) = std::fs::remove_file(&output_video) {
            if err.kind() != std::io::ErrorKind::NotFound {
                eprintln!("Failed to delete the cancelled render output: {}", err);
            }
        }
        // Lets the UI know the cancellation (including the cleanup) is complete
        app_handle
            .emit_to(label, consts::RENDER_CANCELLED_EVENT, ())
            .unwrap_or_else(|err| {
                eprintln!("Failed to emit render cancelled event: {}", err);
            });
        return;
    }

    if let Err(err) = result {
        eprintln!("Error during rendering: {}", err);
        emit_render_failure(app_handle, label, "");
    } else {
        app_handle
            .emit_to(label, consts::RENDER_SUCCESS_EVENT, output_video)
            .unwrap_or_else(|err| {
                eprintln!("Failed to emit render success event: {}", err);
            });
    }
}

/// Builds the ffmpeg arguments for a render. Non-UTF-8 subtitles are converted to a temporary copy,
/// which the returned TempFile deletes once the render has finished.
pub(crate) fn build_render_plan(
    render_info: &RenderInfo,
    with_subtitles: bool,
    clip_seconds: Option<u32>,
) -> Result<(Vec<String>, Option<TempFile>), String> {
    let mut args = vec![
        "-y".to_string(),
        "-i".to_string(),
        render_info.input_video.clone(),
    ];
    let mut temp_subtitle = None;
    if with_subtitles {
        ensure_subtitles_filter()?;
        let (filter, temp) = subtitles_filter(&render_info.subtitles_file)?;
        args.push("-vf".to_string());
        args.push(filter);
        temp_subtitle = temp;
    }
    args.extend(encoder_args(
        render_info.video_encoder.as_deref(),
        render_info.audio_option.as_deref(),
        &render_info.output_video,
    )?);
    if let Some(seconds) = clip_seconds {
        args.push("-t".to_string());
        args.push(seconds.to_string());
    }
    args.push(render_info.output_video.clone());
    Ok((args, temp_subtitle))
}

#[tauri::command]
pub fn render(render_info: RenderInfo, window: WebviewWindow, app_handle: AppHandle) {
    let plan = build_render_plan(&render_info, true, None);
    run_render(app_handle, window.label().to_string(), plan, render_info.output_video);
}

#[tauri::command]
pub fn render_without_subtitles(
    render_info: RenderInfo,
    window: WebviewWindow,
    app_handle: AppHandle,
) {
    let plan = build_render_plan(&render_info, false, None);
    run_render(app_handle, window.label().to_string(), plan, render_info.output_video);
}

/// Lists the video encoders supported by the installed FFmpeg (see `VIDEO_ENCODERS`).
#[tauri::command]
pub async fn get_video_encoders() -> Result<Vec<String>, String> {
    let encoders = tauri::async_runtime::spawn_blocking(available_video_encoders)
        .await
        .map_err(|err| err.to_string())?;
    encoders
}

/// Stops the render of the window that called it. The render thread deletes the partial output once
/// ffmpeg has exited and then emits `RENDER_CANCELLED_EVENT`. Returns false when there was nothing to cancel.
#[tauri::command]
pub fn cancel_render(window: WebviewWindow, state: State<'_, RenderState>) -> Result<bool, String> {
    stop_render(&state, window.label())
}

/// Kills the ffmpeg process of the render started from the window with this label, if any.
/// Shared by the cancel command and the render window closing.
pub fn stop_render(state: &RenderState, label: &str) -> Result<bool, String> {
    let Some(job) = state.get(label) else {
        return Ok(false);
    };
    job.cancelled.store(true, Ordering::SeqCst);
    let mut guard = job.child.lock().map_err(|err| err.to_string())?;
    match guard.as_mut() {
        Some(child) => {
            if let Err(err) = child.kill() {
                job.cancelled.store(false, Ordering::SeqCst);
                return Err(format!("Failed to stop rendering: {}", err));
            }
            Ok(true)
        }
        // The render thread has not started ffmpeg yet; it stops it as soon as it does
        None => Ok(true),
    }
}

#[tauri::command]
pub fn get_ffmpeg_version() -> Option<String> {
    match ffmpeg_version() {
        Ok(version) => {
            println!("FFmpeg version: {}", version);
            version.into()
        }
        Err(_) => {
            println!("Failed to retrieve version.");
            None.into()
        }
    }
}

fn sidecar_download_ffmpeg_with_progress(app_handle: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    auto_download_with_progress(|event| {
        let progress = match event {
            FfmpegDownloadProgressEvent::Starting => DownloadProgress {
                percent: 0,
                downloaded_mb: 0.0,
                total_mb: 0.0,
            },
            FfmpegDownloadProgressEvent::Downloading { downloaded_bytes, total_bytes } => {
                let percent = if total_bytes > 0 {
                    (downloaded_bytes as f64 / total_bytes as f64 * 99.0) as u64
                } else {
                    0
                };
                DownloadProgress {
                    percent,
                    downloaded_mb: (downloaded_bytes as f64) / 1_048_576.0,
                    total_mb: (total_bytes as f64) / 1_048_576.0,
                }
            }
            FfmpegDownloadProgressEvent::UnpackingArchive => DownloadProgress {
                percent: 99,
                downloaded_mb: 0.0,
                total_mb: 0.0,
            },
            FfmpegDownloadProgressEvent::Done => DownloadProgress {
                percent: 100,
                downloaded_mb: 0.0,
                total_mb: 0.0,
            },
        };

        app_handle
            .emit_to(consts::MAIN_WINDOW, consts::FFMPEG_DOWNLOAD_PROGRESS_EVENT, progress)
            .unwrap_or_else(|err| eprintln!("Failed to emit download progress event: {}", err));
    })?;

    Ok(())
}

#[allow(dead_code)]
fn download_ffmpeg_with_progress(app_handle: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let download_url = ffmpeg_sidecar::download::ffmpeg_download_url()?;
    let destination_dir = ffmpeg_sidecar::paths::sidecar_dir()?;

    std::fs::create_dir_all(&destination_dir)?;

    let filename = Path::new(download_url)
        .file_name()
        .ok_or_else(|| "Failed to get filename")?;
    let archive_path = destination_dir.join(filename);

    let client = reqwest::blocking::Client::builder()
        .build()?;
    let mut response = client.get(download_url)
        .send()
        .map_err(|e| format!("Request failed: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("Request failed with status: {}", response.status()).into());
    }

    let total_size = response.content_length();

    let mut file = File::create(&archive_path)?;
    let mut buffer = [0; 65536];
    let mut downloaded: u64 = 0;
    let mut last_emitted_percent = 0;

    app_handle.emit_to(
        consts::MAIN_WINDOW,
        consts::FFMPEG_DOWNLOAD_PROGRESS_EVENT,
        0,
    ).ok();

    loop {
        let bytes_read = response.read(&mut buffer)?;
        if bytes_read == 0 {
            break;
        }
        file.write_all(&buffer[..bytes_read])?;
        downloaded += bytes_read as u64;

        if let Some(total) = total_size {
            if total > 0 {
                let percent = ((downloaded as f64 / total as f64) * 100.0) as u64;
                if percent > last_emitted_percent {
                    last_emitted_percent = percent;
                    app_handle.emit_to(
                        consts::MAIN_WINDOW,
                        consts::FFMPEG_DOWNLOAD_PROGRESS_EVENT,
                        percent,
                    ).ok();
                }
            }
        }
    }

    file.sync_all()?;

    ffmpeg_sidecar::download::unpack_ffmpeg(&archive_path, &destination_dir)?;

    Ok(())
}

#[tauri::command]
pub fn download_ffmpeg(app_handle: AppHandle) {
    println!("Download FFmpeg...");
    thread::spawn(move || match sidecar_download_ffmpeg_with_progress(&app_handle) {
        Ok(_) => {
            app_handle
                .emit_to(
                    consts::MAIN_WINDOW,
                    consts::FFMPEG_DOWNLOAD_SUCCESS_EVENT,
                    true,
                )
                .unwrap_or_else(|err| {
                    eprintln!("Failed to emit download success event: {}", err);
                });
        }
        Err(err) => {
            eprintln!("FFmpeg failed to install: {}", err);
            app_handle
                .emit_to(
                    consts::MAIN_WINDOW,
                    consts::FFMPEG_DOWNLOAD_FAILED_EVENT,
                    consts::FFMPEG_DOWNLOAD_FAILED_EVENT,
                )
                .unwrap_or_else(|err| {
                    eprintln!("Failed to emit download failed event: {}", err);
                });
        }
    });
}

#[tauri::command]
pub fn uninstall_ffmpeg(app_handle: AppHandle) {
    println!("Uninstall FFmpeg...");
    thread::spawn(move || {
        let result = ffmpeg_sidecar::paths::sidecar_dir()
            .map_err(|e| format!("Failed to locate sidecar dir: {}", e))
            .and_then(|dir| {
                // std::fs::remove_dir_all(&dir)
                //     .map_err(|e| format!("Failed to remove sidecar dir: {}", e))
                // Delete each known binary individually — remove_dir_all can fail
                // on Windows when executables were previously used by the OS.
                #[cfg(target_os = "windows")]
                let binaries = ["ffmpeg.exe", "ffprobe.exe", "ffplay.exe"];
                #[cfg(not(target_os = "windows"))]
                let binaries = ["ffmpeg", "ffprobe", "ffplay"];

                for binary in &binaries {
                    let path = dir.join(binary);
                    if path.exists() {
                        std::fs::remove_file(&path)
                            .map_err(|e| format!("Failed to remove {}: {}", binary, e))?;
                    }
                }

                // Best-effort: remove the directory if it's now empty
                let _ = std::fs::remove_dir(&dir);

                Ok(())
            });

        match result {
            Ok(_) => {
                app_handle
                    .emit_to(
                        consts::MAIN_WINDOW,
                        consts::FFMPEG_UNINSTALL_SUCCESS_EVENT,
                        true,
                    )
                    .unwrap_or_else(|err| {
                        eprintln!("Failed to emit uninstall success event: {}", err);
                    });
            }
            Err(err) => {
                eprintln!("FFmpeg failed to uninstall: {}", err);
                app_handle
                    .emit_to(
                        consts::MAIN_WINDOW,
                        consts::FFMPEG_UNINSTALL_FAILED_EVENT,
                        err,
                    )
                    .unwrap_or_else(|err| {
                        eprintln!("Failed to emit uninstall failed event: {}", err);
                    });
            }
        }
    });
}

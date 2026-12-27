// Dev only: asks the home form to fill itself (sent by the UI preview bar)
export const DEV_AUTO_FILL_EVENT = "dev-auto-fill";
// Invoke
export const INVOKE_RENDER_EVENT = "render";
export const INVOKE_RENDER_EVENT_WITHOUT_SUBTITLES = "render_without_subtitles";
export const INVOKE_OPEN_FILE_EVENT = "open_file";
export const INVOKE_FILE_EXISTS_EVENT = "file_exists";
export const INVOKE_CANCEL_RENDER_EVENT = "cancel_render";
export const INVOKE_FFMPEG_VERSION_EVENT = "get_ffmpeg_version";
export const INVOKE_FFMPEG_DOWNLOAD_EVENT = "download_ffmpeg";
export const INVOKE_CHECK_APP_UPDATE = "check_app_update";
export const INVOKE_INSTALL_APP_UPDATE = "install_app_update";
export const INVOKE_PREVIEW_FRAME_EVENT = "preview_frame";
export const INVOKE_OUTPUT_PREVIEW_EVENT = "render_output_preview";
export const INVOKE_SUBTITLE_ENCODING_EVENT = "detect_subtitle_encoding";
export const INVOKE_VIDEO_ENCODERS_EVENT = "get_video_encoders";
// Listen
export const APP_UPDATE_PROGRESS_EVENT = "app-update-progress-event";
export const RENDERING_EVENT = "rendering-event";
export const RENDER_SUCCESS_EVENT = "render-success-event";
export const RENDER_ERROR_EVENT = "rendering-error-event";
export const RENDER_CANCELLED_EVENT = "render-cancelled-event";
export const FFMPEG_DOWNLOAD_SUCCESS_EVENT = "ffmpeg-download-success-event";
export const FFMPEG_DOWNLOAD_ERROR_EVENT = "ffmpeg-download-failed-event";
export const FFMPEG_DOWNLOAD_PROGRESS_EVENT = "ffmpeg-download-progress-event";
export const FFMPEG_UNINSTALL_SUCCESS_EVENT = "ffmpeg-uninstall-success-event";
export const FFMPEG_UNINSTALL_FAILED_EVENT = "ffmpeg-uninstall-failed-event";

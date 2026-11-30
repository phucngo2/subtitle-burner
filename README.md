# 🔥 Tauri Subtitle Burner 🔥
Just a simple desktop application for burning (hardcoding) subtitles into video, powered by FFmpeg.
## Built With
![Tauri](https://img.shields.io/badge/tauri-%2324C8DB.svg?style=for-the-badge&logo=tauri&logoColor=%23FFFFFF)
![SolidJS](https://img.shields.io/badge/SolidJS-2c4f7c?style=for-the-badge&logo=solid&logoColor=c8c9cb)
![Rust](https://img.shields.io/badge/rust-%23000000.svg?style=for-the-badge&logo=rust&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![DaisyUI](https://img.shields.io/badge/daisyui-5A0EF8?style=for-the-badge&logo=daisyui&logoColor=white)
## Features
⭐ Hardcode subtitles (.ass, .srt, .vtt) into video files.

⭐ Automatic download of FFmpeg if it's missing from your system.
## UI preview without the backend

Run `npm install` and then `npm run dev:ui`, and open the URL printed by Vite
in a browser. This explicitly enabled preview uses simulated Tauri commands,
events, file paths, and FFmpeg; it does not render videos, install FFmpeg, or
open files. The preview controls navigate to each screen, select FFmpeg states,
and choose whether the simulated render succeeds or fails. File pickers prompt
for a simulated path, so no real file is accessed. A simulated installation
reloads the page when it completes.

Use the normal `npm run tauri dev` workflow for the actual desktop backend.
The preview controls and mocks are not enabled in normal development or builds.
## Frontend dependencies

The frontend uses Solid 1.9.20, TanStack Solid Form 1.33.6, Lucide Solid 1.84.0,
DaisyUI 5.8.3, and Tailwind CSS 4.3.5. Solid 2 is deferred because the current
TanStack Solid Form and Lucide Solid releases declare Solid 1 peer dependencies.

Tailwind is integrated through `@tailwindcss/vite`. DaisyUI and its built-in
themes are configured in `src/App.css`; no PostCSS or JavaScript Tailwind
configuration is needed. The theme picker preserves the existing theme choices.

Tailwind 4 requires Safari 16.4+, Chrome 111+, or Firefox 128+. Desktop builds
must use a compatible system webview, including Safari 16.4+ on macOS.
## Feedback
If you encounter any issues or have suggestions for improvements, please let me know by <a href="https://github.com/phucngo2/tauri-subtitle-burner/issues/new" target="_blank">create an issue</a>.
## See also
💖 Special thanks to [ffmpeg-sidecar](https://github.com/nathanbabcock/ffmpeg-sidecar).

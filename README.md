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

⭐ Optional automatic update checks (turn on in Settings > Updates).

## Auto update setup

The updater needs a signing key pair. Keep the private key out of the repo.

1. Generate keys outside the repo: `npx tauri signer generate -w ~/.tauri/subtitle-burner.key`
2. Copy `src-tauri/.env.example` to `src-tauri/.env` (git-ignored) and set `UPDATER_PUBKEY` to the public key.
3. When building, export `TAURI_SIGNING_PRIVATE_KEY` (and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` if set).
4. For CI, add `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, `UPDATER_PUBKEY` and `UPDATER_ENDPOINT` as repository secrets.

Users only see updates for published releases. The release workflow creates drafts, so publish the draft before users can get the update.

## Feedback

If you encounter any issues or have suggestions for improvements, please let me know by <a href="https://github.com/phucngo2/tauri-subtitle-burner/issues/new" target="_blank">create an issue</a>.

## See also

💖 Special thanks to [ffmpeg-sidecar](https://github.com/nathanbabcock/ffmpeg-sidecar).

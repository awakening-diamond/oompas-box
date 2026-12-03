# OOMPAS Box

Retro "cable TV" desktop app (Electron, Windows + Mac). The user casts its window to a CRT with a separate app, OOMPAS Cast.
MiSTer-specific code was removed from this repo on purpose; don't add it back.

For history, decisions and past incidents, read `oompas-box-project-summary.md` at the repo root if it's there
(it's local only and may not be committed). User-facing docs are in `README.md`; release notes are in `CHANGES.md`.

## Layout

- `desktop/`: Electron shell. `main.js` (window, menus, engine child process, updates, logging, YouTube frame tweaks),
  `live-update.js` (engine self-updater), `preload.js` (`oompasApp` bridge), `package.json` (app version + electron-builder config).
- `pc-server/`: the **engine**, plain Node ESM (`.mjs`). `server.mjs` (HTTP API, ffmpeg channels, settings),
  `iptv.mjs`, `youtube.mjs`, `oompas.mjs` (Internet Archive channels), `live.mjs` (live-updated lineups),
  `version.json` (engine version + `minShell`), `lineups/*.json`, `tv/` (the TV web UI: `index.html`, `app.js`, `app.css`).
  `series.mjs` + `lineups/series.json`: series channels (Love Canyon, 62) with part breaks, bumpers and own subtitles
  (`tv/subs/`); played by `playSeries` in `tv/app.js`. Kept out of `youtube.json` so older engines don't reject that file.
- `HungryBear/` (local, not committed): the user's source material (part breaks, original .srt files, logo).
- `tools/`: `release.mjs` (local build + publish), `youtube-lists.mjs` (builds `pc-server/lineups/youtube-videos.json`).
- `.github/workflows/`: `release.yml` (builds and publishes when `desktop/package.json` version changes),
  `youtube-lists.yml` (daily commit refreshing the shared YouTube list).

## Running

- `cd desktop && npm install && npm start`. The engine serves the TV UI at `http://127.0.0.1:8090/tv/`.
- Builds: `npm run dist:win` / `npm run dist:mac` (FFmpeg binaries go in `desktop/ffmpeg/`, which is gitignored).
- There's no test suite. Check changes by running the app and reading the log (Help → Show Log File: `oompas.log` in the data folder).

## How changes ship (important)

Installed apps pull from `main` on GitHub, so **pushing to `main` reaches users**. Only commit or push when the user asks.

- **Lineup files** (`pc-server/lineups/*.json`): apps re-read them from `main` every few hours. Raise the file's `"updated"` date.
- **Engine** (`pc-server/`): raise `version` in `pc-server/version.json`, add notes to `CHANGES.md`. Apps download it and use it
  on next launch. If it needs a newer shell, raise `minShell` and release the app first.
- **App shell** (`desktop/`): raise `version` in `desktop/package.json` (and the engine version, to keep them matching), add
  `## OOMPAS Box x.y.z` notes to `CHANGES.md`. CI builds and publishes the release.
- The daily *YouTube lists* Action commits to `main`, so always `git pull` before pushing.

## Conventions

- Engines never hot-swap while the app is running: they apply on next launch (after a Nov 2026 freeze incident). Keep it that way.
- `CHANGES.md` and `README.md` are written for end users: plain language, no code jargon.
- The YouTube "hide extras" and corner-logo features go against YouTube's embed policy. They're kept as personal-use options; flag
  this if a change makes them more prominent or the default.
- Platform is Windows (PowerShell); paths contain a space (`d:\OOMPAS Box`), so quote them.

<p align="center">
  <img src="assets/logo/xarr-logo.png" width="128" height="128" alt="XarrBrowserHome Logo" />
</p>

<h1 align="center">XarrBrowserHome</h1>

<p align="center">
  A lightweight, low-RAM Apple Liquid Glass New Tab startpage extension for Brave and Chromium browsers.
</p>

## Features

- **macOS Hanging Dynamic Notch**: Transparent Liquid Glass top-edge notch that smoothly morphs on hover or click with 5 interactive modules:
  - **Media & Live Synced Lyrics**: Displays live Windows playback, album art, 5-bar animated equalizer, dynamically resizing live lyrics in compact mode, inline side lyrics, and a 1-click fullscreen Apple Music lyrics mode powered by LRCLIB.
  - **Quick Shelf**: Save snippets or URLs (including drag-and-drop directly onto the notch) with 1-click copy or open.
  - **Pomodoro & Ambient Audio**: Focus timer paired with zero-dependency offline Web Audio ambient sounds (Rain, Cafe, Fire).
  - **Today Overview**: Live weather, weekly calendar strip, task status, and upcoming event countdowns.
  - **Quick Controls**: 1-click toggles for left rail, desktop pets, sticky notes, and real Windows battery percentage.
- **iOS Home Screen Left Rail**: Collapsible panel (`H` shortcut) with Lock Screen clock, Open-Meteo weather, Smart Spotlight search (built-in calculator, quick commands, search engine switcher), categorized squircle app shortcuts with drag-and-drop reorder and right-click menu, plus Focus, Timer, Notes, and Events tabs.
- **Video & Image Wallpapers**: Supports local MP4, WebM, JPG, PNG, and WebP files stored offline in IndexedDB as well as direct URLs, with automatic pause when switching tabs to save RAM.
- **Interactive Anime Desktop Pets**: Locally bundled transparent anime GIF pets with drag, throw, pet, and cursor-follow physics, plus custom GIF/PNG uploads.
- **Liquid Glass Themes & Sticky Notes**: Dusk (pure clear frosted glass), Mist (light glass), Obsidian (dark glass), mood presets, draggable glass sticky notes, and JSON backup/restore.

## Installation (Brave / Chromium)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/neuxora/XarrBrowserHome.git
   ```
2. Open `brave://extensions` (or `chrome://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `XarrBrowserHome` folder.
5. Open a new tab.

## Optional: Windows Now Playing & Battery Bridge

To sync Windows media playback (Spotify, YouTube Music, Apple Music, VLC, browser audio) and live laptop battery level into the Dynamic Notch:

1. Run `win-media-bridge/start-hidden.vbs` (starts a lightweight local-only bridge on `http://127.0.0.1:47821` with no visible console window).
2. Optional: Place a shortcut to `start-hidden.vbs` in `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup` so it launches automatically on login.

## License

MIT

# CutAura Studio — Aesthetic Local-First AI Video Editor

<p align="center">
  <img src="public/icons/cutaura-logo.png" alt="CutAura Studio Logo" width="120" style="border-radius: 24px;" />
</p>

**CutAura Studio** is an upgraded, ultra-clean, local-first AI video editor and product suite built upon and significantly expanding [`MartinDelophy/ai-video-editor`](https://github.com/MartinDelophy/ai-video-editor).

It ships with:
- **Official Product Website directly at `/` (`index.html`)** — showcases the studio, comparison with the base repo, interactive feature preview, GitHub links, and offline installer download center.
- **Upgraded Pro Video Editor at `/editor` (`editor.html`)** — redesigned Obsidian Glassmorphism UI, 3 selectable themes, beginner-friendly Quick-Start Hub, `⌘K` / `Ctrl+K` Command Palette, Pro Audio Mastering & 1-Click Auto-Ducking, Sway Motion camera presets, Non-Linear Speed Ramps, and full offline WebGPU/WASM AI editing.
- **True Cross-Platform Offline Desktop Installers** — packaged via Electron (`electron/main.cjs`) + `electron-builder.yml` for **macOS (Intel `x64`, Apple Silicon `arm64`, Universal `.dmg` & `.zip`)**, **Windows (`x64` & `arm64` NSIS `.exe` & Portable `.exe`)**, and **Linux (`AppImage`)**.

---

## Deep Analysis & Key Upgrades over `MartinDelophy/ai-video-editor`

| Area | Upstream (`MartinDelophy/ai-video-editor`) | CutAura Studio (Upgraded) |
| --- | --- | --- |
| **Root Website** | Raw editor shell only | Dedicated product landing website at `/` with interactive showcase, download center, & "Launch Web Studio" (`/editor`) |
| **Desktop & Offline Installers** | Node launcher CLI + macOS-only `storage.c` (throws error on Windows/Linux) | Complete Electron Desktop App + cross-platform atomic storage (`electron/offline-storage.cjs`) + **macOS Intel `x64` / Silicon `arm64` / Universal `.dmg`** & **Windows `.exe`** |
| **Aesthetic & Theme** | Single dense dark-teal UI with 1px borders | Modern Obsidian Glassmorphism + **3 themes** (*Obsidian Glass*, *Cyber Slate*, *Studio Daylight*) |
| **First-Launch UX** | Blocking Chinese-first `LanguageIntro` modal + hardcoded Chinese strings | Clean English-first default, zero blocking popups, and an interactive **Quick-Start Studio Hub** with a **1-Click Demo Project** |
| **Speed & Power** | Manual toolbar clicking | **`⌘K` / `Ctrl+K` Command Palette** with natural-language search + **Keyboard Shortcuts Cheat Sheet (`?`)** |
| **Audio Mastering** | Basic per-clip volume sliders | **Pro Audio Master & 1-Click Auto-Ducking** (automatically dips music under speech + Podcast/Cinema EQ + `-14 LUFS`) |
| **Planned Roadmap Motion** | *Sway Motion* listed as Planned | **Sway Motion Engine** (*Gentle Handheld*, *Dreamy Float*, *Beat Pulse*, *Cinematic Dolly Drift*) |

---

## Running in Development & Live Preview

```bash
npm install --ignore-scripts
npm run dev
```

- **Product Website:** `http://localhost:5173/`
- **Video Editor Studio:** `http://localhost:5173/editor` (or `/editor.html`)

---

## Building Complete Offline Desktop Installers

First build the production web & WASM bundle:
```bash
npm run build
```

### macOS (Intel `x64` + Apple Silicon `arm64` + Universal `.dmg` & `.zip`)
```bash
# Universal + Intel x64 + Apple Silicon arm64
npm run build:mac

# Dedicated Intel Processor (x86_64) DMG & ZIP only
npm run build:mac:intel
```

### Windows (`x64` & `arm64` NSIS `.exe` Installer + Portable `.exe`)
```bash
npm run build:win
```

### Linux (`AppImage` & `.tar.gz`)
```bash
npm run build:linux
```

Automated CI/CD builds for all platforms (including macOS Intel `x64` + Apple Silicon `arm64` `.dmg` and Windows `.exe` offline installers) are configured in `.github/workflows/release-installers.yml`.

---

## License & Attribution

MIT License — Built with gratitude on top of the open-source core of [MartinDelophy/ai-video-editor](https://github.com/MartinDelophy/ai-video-editor).

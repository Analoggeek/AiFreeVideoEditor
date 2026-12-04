<div align="center">

<img src="public/icons/cutaura-logo.png" alt="CutAura Studio Logo" width="112" />

# CutAura Studio

**Aesthetic, Local-First AI Video Editor for Web, macOS (Intel &amp; Apple Silicon), and Windows**

[![Live Website](https://img.shields.io/badge/Website-Live_Preview-22d3ee?style=for-the-badge&logo=googlechrome&logoColor=white)](https://analoggeek.github.io/AiFreeVideoEditor/)
[![License: MIT](https://img.shields.io/badge/License-MIT-34d399?style=for-the-badge)](LICENSE)
[![macOS Intel + Apple Silicon](https://img.shields.io/badge/macOS-Intel%20x64%20%2B%20Silicon%20arm64-0f172a?style=for-the-badge&logo=apple&logoColor=white)](#-offline-desktop-installers)
[![Windows x64 & arm64](https://img.shields.io/badge/Windows-10%20%2F%2011%20EXE-0284c7?style=for-the-badge&logo=windows&logoColor=white)](#-offline-desktop-installers)

[🌐 Product Website](https://analoggeek.github.io/AiFreeVideoEditor/) · [⚡ Key Upgrades](#-why-cutaura-studio) · [🧠 AI Capabilities](#-local-ai-suite) · [📦 Offline Installers](#-offline-desktop-installers) · [🛠️ Quick Start](#-quick-start)

</div>

---

## About

**CutAura Studio** is a next-generation, privacy-first AI video editor built for creators who want studio power without cloud lock-in. Every timeline cut, smart auto-edit, animated caption, AI voiceover, music track, watermark repair, and 4K MP4/WebM export runs **100% locally** on your hardware using **WebGPU**, **WebAssembly**, and **WebCodecs**—with zero cloud uploads or subscriptions.

---

## Why CutAura Studio

| Capability | Base Repository | CutAura Studio |
| :--- | :--- | :--- |
| **Product Website** | Editor shell only at `/` | Dedicated landing website at `/` + full Web Studio at `/editor` |
| **Desktop & Offline Support** | Node CLI + macOS-only C storage | Full **Electron Desktop App** + cross-platform atomic vault (`electron/offline-storage.cjs`) |
| **Installers** | None | **macOS Universal / Intel (`x64`) / Apple Silicon (`arm64`) `.dmg`** & **Windows `.exe`** |
| **Design & Themes** | Single dense dark-teal UI | **Obsidian Glassmorphism** with 3 switchable themes (*Obsidian*, *Cyber Slate*, *Daylight*) |
| **Onboarding & Speed** | Blocking Chinese-first intro popup | Clean English-first default, **Quick-Start Hub**, **1-Click Demo**, & **`⌘K` Command Palette** |
| **Audio & Motion** | Basic clip sliders | **Pro Audio Master + 1-Click Auto-Ducking**, **Sway Motion**, & **Speed Ramp Curves** |

---

## Local AI Suite

- **AI Repair & 4× Restoration** — Browser-local MI-GAN watermark/object removal and NanoVSR 4× video upscaling.
- **Automatic Captions & Multilingual TTS** — Whisper speech-to-captions plus local Kokoro, Hojo, and Piper neural voices.
- **WebGPU AI Music & Stem Separation** — Generate 30–120s soundtracks with Stable Audio 3 Small and isolate vocals/instrumentals.
- **Pro Audio Mastering & Auto-Ducking** — One-click music ducking under voiceovers, Podcast/Cinema EQ presets, and `-14 LUFS` targeting.
- **Motion & Color Grading** — Non-linear Bezier Speed Ramps, procedural Sway Motion keyframes, 4-way color wheels, and live RGB parade.
- **Deterministic Offline Export** — Hardware-accelerated WebCodecs H.264/AAC MP4 & WebM export with MediaRecorder fallback.

---

## Quick Start

### Requirements
- **Node.js 20+** (Node 22 recommended)
- Modern Chromium browser (Chrome / Edge / Arc) for WebGPU & WebCodecs

### Run Locally
```bash
git clone https://github.com/Analoggeek/AiFreeVideoEditor.git
cd AiFreeVideoEditor
npm install --ignore-scripts
npm run dev
```

- **Product Website:** `http://localhost:5173/`
- **Video Editor Studio:** `http://localhost:5173/editor`

### Production Build & Desktop Preview
```bash
npm run build
npm run desktop
```

---

## Offline Desktop Installers

CutAura Studio bundles core WASM & ONNX runtimes (`MediaPipe Vision`, `MI-GAN ORT`, `OpenCV.js`, `Vocal Remover`, `FFmpeg Core`, `Libav WebCodecs`) directly inside the desktop app for true airplane-mode editing.

| Platform | Architectures | Output Artifacts | Build Command |
| :--- | :--- | :--- | :--- |
| **macOS (Universal)** | `x64` Intel + `arm64` Apple Silicon | `.dmg`, `.zip` | `npm run build:mac` |
| **macOS (Intel Only)** | `x86_64` Intel Core / Xeon | `.dmg`, `.zip` | `npm run build:mac:intel` |
| **Windows** | `x64` & `arm64` | NSIS Setup `.exe`, Portable `.exe` | `npm run build:win` |
| **Linux** | `x64` | `.AppImage`, `.tar.gz` | `npm run build:linux` |

> Automated multi-OS builds for **macOS (Intel + Silicon)** and **Windows** are also configured in [`.github/workflows/release-installers.yml`](.github/workflows/release-installers.yml).

---

## Project Architecture

```text
AiFreeVideoEditor/
├── index.html                    # Product Website (GitHub Pages & Web Root)
├── editor.html                   # CutAura Video Editor Entry
├── electron/                     # Electron Main, Preload & Cross-Platform Atomic Vault
│   ├── main.cjs
│   ├── preload.cjs
│   └── offline-storage.cjs
├── src/
│   ├── App.jsx                   # Core Studio State, Shortcuts & Modals
│   ├── components/               # QuickStartHub, CommandPalette, AudioMaster, SwayMotion, Timeline
│   ├── styles/modernStudio.css   # Multi-Theme Glassmorphism Design System
│   ├── lib/                      # WebCodecs Export, Speed Curves, Repair, TTS, ASR, Color Grading
│   └── workers/                  # WebGPU & WASM AI Workers
├── public/
│   ├── icons/                    # CutAura Studio Logo & App Icons
│   └── vendor/                   # Bundled Offline WASM/ONNX Runtimes
├── electron-builder.yml          # macOS (x64/arm64/universal) & Windows (.exe) Packaging
└── .github/workflows/            # Pages Deployment & Cross-Platform Installer CI
```

---

## Tech Stack & License

- Built with React 19, Vite 6, Electron 35, WebCodecs, WebGPU, ONNX Runtime Web, and MediaPipe.
- Creator Caption Styles powered by [`Analoggeek/AiFreeCaption`](https://github.com/Analoggeek/AiFreeCaption).
- Released under the [**MIT License**](LICENSE).

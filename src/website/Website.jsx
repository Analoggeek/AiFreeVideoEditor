import { useState } from "react";
import {
  AppleLogo,
  ArrowRight,
  CheckCircle,
  Command,
  Cpu,
  DownloadSimple,
  FilmSlate,
  Gauge,
  GithubLogo,
  Lightning,
  MagicWand,
  Monitor,
  MusicNotes,
  PaintBrush,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkle,
  TerminalWindow,
  Waveform,
  WindowsLogo,
} from "@phosphor-icons/react";

const UPSTREAM_GIT_URL = "https://github.com/MartinDelophy/ai-video-editor";

const SHOWCASE_MODES = [
  {
    id: "timeline",
    label: "Glassmorphic Timeline",
    badge: "Redesigned UI",
    caption: "CutAura Studio · 4K WebCodecs Multi-Track Timeline",
    summary: "Obsidian frosted-glass workspace with 3 themes, smart snapping, keyframe diamonds, and zero clutter.",
    inspectorTitle: "Active Clip · Pro Inspector",
    metrics: [
      { name: "Theme Engine", val: "Obsidian / Slate / Daylight" },
      { name: "Command Palette", val: "⌘K / Ctrl+K (35+ Actions)" },
      { name: "Export Pipeline", val: "WebCodecs 4K H.264 / WebM" },
    ],
  },
  {
    id: "speed",
    label: "Speed Ramp Curves",
    badge: "Roadmap Added",
    caption: "Hero Ramp · 0.35× Slow-Mo → 4.0× Beat Burst",
    summary: "Non-linear Bezier speed curves with Hero, Bullet, Montage & Jump Cut presets + pitch preservation.",
    inspectorTitle: "Non-Linear Speed Curve",
    metrics: [
      { name: "Preset", val: "Hero Ramp (Bezier Smooth)" },
      { name: "Peak Rate", val: "4.0× → 0.35× Slow-Mo" },
      { name: "Audio Pitch", val: "Auto-Preserved" },
    ],
  },
  {
    id: "audio",
    label: "Auto-Duck & Master",
    badge: "New Pro Feature",
    caption: "Voiceover Active → Music Auto-Ducked -12 dB",
    summary: "1-click music auto-ducking beneath speech, Broadcast -14 LUFS loudness normalization, and EQ presets.",
    inspectorTitle: "Audio Master & Ducking",
    metrics: [
      { name: "Auto-Ducking", val: "Music -12 dB under Speech" },
      { name: "EQ Profile", val: "Podcast / Cinema Clarity" },
      { name: "Target Loudness", val: "-14 LUFS Integrated" },
    ],
  },
  {
    id: "ai",
    label: "Local WebGPU AI",
    badge: "100% Offline Ready",
    caption: "MI-GAN Repair · Whisper Captions · Stable Audio",
    summary: "Watermark removal, Whisper auto-captions, Stable Audio music, LivePortrait & vocal isolation locally.",
    inspectorTitle: "Offline AI Engines",
    metrics: [
      { name: "AI Repair", val: "MI-GAN + NanoVSR 4×" },
      { name: "Speech & Captions", val: "Whisper + Kokoro + Hojo" },
      { name: "Cloud Upload", val: "0 bytes (Local First)" },
    ],
  },
];

const UPGRADES = [
  {
    icon: PaintBrush,
    title: "Aesthetic Obsidian Glass UI + 3 Themes",
    desc: "Replaced the dense dark-teal CSS layout and eliminated forced Chinese-first popups with a clean English-first Obsidian Glass, Cyber Slate, and Studio Daylight workspace.",
    pill: "UX & Visual Overhaul",
  },
  {
    icon: Command,
    title: "Quick-Start Hub & ⌘K Command Palette",
    desc: "New creators jump straight into 1-click Auto-Edit, Silence Removal, Auto-Captions, or a Sample Demo Project—and pros fly through edits with ⌘K fuzzy commands.",
    pill: "Effortless Workflow",
  },
  {
    icon: Gauge,
    title: "Non-Linear Speed Ramps & Sway Motion",
    desc: "Shipped key planned roadmap features: interactive Speed Ramp presets (Hero, Bullet, Montage, Jump Cut) and procedural Sway / Handheld camera motion.",
    pill: "Roadmap Features Added",
  },
  {
    icon: Waveform,
    title: "Pro Audio Mastering & 1-Click Auto-Ducking",
    desc: "Automatically dip background music under voiceovers, apply Podcast/Cinema EQ curves, boost vocal clarity, and normalize to -14 LUFS.",
    pill: "Broadcast Audio Suite",
  },
  {
    icon: Cpu,
    title: "macOS Intel (x64) + Apple Silicon (arm64) + Windows",
    desc: "Replaced the macOS-only C storage binary with an Electron Desktop App & cross-platform atomic vault—supporting Intel Macs, Apple Silicon, and Windows offline.",
    pill: "True Offline Installers",
  },
  {
    icon: ShieldCheck,
    title: "Bundled Offline Runtimes & Local Storage",
    desc: "Packages MediaPipe Vision, MI-GAN ORT, OpenCV, Vocal Remover, FFmpeg Core, and Libav WebCodecs directly inside the desktop installer for airplane-mode editing.",
    pill: "Zero Cloud Dependency",
  },
];

const INSTALLERS = [
  {
    id: "mac-universal",
    featured: true,
    icon: AppleLogo,
    title: "macOS Universal Offline Installer",
    subtitle: "Intel (x64) + Apple Silicon (arm64) in one DMG",
    badge: "Recommended for Mac",
    archs: ["x64 Intel", "arm64 M1–M4"],
    artifact: "CutAura-Studio-2.0.0-mac-universal.dmg",
    cmd: "npm run build:mac",
    specs: [
      "Full Intel Mac (Core i5/i7/i9/Xeon) & Apple Silicon support",
      "Self-contained .dmg & .zip with bundled WASM/ONNX",
      "Native macOS project vault & hardware WebGPU",
      "macOS 12 Monterey or newer",
    ],
  },
  {
    id: "mac-intel",
    featured: false,
    icon: AppleLogo,
    title: "macOS Intel Processor Edition",
    subtitle: "Dedicated x86_64 Offline Build for Intel Macs",
    badge: "Intel x64",
    archs: ["x64 Intel"],
    artifact: "CutAura-Studio-2.0.0-mac-x64.dmg",
    cmd: "npm run build:mac:intel",
    specs: [
      "Optimized x86_64 Electron + SIMD WASM build",
      "Smaller single-arch offline DMG download",
      "Supports Intel UHD / Iris / Radeon GPUs",
      "macOS 12+ on Intel processors",
    ],
  },
  {
    id: "windows",
    featured: true,
    icon: WindowsLogo,
    title: "Windows Offline Installer & Portable",
    subtitle: "NSIS Setup (.exe) + Zero-Install Portable (.exe)",
    badge: "Windows 10 / 11",
    archs: ["x64", "arm64"],
    artifact: "CutAura-Studio-2.0.0-win-x64-nsis.exe",
    cmd: "npm run build:win",
    specs: [
      "Complete offline NSIS installer + Portable .exe",
      "Atomic Windows file storage (fixed upstream Mac-only bug)",
      "DirectX/Vulkan WebGPU acceleration & H.264 export",
      "Windows 10 / Windows 11 (64-bit & ARM64)",
    ],
  },
];

export function Website() {
  const [activeShowcase, setActiveShowcase] = useState("timeline");
  const [copiedId, setCopiedId] = useState("");
  const currentMode = SHOWCASE_MODES.find((m) => m.id === activeShowcase) || SHOWCASE_MODES[0];

  const copyCommand = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="site-shell">
      <header className="site-nav">
        <div className="site-container site-nav-inner">
          <a href="#" className="brand-lockup">
            <img src="/icons/cutaura-logo.png" alt="CutAura Studio Logo" />
            <span>CutAura Studio</span>
            <span className="brand-tag">v2.0</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#upgrades">What’s Upgraded</a>
            <a href="#ai-suite">AI Engine</a>
            <a href="#download">Offline Installers</a>
            <a href={UPSTREAM_GIT_URL} target="_blank" rel="noreferrer">
              GitHub Base
            </a>
          </nav>

          <div className="nav-actions">
            <a className="btn btn-ghost" href={UPSTREAM_GIT_URL} target="_blank" rel="noreferrer">
              <GithubLogo size={17} weight="bold" />
              <span>Git Repo</span>
            </a>
            <a className="btn btn-primary" href="/editor.html">
              <Play size={16} weight="fill" />
              <span>Launch Web Studio</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="site-container">
            <div className="hero-pill">
              <Sparkle size={15} weight="fill" color="#22d3ee" />
              <span>Re-engineered from MartinDelophy/ai-video-editor · 100% Local-First & Offline Ready</span>
            </div>

            <h1>
              <span className="gradient-text">Studio-Grade AI Video Editing.</span>
              <br />
              Cleaner, Faster & Offline Everywhere.
            </h1>

            <p className="hero-subtitle">
              CutAura Studio transforms open-source browser AI editing into an effortless, aesthetic desktop & web powerhouse.
              Multi-track timeline, WebGPU AI music & watermark repair, speed ramps, pro audio auto-ducking, and offline installers for{" "}
              <strong>macOS (Intel x64 & Apple Silicon)</strong> and <strong>Windows</strong>.
            </p>

            <div className="hero-cta-row">
              <a className="btn btn-primary btn-lg" href="/editor.html">
                <Lightning size={18} weight="fill" />
                <span>Launch Web Studio Now</span>
                <ArrowRight size={17} weight="bold" />
              </a>
              <a className="btn btn-ghost btn-lg" href="#download">
                <DownloadSimple size={18} weight="bold" />
                <span>Download Mac & Windows Installers</span>
              </a>
              <a className="btn btn-ghost btn-lg" href={UPSTREAM_GIT_URL} target="_blank" rel="noreferrer">
                <GithubLogo size={18} weight="bold" />
                <span>Source Repo</span>
              </a>
            </div>

            <div className="platform-pills">
              <span className="platform-pill">
                <AppleLogo size={14} weight="fill" /> macOS Intel (x64)
              </span>
              <span className="platform-pill">
                <AppleLogo size={14} weight="fill" /> macOS Apple Silicon (M1–M4)
              </span>
              <span className="platform-pill">
                <WindowsLogo size={14} weight="fill" /> Windows 10/11 (.exe)
              </span>
              <span className="platform-pill">
                <Monitor size={14} weight="bold" /> Instant Browser WebGPU
              </span>
            </div>

            <div className="studio-showcase" aria-label="Interactive CutAura Studio preview">
              <div className="showcase-topbar">
                <div className="window-dots" aria-hidden="true">
                  <span style={{ background: "#ef4444" }} />
                  <span style={{ background: "#f59e0b" }} />
                  <span style={{ background: "#10b981" }} />
                </div>
                <div className="showcase-tabs" role="tablist">
                  {SHOWCASE_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={activeShowcase === mode.id}
                      className={`showcase-tab ${activeShowcase === mode.id ? "is-active" : ""}`}
                      onClick={() => setActiveShowcase(mode.id)}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                <a className="btn btn-primary" style={{ padding: "6px 12px", fontSize: 12 }} href="/editor.html">
                  Open Live Editor →
                </a>
              </div>

              <div className="showcase-body">
                <div className="showcase-sidebar">
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "#67e8f9", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Quick-Start Workflows
                  </div>
                  <div className="showcase-card-mini">
                    <strong>⚡ 1-Click Auto-Edit</strong>
                    <span>Beat cuts + captions + color grade</span>
                  </div>
                  <div className="showcase-card-mini">
                    <strong>🎙️ AI Voice & Auto-Duck</strong>
                    <span>Kokoro / Hojo TTS + smart music dip</span>
                  </div>
                  <div className="showcase-card-mini">
                    <strong>✨ MI-GAN Watermark Repair</strong>
                    <span>Remove logos & objects locally</span>
                  </div>
                  <div className="showcase-card-mini">
                    <strong>⌘K Command Palette</strong>
                    <span>Run any edit in 2 keystrokes</span>
                  </div>
                </div>

                <div className="showcase-stage">
                  <div className="stage-frame">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="brand-tag">{currentMode.badge}</span>
                      <span style={{ fontSize: 12, color: "#94a3b8", fontFamily: "var(--mono)" }}>16:9 · 4K 60fps · WebCodecs</span>
                    </div>
                    <div style={{ textAlign: "center", padding: "18px 8px" }}>
                      <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10 }}>{currentMode.summary}</div>
                      <div className="stage-caption-pill">{currentMode.caption}</div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "#64748b", fontFamily: "var(--mono)" }}>
                      <span>00:00.00</span>
                      <span>▶ Preview Ready</span>
                      <span>00:24.00</span>
                    </div>
                  </div>

                  <div className="mini-timeline">
                    <div className="mini-track">
                      <div className="mini-clip" style={{ width: "42%", background: "linear-gradient(90deg, rgba(34,211,238,0.35), rgba(56,189,248,0.28))", border: "1px solid rgba(34,211,238,0.5)" }}>
                        🎬 Intro Shot · Speed Ramp
                      </div>
                      <div className="mini-clip" style={{ width: "56%", background: "linear-gradient(90deg, rgba(129,140,248,0.35), rgba(167,139,250,0.28))", border: "1px solid rgba(129,140,248,0.5)" }}>
                        🎥 Main Scene · Sway Motion + Color Grade
                      </div>
                    </div>
                    <div className="mini-track">
                      <div className="mini-clip" style={{ width: "30%", marginLeft: "8%", background: "rgba(52,211,153,0.25)", border: "1px solid rgba(52,211,153,0.45)" }}>
                        CC Whisper Auto Captions
                      </div>
                      <div className="mini-clip" style={{ width: "48%", background: "rgba(52,211,153,0.25)", border: "1px solid rgba(52,211,153,0.45)" }}>
                        CC Synced Subtitles
                      </div>
                    </div>
                    <div className="mini-track">
                      <div className="mini-clip" style={{ width: "92%", background: "rgba(251,191,36,0.18)", border: "1px solid rgba(251,191,36,0.4)" }}>
                        🎵 Stable Audio Track · Auto-Ducked -12 dB under Voiceover
                      </div>
                    </div>
                  </div>
                </div>

                <div className="showcase-inspector">
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#f8fafc" }}>{currentMode.inspectorTitle}</div>
                  {currentMode.metrics.map((m) => (
                    <div className="showcase-card-mini" key={m.name}>
                      <span>{m.name}</span>
                      <strong style={{ marginTop: 4, color: "#67e8f9" }}>{m.val}</strong>
                    </div>
                  ))}
                  <a className="btn btn-primary" style={{ marginTop: "auto", width: "100%" }} href="/editor.html">
                    Try This in Studio →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="upgrades" className="section">
          <div className="site-container">
            <div className="section-header">
              <div className="section-kicker">Deep Repo Analysis & Upgrades</div>
              <h2>Why CutAura Studio Beats the Base Repo</h2>
              <p>
                We analyzed every layer of <code>MartinDelophy/ai-video-editor</code> and eliminated its UX friction, platform limitations,
                and missing roadmap features while keeping its powerful WebGPU & WebCodecs core.
              </p>
            </div>

            <div className="grid-3">
              {UPGRADES.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="glass-card" key={item.title}>
                    <div className="icon-badge">
                      <Icon size={22} weight="duotone" />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                    <span className="diff-pill">{item.pill}</span>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="ai-suite" className="section" style={{ paddingTop: 20 }}>
          <div className="site-container">
            <div className="section-header">
              <div className="section-kicker">Complete Local AI Pipeline</div>
              <h2>Everything You Need — Zero Subscriptions</h2>
              <p>Every tool runs directly on your machine using WebGPU, WebAssembly, and WebCodecs.</p>
            </div>

            <div className="grid-4">
              {[
                { icon: MagicWand, title: "MI-GAN Repair & 4× Upscale", desc: "Erase watermarks & unwanted objects across frames and upscale footage 4× with NanoVSR." },
                { icon: MusicNotes, title: "WebGPU AI Music & Stems", desc: "Generate 30–120s soundtracks with Stable Audio 3 Small or isolate vocals & instrumentals." },
                { icon: FilmSlate, title: "Beat Templates & Digital Human", desc: "3D Perspective Beats, Spinning Cards, Memory Vortex, plus LivePortrait talking avatars." },
                { icon: SlidersHorizontal, title: "4-Way Color Wheels & Scopes", desc: "Keyframed temperature, tint, Shadows/Midtones/Highlights/Offset wheels & live RGB parade." },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div className="glass-card" key={feat.title}>
                    <div className="icon-badge">
                      <Icon size={21} weight="duotone" />
                    </div>
                    <h3>{feat.title}</h3>
                    <p>{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="download" className="section">
          <div className="site-container">
            <div className="section-header">
              <div className="section-kicker">Desktop Offline Installers</div>
              <h2>Download for macOS (Intel & Silicon) & Windows</h2>
              <p>
                True standalone Electron desktop packages with bundled WASM/ONNX engines and cross-platform offline project storage.
                Build locally in one command or download release artifacts from GitHub Actions.
              </p>
            </div>

            <div className="grid-3">
              {INSTALLERS.map((pkg) => {
                const Icon = pkg.icon;
                return (
                  <article className={`glass-card download-card ${pkg.featured ? "is-featured" : ""}`} key={pkg.id}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                        <div className="icon-badge" style={{ marginBottom: 0 }}>
                          <Icon size={24} weight="fill" />
                        </div>
                        <span className="brand-tag">{pkg.badge}</span>
                      </div>

                      <h3 style={{ marginBottom: 4 }}>{pkg.title}</h3>
                      <p style={{ marginBottom: 12 }}>{pkg.subtitle}</p>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                        {pkg.archs.map((a) => (
                          <span className="arch-tag" key={a}>
                            {a}
                          </span>
                        ))}
                      </div>

                      <ul className="checklist">
                        {pkg.specs.map((spec) => (
                          <li key={spec}>
                            <CheckCircle size={15} weight="fill" color="#34d399" style={{ flexShrink: 0 }} />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ fontSize: 11.5, color: "#94a3b8", fontFamily: "var(--mono)" }}>
                        Package: {pkg.artifact}
                      </div>
                      <div className="cmd-box">
                        <span>$ {pkg.cmd}</span>
                        <button type="button" className="copy-btn" onClick={() => copyCommand(pkg.id, pkg.cmd)}>
                          {copiedId === pkg.id ? "Copied!" : "Copy"}
                        </button>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <a
                          className={`btn ${pkg.featured ? "btn-primary" : "btn-ghost"}`}
                          style={{ flex: 1 }}
                          href={`${UPSTREAM_GIT_URL}/releases`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <DownloadSimple size={16} weight="bold" />
                          <span>Releases / Build</span>
                        </a>
                        <a className="btn btn-ghost" href="/editor.html" title="Run immediately in browser">
                          <TerminalWindow size={16} />
                          <span>Web App</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-container footer-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img src="/icons/cutaura-logo.png" alt="CutAura Studio" style={{ width: 30, height: 30, borderRadius: 8 }} />
            <div>
              <strong style={{ color: "#f8fafc" }}>CutAura Studio</strong>
              <div style={{ fontSize: 12 }}>
                Built & upgraded from{" "}
                <a href={UPSTREAM_GIT_URL} target="_blank" rel="noreferrer" style={{ color: "#67e8f9", textDecoration: "underline" }}>
                  MartinDelophy/ai-video-editor
                </a>{" "}
                · MIT License
              </div>
            </div>
          </div>

          <div className="footer-links">
            <a href="/editor.html">Launch Web Studio</a>
            <a href="#download">Mac Intel & Silicon DMG</a>
            <a href="#download">Windows Offline EXE</a>
            <a href={UPSTREAM_GIT_URL} target="_blank" rel="noreferrer">
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

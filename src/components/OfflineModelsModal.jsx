import { useEffect, useState } from "react";
import { CheckCircle, Cpu, Database, HardDrives, X } from "@phosphor-icons/react";
import { formatStorageBytes, inspectModelCache } from "../lib/modelCacheInspection.js";

export function OfflineModelsModal({ open, onClose }) {
  const [desktopInfo, setDesktopInfo] = useState(null);
  const [cacheInfo, setCacheInfo] = useState(null);

  useEffect(() => {
    if (!open) return;
    if (window.cutAuraDesktop?.getSystemInfo) {
      window.cutAuraDesktop.getSystemInfo().then(setDesktopInfo).catch(() => {});
    }
    inspectModelCache().then(setCacheInfo).catch(() => {});
  }, [open]);

  if (!open) return null;

  const isDesktop = Boolean(desktopInfo?.isDesktop || window.cutAuraDesktop?.isDesktop);
  const webGpuSupported = typeof navigator !== "undefined" && "gpu" in navigator;
  const bundled = desktopInfo?.bundledRuntimes || [
    { id: "mediapipe", label: "MediaPipe Vision WASM", bundled: true },
    { id: "migan", label: "MI-GAN AI Repair Runtime", bundled: true },
    { id: "opencv", label: "OpenCV.js Vision Core", bundled: true },
    { id: "vocal", label: "Vocal Remover ONNX", bundled: true },
    { id: "ffmpeg", label: "FFmpeg Core + Libav WebCodecs", bundled: true },
  ];

  return (
    <div
      className="ca-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Offline Engine & System Status"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ca-modal">
        <div className="ca-modal-header">
          <h3>
            <HardDrives size={20} color="#34d399" />
            <span>Offline Readiness & Hardware Status</span>
          </h3>
          <button type="button" className="ca-close-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="ca-preset-grid">
          <div className="ca-preset-card">
            <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Cpu size={15} color="#ff6b3d" /> Runtime Environment
            </strong>
            <span>
              {isDesktop
                ? `Electron Desktop (${desktopInfo?.platform || window.cutAuraDesktop?.platform} · ${desktopInfo?.arch || window.cutAuraDesktop?.arch})`
                : "Browser PWA Mode (Local-First)"}
            </span>
          </div>
          <div className="ca-preset-card">
            <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Database size={15} color="#f59e0b" /> WebGPU &amp; Model Cache
            </strong>
            <span>
              WebGPU: {webGpuSupported ? "Available" : "WASM Fallback"} ·{" "}
              {cacheInfo?.usage != null ? `${formatStorageBytes(cacheInfo.usage)} cached` : "Ready"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <strong style={{ fontSize: 13 }}>Bundled Offline Core Runtimes</strong>
          {bundled.map((item) => (
            <div className="ca-shortcut-row" key={item.id}>
              <span>{item.label}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#34d399", fontSize: 12, fontWeight: 600 }}>
                <CheckCircle size={15} weight="fill" /> Bundled Offline
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gap: 6, marginTop: 4, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--ca-border)", background: "rgba(255,255,255,0.03)", fontSize: 12, lineHeight: 1.45 }}>
          <strong>Browser vs Desktop Installer (Windows + macOS Intel x64 / Apple Silicon)</strong>
          <span style={{ opacity: 0.88 }}>
            <b>Browser:</b> Auto-Edit (cuts, transitions, motion, color), AiFreeCaption styles &amp; fonts, Whisper AI captions, Voiceover, and MP4/WebM export run locally in Chrome/Edge/Safari/Firefox (first Whisper/AI model downloads once &amp; caches in browser storage).
          </span>
          <span style={{ opacity: 0.88 }}>
            <b>Desktop Installer:</b> Zero internet needed after install, unlimited local project files, native macOS Intel x64 &amp; arm64 / Windows x64 Electron sandbox, and pre-bundled ONNX/WASM runtimes.
          </span>
        </div>
      </div>
    </div>
  );
}

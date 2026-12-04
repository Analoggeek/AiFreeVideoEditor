import {
  ClosedCaptioning,
  CloudArrowUp,
  FilmSlate,
  FolderOpen,
  Layout,
  MagicWand,
  Sparkle,
  Waveform,
} from "@phosphor-icons/react";

export function QuickStartHub({
  onUploadClick,
  onLoadDemo,
  onOpenVoiceCaptions,
  onOpenTemplates,
  onOpenRepair,
  onImportProject,
  onOpenCommandPalette,
}) {
  return (
    <div className="quickstart-hub" role="region" aria-label="Quick Start Studio Hub">
      <div className="quickstart-header">
        <div className="quickstart-title-group">
          <img src="/icons/cutaura-logo.png" alt="CutAura Studio" />
          <div>
            <h2>Start Creating in Seconds</h2>
            <p>Drop media anywhere, load a 1-click demo, or launch an AI workflow locally.</p>
          </div>
        </div>
        <button type="button" className="cutaura-cmd-trigger" onClick={onOpenCommandPalette}>
          <span>Quick Command</span>
          <span className="cutaura-kbd">⌘K</span>
        </button>
      </div>

      <div className="quickstart-grid">
        <button type="button" className="quickstart-tile is-primary" onClick={onUploadClick}>
          <CloudArrowUp size={22} weight="duotone" color="#22d3ee" />
          <strong>Upload Video / Photo</strong>
          <span>MP4, WebM, MOV, JPG, PNG, MP3, WAV</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onLoadDemo}>
          <Sparkle size={22} weight="duotone" color="#818cf8" />
          <strong>1-Click Demo Project</strong>
          <span>Load sample portrait + AI captions & timeline</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onOpenVoiceCaptions}>
          <ClosedCaptioning size={22} weight="duotone" color="#34d399" />
          <strong>AI Voice & Captions</strong>
          <span>Kokoro / Hojo TTS & Whisper auto-subtitles</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onOpenRepair}>
          <MagicWand size={22} weight="duotone" color="#f472b6" />
          <strong>AI Repair & Upscale</strong>
          <span>Remove watermarks & 4× NanoVSR restore</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onOpenTemplates}>
          <Layout size={22} weight="duotone" color="#fbbf24" />
          <strong>Beat Templates</strong>
          <span>3D Perspective, Spinning Cards & Vortex</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onImportProject}>
          <FolderOpen size={22} weight="duotone" color="#38bdf8" />
          <strong>Open .timeline Project</strong>
          <span>Resume an offline portable project archive</span>
        </button>
      </div>

      <div className="quickstart-footer">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <FilmSlate size={14} /> 100% Local-First WebGPU & WebCodecs Export
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Waveform size={14} /> Auto-Ducking · Speed Ramps · Sway Motion
        </span>
      </div>
    </div>
  );
}

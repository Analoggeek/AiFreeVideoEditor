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
            <p>Drop media anywhere, load a 1-click demo, or launch a local AI tool.</p>
          </div>
        </div>
        <button type="button" className="cutaura-cmd-trigger" onClick={onOpenCommandPalette}>
          <span>Quick Edit</span>
          <span className="cutaura-kbd">⌘K</span>
        </button>
      </div>

      <div className="quickstart-grid">
        <button type="button" className="quickstart-tile is-primary" onClick={onUploadClick}>
          <CloudArrowUp size={20} weight="duotone" color="#ff6b3d" />
          <strong>Upload Media</strong>
          <span>MP4, MOV, PNG, MP3, WAV</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onLoadDemo}>
          <Sparkle size={20} weight="duotone" color="#f59e0b" />
          <strong>1-Click Demo</strong>
          <span>Load sample &amp; captions</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onOpenVoiceCaptions}>
          <ClosedCaptioning size={20} weight="duotone" color="#22c55e" />
          <strong>Voice &amp; Captions</strong>
          <span>Kokoro TTS &amp; Whisper</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onOpenRepair}>
          <MagicWand size={20} weight="duotone" color="#fb7185" />
          <strong>AI Repair &amp; 4×</strong>
          <span>Watermark &amp; HD upscale</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onOpenTemplates}>
          <Layout size={20} weight="duotone" color="#fbbf24" />
          <strong>Beat Templates</strong>
          <span>3D Cards &amp; Vortex</span>
        </button>

        <button type="button" className="quickstart-tile" onClick={onImportProject}>
          <FolderOpen size={20} weight="duotone" color="#e2e8f0" />
          <strong>Open .timeline</strong>
          <span>Resume saved project</span>
        </button>
      </div>

      <div className="quickstart-footer">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <FilmSlate size={13} /> Local WebGPU &amp; 4K WebCodecs Export
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Waveform size={13} /> Auto-Ducking · Speed Ramps · Sway
        </span>
      </div>
    </div>
  );
}

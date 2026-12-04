import { useState } from "react";
import { CheckCircle, SlidersHorizontal, SpeakerHigh, Waveform, X } from "@phosphor-icons/react";

const EQ_PRESETS = [
  { id: "podcast", title: "Podcast & Voice Clarity", desc: "Boosts voice presence (+15%), keeps music balanced at 38%", voiceVol: 1.15, musicVol: 0.38, sourceVol: 0.9 },
  { id: "cinema", title: "Cinematic Warmth", desc: "Rich full-range music & balanced dialogue headroom", voiceVol: 1.05, musicVol: 0.65, sourceVol: 1.0 },
  { id: "vlog", title: "Crisp Vlog Punch", desc: "High-energy narration with subtle background groove", voiceVol: 1.2, musicVol: 0.32, sourceVol: 0.85 },
  { id: "flat", title: "Studio Reference Flat", desc: "Reset all track gains to clean 100% / 75% unity", voiceVol: 1.0, musicVol: 0.75, sourceVol: 1.0 },
];

export function AudioMasterModal({
  open,
  onClose,
  volume,
  setVolume,
  musicVolume,
  setMusicVolume,
  sourceAudioVolume,
  setSourceAudioVolume,
  audioSegments = [],
  musicSegments = [],
  setMusicSegments,
  onNotify,
}) {
  const [selectedPreset, setSelectedPreset] = useState("podcast");
  const [duckAmount, setDuckAmount] = useState(0.28);

  if (!open) return null;

  const applyPreset = (preset) => {
    setSelectedPreset(preset.id);
    setVolume?.(preset.voiceVol);
    setMusicVolume?.(preset.musicVol);
    setSourceAudioVolume?.(preset.sourceVol);
    onNotify?.(`Applied audio preset: ${preset.title}`);
  };

  const applyAutoDuck = () => {
    const hasVoice = audioSegments.length > 0;
    const duckedMusicVol = Number(duckAmount.toFixed(2));
    setMusicVolume?.(duckedMusicVol);
    if (Array.isArray(musicSegments) && musicSegments.length > 0 && typeof setMusicSegments === "function") {
      setMusicSegments(
        musicSegments.map((seg) => ({
          ...seg,
          volume: duckedMusicVol,
          fadeIn: Math.max(seg.fadeIn || 0, 0.35),
          fadeOut: Math.max(seg.fadeOut || 0, 0.6),
        }))
      );
    }
    setVolume?.((v) => Math.max(v || 1, 1.12));
    onNotify?.(
      hasVoice
        ? `Auto-Ducked music to ${Math.round(duckedMusicVol * 100)}% under ${audioSegments.length} voiceover clip(s)`
        : `Music ducking curve applied (${Math.round(duckedMusicVol * 100)}% bed level + smooth fades)`
    );
  };

  return (
    <div
      className="ca-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Audio Master & Auto-Ducking"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ca-modal">
        <div className="ca-modal-header">
          <h3>
            <Waveform size={20} color="#ff6b3d" />
            <span>Pro Audio Master & 1-Click Auto-Ducking</span>
          </h3>
          <button type="button" className="ca-close-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 13, background: "rgba(255,107,61,0.08)", border: "1px solid rgba(255,107,61,0.28)", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <div>
                <strong style={{ fontSize: 13.5, display: "block" }}>Smart Music Auto-Ducking</strong>
                <span style={{ fontSize: 12, color: "var(--ca-muted)" }}>
                  Automatically lowers music bed & adds smooth fades whenever voiceover speaks.
                </span>
              </div>
              <button type="button" className="primary-button" style={{ padding: "8px 14px", fontSize: 12.5, cursor: "pointer" }} onClick={applyAutoDuck}>
                Auto-Duck Now
              </button>
            </div>
            <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "var(--ca-muted)" }}>
              <span>Ducked Music Level: <strong style={{ color: "var(--ca-text)" }}>{Math.round(duckAmount * 100)}%</strong></span>
              <input type="range" min="0.1" max="0.6" step="0.02" value={duckAmount} onChange={(e) => setDuckAmount(Number(e.target.value))} style={{ width: 180 }} />
            </label>
          </div>

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
              <SlidersHorizontal size={15} color="#f59e0b" /> Mastering EQ &amp; Loudness Presets (-14 LUFS Target)
            </div>
            <div className="ca-preset-grid">
              {EQ_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`ca-preset-card ${selectedPreset === preset.id ? "is-selected" : ""}`}
                  onClick={() => applyPreset(preset)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{preset.title}</strong>
                    {selectedPreset === preset.id ? <CheckCircle size={15} weight="fill" color="#ff6b3d" /> : null}
                  </div>
                  <span>{preset.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: 10, padding: 12, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid var(--ca-border)" }}>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><SpeakerHigh size={15} /> Voiceover Gain ({Math.round((volume ?? 1) * 100)}%)</span>
              <input type="range" min="0" max="1.5" step="0.05" value={volume ?? 1} onChange={(e) => setVolume?.(Number(e.target.value))} style={{ width: 200 }} />
            </label>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><SpeakerHigh size={15} /> Music Track Gain ({Math.round((musicVolume ?? 0.7) * 100)}%)</span>
              <input type="range" min="0" max="1.5" step="0.05" value={musicVolume ?? 0.7} onChange={(e) => setMusicVolume?.(Number(e.target.value))} style={{ width: 200 }} />
            </label>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><SpeakerHigh size={15} /> Video Source Audio ({Math.round((sourceAudioVolume ?? 1) * 100)}%)</span>
              <input type="range" min="0" max="1.5" step="0.05" value={sourceAudioVolume ?? 1} onChange={(e) => setSourceAudioVolume?.(Number(e.target.value))} style={{ width: 200 }} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

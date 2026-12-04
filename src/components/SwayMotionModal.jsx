import { useState } from "react";
import { Sparkle, VideoCamera, X } from "@phosphor-icons/react";

const SWAY_PRESETS = [
  { id: "gentle", title: "Gentle Handheld", desc: "Subtle natural breathing camera sway", ampX: 1.8, ampY: 1.2, rot: 0.7, scale: 1.04, freq: 1.2 },
  { id: "dreamy", title: "Dreamy Float", desc: "Slow atmospheric horizontal drift", ampX: 3.4, ampY: 1.8, rot: 1.1, scale: 1.07, freq: 0.7 },
  { id: "bounce", title: "Beat Pulse", desc: "Energetic rhythmic motion for music edits", ampX: 2.2, ampY: 3.0, rot: 1.6, scale: 1.08, freq: 2.4 },
  { id: "drift", title: "Cinematic Dolly Drift", desc: "Smooth zoom-in with slight horizon tilt", ampX: 2.5, ampY: 0.8, rot: 0.5, scale: 1.1, freq: 0.5 },
];

export function SwayMotionModal({ open, onClose, segment, onUpdateSegment, onNotify }) {
  const [presetId, setPresetId] = useState("gentle");
  const [intensity, setIntensity] = useState(1);

  if (!open) return null;

  const applySway = (preset) => {
    setPresetId(preset.id);
    if (!segment) {
      onNotify?.("Select a video or photo clip on the timeline first to apply Sway Motion.");
      return;
    }
    const duration = Math.max(0.5, Number(segment.duration) || 2);
    const steps = Math.max(4, Math.min(16, Math.round(duration * preset.freq * 2)));
    const keyframes = [];
    for (let i = 0; i <= steps; i += 1) {
      const progress = i / steps;
      const phase = progress * Math.PI * 2 * Math.max(1, preset.freq);
      const time = Number((progress * duration).toFixed(3));
      keyframes.push({
        time,
        x: Number((Math.sin(phase) * preset.ampX * intensity).toFixed(2)),
        y: Number((Math.cos(phase * 0.85) * preset.ampY * intensity).toFixed(2)),
        scale: Number((1 + (preset.scale - 1) * intensity + Math.sin(phase * 0.5) * 0.015 * intensity).toFixed(3)),
        rotation: Number((Math.sin(phase * 0.7) * preset.rot * intensity).toFixed(2)),
      });
    }
    onUpdateSegment?.(segment.id, {
      swayMotion: { preset: preset.id, intensity, enabled: true },
      keyframes,
    });
    onNotify?.(`Applied ${preset.title} (${keyframes.length} smooth keyframes) to clip!`);
    onClose();
  };

  const clearSway = () => {
    if (!segment) return;
    onUpdateSegment?.(segment.id, {
      swayMotion: null,
      keyframes: [],
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      scale: 1,
    });
    onNotify?.("Cleared Sway Motion keyframes from selected clip.");
    onClose();
  };

  return (
    <div
      className="ca-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Sway Motion Engine"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ca-modal">
        <div className="ca-modal-header">
          <h3>
            <VideoCamera size={20} color="#ff6b3d" />
            <span>Sway Motion & Procedural Camera Presets</span>
          </h3>
          <button type="button" className="ca-close-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: "var(--ca-muted)" }}>
          {segment
            ? `Target clip: "${segment.name || segment.id}" (${(segment.duration || 0).toFixed(1)}s). Generates smooth preview & export keyframes.`
            : "No clip selected. Add or click a video/image clip on the timeline to apply Sway Motion."}
        </p>

        <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, padding: "10px 12px", borderRadius: 11, background: "rgba(255,255,255,0.035)", border: "1px solid var(--ca-border)" }}>
          <span>Motion Intensity: <strong>{Math.round(intensity * 100)}%</strong></span>
          <input type="range" min="0.4" max="2.0" step="0.1" value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} style={{ width: 200 }} />
        </label>

        <div className="ca-preset-grid">
          {SWAY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`ca-preset-card ${presetId === preset.id ? "is-selected" : ""}`}
              onClick={() => applySway(preset)}
            >
              <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Sparkle size={14} color="#f59e0b" weight="fill" /> {preset.title}
              </strong>
              <span>{preset.desc}</span>
            </button>
          ))}
        </div>

        {segment ? (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="cutaura-tool-pill" onClick={clearSway}>
              Reset Clip Motion
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

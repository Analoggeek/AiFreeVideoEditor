import { Keyboard, X } from "@phosphor-icons/react";
import { getPrimaryShortcutModifier } from "../lib/editorShortcuts.js";

export function ShortcutsModal({ open, onClose }) {
  if (!open) return null;
  const mod = getPrimaryShortcutModifier();
  const rows = [
    ["Quick Command Palette", `${mod} + K`],
    ["Play / Pause Preview", "Space"],
    ["Split Clip at Playhead", `${mod} + B`],
    ["Duplicate Selected Clip", `${mod} + D`],
    ["Undo Last Edit", `${mod} + Z`],
    ["Redo Edit", `${mod} + Shift + Z`],
    ["Delete Selected Clip", "Delete / Backspace"],
    ["Add Timeline Marker", "M"],
    ["Open Markers Panel", "Shift + M"],
    ["Zoom Timeline In / Out", "+ / -"],
    ["Fit Entire Timeline", "Shift + Z"],
    ["Shortcuts Cheat Sheet", "?"],
  ];

  return (
    <div
      className="ca-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ca-modal">
        <div className="ca-modal-header">
          <h3>
            <Keyboard size={20} color="#22d3ee" />
            <span>Keyboard Shortcuts</span>
          </h3>
          <button type="button" className="ca-close-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="ca-shortcut-grid">
          {rows.map(([label, keys]) => (
            <div className="ca-shortcut-row" key={label}>
              <span>{label}</span>
              <span className="cutaura-kbd">{keys}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

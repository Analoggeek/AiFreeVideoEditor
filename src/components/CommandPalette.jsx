import { useEffect, useMemo, useRef, useState } from "react";
import { Command, Lightning, X } from "@phosphor-icons/react";

export function CommandPalette({ open, onClose, commands = [] }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelectedIndex(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => {
      const hay = `${cmd.label} ${cmd.category || ""} ${cmd.keywords || ""}`.toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });
  }, [commands, query]);

  if (!open) return null;

  const runItem = (item) => {
    if (!item || item.disabled) return;
    onClose();
    item.run?.();
  };

  return (
    <div
      className="ca-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ca-modal" style={{ maxWidth: 580 }}>
        <div className="ca-modal-header">
          <h3>
            <Command size={19} color="#ff6b3d" />
            <span>CutAura Quick Command & Local AI Bar</span>
          </h3>
          <button type="button" className="ca-close-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <input
          ref={inputRef}
          className="ca-cmd-input"
          type="text"
          placeholder="Type a command or intent: 'split', '9:16', 'auto duck', 'sway', 'light theme', 'export'..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              onClose();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setSelectedIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              runItem(filtered[selectedIndex] || filtered[0]);
            }
          }}
        />

        <div className="ca-cmd-list">
          {filtered.length === 0 ? (
            <div style={{ padding: 18, textAlign: "center", color: "var(--ca-muted)", fontSize: 13 }}>
              No matching commands for “{query}”. Try “split”, “export”, “audio”, “sway”, or “theme”.
            </div>
          ) : (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                type="button"
                disabled={cmd.disabled}
                className={`ca-cmd-item ${idx === selectedIndex ? "is-active" : ""}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => runItem(cmd)}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                  <Lightning size={15} color="#ff6b3d" weight="duotone" />
                  <span>
                    <strong style={{ display: "block", fontSize: 13 }}>{cmd.label}</strong>
                    {cmd.category ? <small style={{ color: "var(--ca-muted)", fontSize: 11 }}>{cmd.category}</small> : null}
                  </span>
                </span>
                {cmd.shortcut ? <span className="cutaura-kbd">{cmd.shortcut}</span> : null}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

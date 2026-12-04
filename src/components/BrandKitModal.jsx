import { useRef } from "react";
import { Check, Palette, Plus, Sparkle, UploadSimple, X } from "@phosphor-icons/react";
import { BUILTIN_CAPTION_STYLE_PRESETS } from "../lib/captionStyles.js";
import { CAPTION_FONT_CATALOG } from "../lib/captionFonts.js";

export function BrandKitModal({
  open,
  onClose,
  brandKits = [],
  activeKitId,
  onSelectKit,
  onUpdateKit,
  onAddKit,
  onApplyToProject,
  onInsertOverlay,
}) {
  const logoInputRef = useRef(null);
  if (!open) return null;

  const activeKit = brandKits.find((k) => k.id === activeKitId) || brandKits[0];
  if (!activeKit) return null;

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateKit(activeKit.id, { logoDataUrl: reader.result, showWatermark: true });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="ca-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Channel Brand Kit"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ca-modal" style={{ maxWidth: 680 }}>
        <div className="ca-modal-header">
          <h3>
            <Palette size={20} color="#ff6b3d" />
            <span>Channel Brand Kit</span>
          </h3>
          <button type="button" className="ca-close-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: "0 0 12px", fontSize: 12.5, opacity: 0.85 }}>
          Keep colors, fonts, caption identity, and channel watermark consistent across every cut and Auto-Edit.
        </p>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {brandKits.map((kit) => (
            <button
              key={kit.id}
              type="button"
              className={`ca-preset-card ${kit.id === activeKit.id ? "is-active" : ""}`}
              style={{
                padding: "7px 11px",
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                width: "auto",
              }}
              onClick={() => onSelectKit(kit.id)}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: kit.accentColor || "#ff6b3d",
                  display: "inline-block",
                }}
              />
              <strong style={{ fontSize: 12 }}>{kit.name}</strong>
              {kit.id === activeKit.id ? <Check size={13} weight="bold" /> : null}
            </button>
          ))}
          <button
            type="button"
            className="ca-preset-card"
            style={{ padding: "7px 11px", display: "inline-flex", alignItems: "center", gap: 5, width: "auto" }}
            onClick={onAddKit}
          >
            <Plus size={13} weight="bold" />
            <strong style={{ fontSize: 12 }}>New Kit</strong>
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 14, alignItems: "start" }}>
          <div style={{ display: "grid", gap: 10 }}>
            <label style={{ display: "grid", gap: 4, fontSize: 12 }}>
              <span>Kit / Channel Name</span>
              <input
                type="text"
                value={activeKit.name}
                onChange={(e) => onUpdateKit(activeKit.id, { name: e.target.value })}
                style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--ca-border)", background: "var(--ca-surface-solid)", color: "var(--ca-text)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: 12 }}>
              <span>Channel Watermark Handle</span>
              <input
                type="text"
                value={activeKit.channelHandle || ""}
                placeholder="@YourChannel"
                onChange={(e) => onUpdateKit(activeKit.id, { channelHandle: e.target.value })}
                style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--ca-border)", background: "var(--ca-surface-solid)", color: "var(--ca-text)" }}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
              <label style={{ display: "grid", gap: 4, fontSize: 11.5 }}>
                <span>Text</span>
                <input type="color" value={activeKit.primaryColor || "#ffffff"} onChange={(e) => onUpdateKit(activeKit.id, { primaryColor: e.target.value })} style={{ width: "100%", height: 32, borderRadius: 6, border: "1px solid var(--ca-border)" }} />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: 11.5 }}>
                <span>Brand Accent</span>
                <input type="color" value={activeKit.accentColor || "#ff6b3d"} onChange={(e) => onUpdateKit(activeKit.id, { accentColor: e.target.value })} style={{ width: "100%", height: 32, borderRadius: 6, border: "1px solid var(--ca-border)" }} />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: 11.5 }}>
                <span>Keyword Glow</span>
                <input type="color" value={activeKit.highlightColor || "#ffe600"} onChange={(e) => onUpdateKit(activeKit.id, { highlightColor: e.target.value })} style={{ width: "100%", height: 32, borderRadius: 6, border: "1px solid var(--ca-border)" }} />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={{ display: "grid", gap: 4, fontSize: 12 }}>
                <span>Caption Font</span>
                <select
                  value={activeKit.fontId || "montserrat-black"}
                  onChange={(e) => onUpdateKit(activeKit.id, { fontId: e.target.value })}
                  style={{ padding: "7px 8px", borderRadius: 8, border: "1px solid var(--ca-border)", background: "var(--ca-surface-solid)", color: "var(--ca-text)" }}
                >
                  {CAPTION_FONT_CATALOG.slice(0, 16).map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: 12 }}>
                <span>Caption Base Preset</span>
                <select
                  value={activeKit.captionPresetId || "hormozi"}
                  onChange={(e) => onUpdateKit(activeKit.id, { captionPresetId: e.target.value })}
                  style={{ padding: "7px 8px", borderRadius: 8, border: "1px solid var(--ca-border)", background: "var(--ca-surface-solid)", color: "var(--ca-text)" }}
                >
                  {BUILTIN_CAPTION_STYLE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.name || p.id}</option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(activeKit.showWatermark)}
                  onChange={(e) => onUpdateKit(activeKit.id, { showWatermark: e.target.checked })}
                  style={{ accentColor: "#ff6b3d" }}
                />
                <span>Show corner channel badge on preview</span>
              </label>
              <button
                type="button"
                className="panel-secondary"
                style={{ padding: "5px 10px", fontSize: 11.5, display: "inline-flex", alignItems: "center", gap: 5 }}
                onClick={() => logoInputRef.current?.click()}
              >
                <UploadSimple size={14} /> Upload Logo
              </button>
              <input ref={logoInputRef} type="file" accept="image/*" hidden onChange={handleLogoUpload} />
            </div>
          </div>

          <div
            style={{
              borderRadius: 14,
              padding: 16,
              minHeight: 195,
              background: "linear-gradient(155deg, #12151f, #090b10)",
              border: `1px solid ${activeKit.accentColor || "#ff6b3d"}55`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "4px 9px", borderRadius: 999, background: "rgba(255,255,255,0.08)", fontSize: 11, color: "#fff" }}>
                {activeKit.logoDataUrl ? (
                  <img src={activeKit.logoDataUrl} alt="Channel logo" style={{ width: 16, height: 16, borderRadius: 4, objectFit: "cover" }} />
                ) : (
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: activeKit.accentColor }} />
                )}
                <span>{activeKit.channelHandle || activeKit.name}</span>
              </div>
              <span style={{ fontSize: 10.5, opacity: 0.65, color: "#fff" }}>Live Preview</span>
            </div>

            <div style={{ textAlign: "center", padding: "14px 6px" }}>
              <div
                style={{
                  fontWeight: 900,
                  fontSize: 21,
                  lineHeight: 1.15,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                  color: activeKit.primaryColor || "#ffffff",
                  textShadow: "0 3px 12px rgba(0,0,0,0.9)",
                  WebkitTextStroke: "1px #000",
                }}
              >
                YOUR STORY{" "}
                <span style={{ color: activeKit.highlightColor || "#ffe600" }}>STANDS OUT</span>
              </div>
            </div>

            <div style={{ display: "grid", gap: 6 }}>
              <button
                type="button"
                className="export-button"
                style={{ width: "100%", justifyContent: "center", padding: "9px 12px", fontSize: 12.5, display: "inline-flex", alignItems: "center", gap: 6 }}
                onClick={() => {
                  onApplyToProject(activeKit);
                  onClose();
                }}
              >
                <Sparkle size={15} weight="fill" />
                Apply Brand Kit to Captions
              </button>
              {onInsertOverlay ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  <button
                    type="button"
                    className="panel-secondary"
                    style={{ fontSize: 11, padding: "6px 8px", justifyContent: "center" }}
                    onClick={() => {
                      onInsertOverlay(activeKit, "lower-third");
                      onClose();
                    }}
                  >
                    + Lower-Third
                  </button>
                  <button
                    type="button"
                    className="panel-secondary"
                    style={{ fontSize: 11, padding: "6px 8px", justifyContent: "center" }}
                    onClick={() => {
                      onInsertOverlay(activeKit, "hook");
                      onClose();
                    }}
                  >
                    + Hook Title Card
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

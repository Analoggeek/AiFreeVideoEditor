function escapeSvg(value = "") {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function svgToPngBlob(svg, width, height) {
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return svgBlob;
    ctx.drawImage(img, 0, 0, width, height);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return pngBlob || svgBlob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function createBrandedOverlayAsset(brandKit, variant = "lower-third", customTitle = "") {
  const accent = brandKit?.accentColor || "#ff6b3d";
  const highlight = brandKit?.highlightColor || "#ffe600";
  const primary = brandKit?.primaryColor || "#ffffff";
  const handle = escapeSvg(brandKit?.channelHandle || "@CutAuraCreator");
  const title = escapeSvg(customTitle || brandKit?.name || "CutAura Studio");

  const isHook = variant === "hook";
  const width = isHook ? 920 : 860;
  const height = isHook ? 240 : 190;

  const svg = isHook
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0b0e16" stop-opacity="0.94"/>
            <stop offset="100%" stop-color="#171b28" stop-opacity="0.94"/>
          </linearGradient>
        </defs>
        <rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="28" fill="url(#bg)" stroke="${accent}" stroke-width="4"/>
        <rect x="38" y="42" width="12" height="${height - 84}" rx="6" fill="${highlight}"/>
        <text x="72" y="108" fill="${primary}" font-family="Montserrat, Inter, system-ui, sans-serif" font-size="48" font-weight="900">${title}</text>
        <text x="72" y="164" fill="${highlight}" font-family="Inter, system-ui, sans-serif" font-size="28" font-weight="700">${handle}</text>
      </svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <rect x="10" y="14" width="${width - 20}" height="${height - 28}" rx="22" fill="#0b0e15" fill-opacity="0.92" stroke="${accent}" stroke-width="3"/>
        <circle cx="72" cy="95" r="24" fill="${accent}"/>
        <polygon points="65,83 86,95 65,107" fill="#ffffff"/>
        <text x="118" y="88" fill="${primary}" font-family="Poppins, Inter, system-ui, sans-serif" font-size="38" font-weight="800">${title}</text>
        <text x="118" y="132" fill="${highlight}" font-family="Inter, system-ui, sans-serif" font-size="24" font-weight="700">${handle}</text>
      </svg>`;

  const blob = await svgToPngBlob(svg, width, height);
  const src = URL.createObjectURL(blob);
  return {
    id: `brand-card-${Date.now().toString(36)}`,
    type: "image",
    name: `${brandKit?.name || "Brand"} · ${isHook ? "Hook Card" : "Lower-Third"}`,
    src,
    thumbnail: src,
    blob,
    width,
    height,
    duration: 3.5,
    generatedBy: "brand-kit",
  };
}

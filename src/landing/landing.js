const BASE = (import.meta.env?.BASE_URL || "/").replace(/\/$/, "");
const asset = (path) => `${BASE}${path.startsWith("/") ? path : `/${path}`}`;

document.documentElement.classList.add("js-ready");

// 1. Sticky Navigation Scroll State & Mobile Drawer
const siteNav = document.getElementById("site-nav");
const mobileToggle = document.getElementById("nav-mobile-toggle");
const mobileDrawer = document.getElementById("mobile-drawer");

function updateNavScroll() {
  if (!siteNav) return;
  siteNav.classList.toggle("is-scrolled", window.scrollY > 18);
}
window.addEventListener("scroll", updateNavScroll, { passive: true });
updateNavScroll();

if (mobileToggle && mobileDrawer) {
  mobileToggle.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("is-open");
    mobileToggle.setAttribute("aria-expanded", String(open));
  });
  mobileDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.classList.remove("is-open");
      mobileToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// 2. Scroll Reveal Observer
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealEls = document.querySelectorAll(".reveal");

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// 3. Subtle Image Parallax
const parallaxTargets = document.querySelectorAll("[data-parallax]");
if (!prefersReducedMotion && parallaxTargets.length) {
  let ticking = false;
  const onScrollParallax = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const vh = window.innerHeight || 900;
      parallaxTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const speed = Number(el.dataset.parallax) || 14;
        const shift = Math.max(-20, Math.min(20, centerOffset * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.04)`;
      });
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScrollParallax, { passive: true });
  onScrollParallax();
}

// 4. Hero Interactive Editor Showcase
const heroShowcase = document.getElementById("hero-showcase");
const stageVideo = document.getElementById("stage-video");
const stageImage = document.getElementById("stage-image");
const stageBadge = document.getElementById("stage-badge");
const stageCaption = document.getElementById("stage-caption");
const stageTimecode = document.getElementById("stage-timecode");
const transportPlayBtn = document.getElementById("transport-play-btn");
const inspectorM1Label = document.getElementById("insp-m1-label");
const inspectorM1Val = document.getElementById("insp-m1-val");
const inspectorM2Label = document.getElementById("insp-m2-label");
const inspectorM2Val = document.getElementById("insp-m2-val");
const inspectorM3Label = document.getElementById("insp-m3-label");
const inspectorM3Val = document.getElementById("insp-m3-val");

const HERO_MODES = {
  auto: {
    badge: "SMART AUTO-EDIT · DEAD AIR TRIMMED",
    captionHtml: "RAW FOOTAGE <em>→ TIGHT CUTS · AUTO COLOR</em>",
    video: asset("/assets/templates/3d-transform-beat/preview.mp4"),
    poster: asset("/assets/sample-portrait.png"),
    useVideo: true,
    m1: ["Dead Air Removed", "-24.6s Silence (>0.7s)"],
    m2: ["Pacing & Transitions", "Beat Cuts · Fade / Zoom / Wipe"],
    m3: ["Color & Output", "Auto-Cinema LUT · 4K WebCodecs"],
  },
  captions: {
    badge: "WHISPER ONNX · AIFICAPTION STYLES",
    captionHtml: "EVERY WORD <em>DESERVES ATTENTION</em>",
    poster: asset("/assets/sample-portrait.png"),
    useVideo: false,
    m1: ["Speech Model", "Whisper Small q8 (Local WASM)"],
    m2: ["Style Preset", "Hormozi Punch · Montserrat Black"],
    m3: ["Languages", "English, Hindi (हिन्दी) & 15+"],
  },
  speed: {
    badge: "BEZIER SPEED RAMP · PITCH LOCKED",
    captionHtml: "HERO RAMP · <em>0.35× SLOW → 4.0× BURST</em>",
    video: asset("/assets/templates/film-orbit-beat/preview.mp4"),
    poster: asset("/assets/effects/previews/cinematic-depth-hover.png"),
    useVideo: true,
    m1: ["Curve Mode", "Smooth Bezier (Hero Preset)"],
    m2: ["Velocity Range", "0.2× Slow-Mo to 8.0× Fast"],
    m3: ["Audio Sync", "Pitch-Preserved Time Stretch"],
  },
  audio: {
    badge: "PRO AUDIO MASTER · -14 LUFS",
    captionHtml: "MUSIC AUTO-DUCKED <em>-12 dB UNDER VOICE</em>",
    poster: asset("/assets/smart/ai-music-card-bg.webp"),
    useVideo: false,
    m1: ["Auto-Ducking", "28% Bed Level Under Voiceover"],
    m2: ["EQ Profile", "Podcast & Cinema Clarity"],
    m3: ["Export Mix", "48 kHz Stereo · WAV / AAC / MP3"],
  },
};

let heroPaused = false;
function setHeroMode(modeKey) {
  const mode = HERO_MODES[modeKey];
  if (!mode) return;

  document.querySelectorAll(".editor-mode-tab").forEach((tab) => {
    const active = tab.dataset.mode === modeKey;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  if (stageBadge) stageBadge.textContent = mode.badge;
  if (stageCaption) stageCaption.innerHTML = mode.captionHtml;
  if (inspectorM1Label) inspectorM1Label.textContent = mode.m1[0];
  if (inspectorM1Val) inspectorM1Val.textContent = mode.m1[1];
  if (inspectorM2Label) inspectorM2Label.textContent = mode.m2[0];
  if (inspectorM2Val) inspectorM2Val.textContent = mode.m2[1];
  if (inspectorM3Label) inspectorM3Label.textContent = mode.m3[0];
  if (inspectorM3Val) inspectorM3Val.textContent = mode.m3[1];

  if (stageVideo && stageImage) {
    if (mode.useVideo && mode.video) {
      stageImage.src = mode.poster;
      stageVideo.poster = mode.poster;
      if (stageVideo.getAttribute("data-src") !== mode.video) {
        stageVideo.src = mode.video;
        stageVideo.setAttribute("data-src", mode.video);
      }
      stageVideo.style.opacity = "1";
      stageImage.style.opacity = "0";
      if (!heroPaused && !prefersReducedMotion) {
        stageVideo.play().catch(() => {
          stageVideo.style.opacity = "0";
          stageImage.style.opacity = "1";
        });
      }
    } else {
      stageVideo.pause();
      stageVideo.style.opacity = "0";
      stageImage.src = mode.poster;
      stageImage.style.opacity = "1";
    }
  }
}

document.querySelectorAll(".editor-mode-tab").forEach((tab) => {
  tab.addEventListener("click", () => setHeroMode(tab.dataset.mode));
});

if (transportPlayBtn && heroShowcase) {
  transportPlayBtn.addEventListener("click", () => {
    heroPaused = !heroPaused;
    heroShowcase.classList.toggle("is-paused", heroPaused);
    transportPlayBtn.textContent = heroPaused ? "▶ Play Preview" : "❚❚ Pause Preview";
    if (stageVideo && stageVideo.style.opacity === "1") {
      if (heroPaused) stageVideo.pause();
      else stageVideo.play().catch(() => {});
    }
  });
}

// Live timecode ticker for the showcase
let demoSeconds = 4.12;
if (stageTimecode && !prefersReducedMotion) {
  window.setInterval(() => {
    if (heroPaused) return;
    demoSeconds = (demoSeconds + 0.2) % 18;
    const secs = Math.floor(demoSeconds);
    const frames = Math.floor((demoSeconds - secs) * 30);
    stageTimecode.textContent = `00:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")} / 00:18:00`;
  }, 200);
}

// 5. Bento: Speed Ramp Curve Preset Switcher
const speedPath = document.getElementById("bento-speed-path");
const speedDot1 = document.getElementById("bento-speed-dot1");
const speedDot2 = document.getElementById("bento-speed-dot2");
const SPEED_CURVES = {
  hero: {
    path: "M12 72 C 62 72, 84 16, 148 16 C 212 16, 232 64, 348 22",
    d1: [148, 16],
    d2: [232, 46],
  },
  bullet: {
    path: "M12 22 C 74 22, 108 74, 176 74 C 244 74, 276 22, 348 22",
    d1: [176, 74],
    d2: [276, 36],
  },
  montage: {
    path: "M12 68 C 52 14, 102 68, 168 20 C 228 70, 286 16, 348 44",
    d1: [168, 20],
    d2: [286, 28],
  },
};

document.querySelectorAll("[data-speed-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-speed-preset]").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const curve = SPEED_CURVES[btn.dataset.speedPreset];
    if (!curve || !speedPath) return;
    speedPath.setAttribute("d", curve.path);
    if (speedDot1) {
      speedDot1.setAttribute("cx", String(curve.d1[0]));
      speedDot1.setAttribute("cy", String(curve.d1[1]));
    }
    if (speedDot2) {
      speedDot2.setAttribute("cx", String(curve.d2[0]));
      speedDot2.setAttribute("cy", String(curve.d2[1]));
    }
  });
});

// 6. Bento: Channel Brand Kit Switcher
const BRAND_KITS = {
  "desi-creator-pro": {
    handle: "@CutAuraCreator",
    accent: "#C6FF5E",
    font: "Montserrat Black · Hormozi",
    headline: "ZERO DEAD AIR CUT",
    subline: "Lower-Third & Hook Card · 860×190 PNG",
  },
  "hindi-storyteller": {
    handle: "@HindiReels",
    accent: "#FFB703",
    font: "Poppins Black · Devanagari Bold",
    headline: "आज की कहानी शुरू करें",
    subline: "Bilingual Devanagari Title · Brand Safe",
  },
  "tech-minimal": {
    handle: "@TechReview",
    accent: "#19F0FF",
    font: "Anton · Boxed Creator",
    headline: "BENCHMARK BREAKDOWN",
    subline: "Crisp Studio LUT · FCP7 .XML Ready",
  },
  "cinema-film": {
    handle: "@CinemaIndia",
    accent: "#F5B942",
    font: "Oswald · Cinematic Film",
    headline: "CHAPTER 01 — THE FRAME",
    subline: "Letter-Spaced Grade · 2160p H.264",
  },
};

const kitHandleEl = document.getElementById("kit-preview-handle");
const kitDotEl = document.getElementById("kit-preview-dot");
const kitFontEl = document.getElementById("kit-preview-font");
const kitTitleEl = document.getElementById("kit-preview-title");
const kitSubEl = document.getElementById("kit-preview-sub");
const kitLowerEl = document.getElementById("kit-preview-lower");

document.querySelectorAll("[data-kit]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-kit]").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const kit = BRAND_KITS[btn.dataset.kit];
    if (!kit) return;
    if (kitHandleEl) kitHandleEl.textContent = kit.handle;
    if (kitDotEl) kitDotEl.style.background = kit.accent;
    if (kitFontEl) kitFontEl.textContent = kit.font;
    if (kitTitleEl) kitTitleEl.textContent = kit.headline;
    if (kitSubEl) kitSubEl.textContent = kit.subline;
    if (kitLowerEl) kitLowerEl.style.borderLeftColor = kit.accent;
  });
});

// 7. Section 4 — Interactive Caption Showcase
const CAPTION_STYLES = {
  hormozi: {
    name: "Hormozi Punch",
    meta: "Montserrat Black · #19F0FF Keyword Pop · Uppercase",
    img: asset("/assets/caption-previews/hormozi-0.webp"),
    words: ["THIS", "CHANGES", "EVERYTHING"],
    highlightColor: "#19F0FF",
    textColor: "#FFFFFF",
    fontFamily: '"MontserratBlackLocal", "Space Grotesk", sans-serif',
    fontSize: "clamp(24px, 3.2vw, 36px)",
    textTransform: "uppercase",
    boxBg: "transparent",
    boxBorder: "none",
    stroke: "2px #000000",
    glow: "0 4px 18px rgba(0, 0, 0, 0.92)",
  },
  mrbeast: {
    name: "MrBeast Hook",
    meta: "Anton · #FFE600 Impact · 4px Hard Outline",
    img: asset("/assets/caption-previews/mrbeast-0.webp"),
    words: ["24 HOURS", "RAW", "TO FINAL"],
    highlightColor: "#FFE600",
    textColor: "#FFFFFF",
    fontFamily: '"AntonLocal", "Space Grotesk", sans-serif',
    fontSize: "clamp(28px, 3.6vw, 42px)",
    textTransform: "uppercase",
    boxBg: "transparent",
    boxBorder: "none",
    stroke: "2.5px #000000",
    glow: "0 5px 18px rgba(0, 0, 0, 0.95)",
  },
  "devanagari-bold": {
    name: "Hindi / Devanagari Bold",
    meta: "Poppins Black · #FFB703 Accent · Devanagari Native",
    img: asset("/assets/caption-previews/devanagari-bold-0.webp"),
    words: ["आज", "हम", "सीखेंगे"],
    highlightColor: "#FFB703",
    textColor: "#FFFFFF",
    fontFamily: '"PoppinsBlackLocal", "Inter", sans-serif',
    fontSize: "clamp(26px, 3.2vw, 36px)",
    textTransform: "none",
    boxBg: "rgba(7, 9, 13, 0.36)",
    boxBorder: "none",
    stroke: "1.5px #000000",
    glow: "0 4px 16px rgba(0, 0, 0, 0.9)",
  },
  karaoke: {
    name: "Karaoke Pop",
    meta: "Poppins Bold · #FF4D8D Word Sweep · Beat Synced",
    img: asset("/assets/caption-previews/karaoke-0.webp"),
    words: ["EVERY", "SINGLE", "BEAT"],
    highlightColor: "#FF4D8D",
    textColor: "#FFFFFF",
    fontFamily: '"PoppinsBlackLocal", "Space Grotesk", sans-serif',
    fontSize: "clamp(24px, 3vw, 34px)",
    textTransform: "uppercase",
    boxBg: "transparent",
    boxBorder: "none",
    stroke: "1.8px #000000",
    glow: "0 4px 18px rgba(255, 77, 141, 0.35)",
  },
  boxed: {
    name: "Boxed Creator",
    meta: "Poppins · High-Contrast Pill · #FFE600 Highlight",
    img: asset("/assets/caption-previews/boxed-0.webp"),
    words: ["CLEAN", "STUDIO", "CONTRAST"],
    highlightColor: "#FFE600",
    textColor: "#FFFFFF",
    fontFamily: '"PoppinsBlackLocal", "Inter", sans-serif',
    fontSize: "clamp(20px, 2.5vw, 28px)",
    textTransform: "uppercase",
    boxBg: "rgba(11, 11, 15, 0.92)",
    boxBorder: "1.5px solid #FFE600",
    stroke: "0px transparent",
    glow: "0 8px 24px rgba(0, 0, 0, 0.7)",
  },
  neon: {
    name: "Neon Glow",
    meta: "Righteous · #FF4DFF + #00F5D4 Electric Glow",
    img: asset("/assets/caption-previews/neon-0.webp"),
    words: ["ELECTRIC", "NIGHT", "CUTS"],
    highlightColor: "#FF4DFF",
    textColor: "#F4F7FF",
    fontFamily: '"RighteousLocal", "Space Grotesk", sans-serif',
    fontSize: "clamp(24px, 3vw, 34px)",
    textTransform: "uppercase",
    boxBg: "rgba(7, 11, 20, 0.56)",
    boxBorder: "1.5px solid #00F5D4",
    stroke: "0px transparent",
    glow: "0 0 18px rgba(255, 77, 255, 0.65)",
  },
};

const capLiveWords = document.getElementById("cap-live-words");
const capMetaEl = document.getElementById("cap-active-meta");
const capPreviewThumb = document.getElementById("cap-active-thumb");
const capPreviewName = document.getElementById("cap-active-name");
let activeCapKey = "hormozi";
let activeWordIndex = 0;

function renderCaptionWords() {
  const style = CAPTION_STYLES[activeCapKey];
  if (!style || !capLiveWords) return;

  capLiveWords.style.fontFamily = style.fontFamily;
  capLiveWords.style.fontSize = style.fontSize;
  capLiveWords.style.textTransform = style.textTransform;
  capLiveWords.style.background = style.boxBg;
  capLiveWords.style.border = style.boxBorder;
  capLiveWords.style.borderRadius = "10px";
  capLiveWords.style.textShadow = style.glow;
  capLiveWords.style.webkitTextStroke = style.stroke;

  capLiveWords.innerHTML = style.words
    .map((word, idx) => {
      const lit = idx === activeWordIndex;
      const color = lit ? style.highlightColor : style.textColor;
      return `<span class="word${lit ? " is-lit" : ""}" style="color:${color}">${word}</span>`;
    })
    .join(" ");
}

function selectCaptionStyle(key) {
  const style = CAPTION_STYLES[key];
  if (!style) return;
  activeCapKey = key;
  activeWordIndex = 0;

  document.querySelectorAll(".caption-style-btn").forEach((btn) => {
    const active = btn.dataset.cap === key;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  if (capMetaEl) capMetaEl.textContent = style.meta;
  if (capPreviewThumb) {
    capPreviewThumb.src = style.img;
    capPreviewThumb.alt = `${style.name} caption preview`;
  }
  if (capPreviewName) capPreviewName.textContent = style.name;
  renderCaptionWords();
}

document.querySelectorAll(".caption-style-btn").forEach((btn) => {
  btn.addEventListener("click", () => selectCaptionStyle(btn.dataset.cap));
});

selectCaptionStyle("hormozi");
if (!prefersReducedMotion) {
  window.setInterval(() => {
    const words = CAPTION_STYLES[activeCapKey]?.words || [];
    if (!words.length) return;
    activeWordIndex = (activeWordIndex + 1) % words.length;
    renderCaptionWords();
  }, 850);
}

// 8. Section 5 — Raw vs Edited Comparison Slider
const compareRange = document.getElementById("ca-compare-range");
const compareAfter = document.getElementById("ca-compare-after");
const compareDivider = document.getElementById("ca-compare-divider");
const comparePct = document.getElementById("ca-compare-pct");

function setCompareSplit(pct) {
  const val = Math.max(4, Math.min(96, Number(pct) || 50));
  if (compareAfter) compareAfter.style.clipPath = `inset(0 0 0 ${val}%)`;
  if (compareDivider) compareDivider.style.left = `${val}%`;
  if (comparePct) comparePct.textContent = `${Math.round(val)}% SPLIT`;
  if (compareRange && Number(compareRange.value) !== val) {
    compareRange.value = String(val);
  }
}

if (compareRange) {
  compareRange.addEventListener("input", () => setCompareSplit(compareRange.value));
  setCompareSplit(compareRange.value || 50);
}

// 9. Section 7 — Copy Platform Build Commands
document.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copyCmd;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const original = btn.textContent;
      btn.textContent = "Copied";
      window.setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    } catch {
      // Clipboard fallback ignored when restricted
    }
  });
});

// 10. Section 9 — FAQ Accordion
document.querySelectorAll(".faq-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const item = trigger.closest(".faq-item");
    if (!item) return;
    const isOpen = item.getAttribute("data-open") === "true";
    const next = !isOpen;
    item.setAttribute("data-open", String(next));
    trigger.setAttribute("aria-expanded", String(next));
  });
});

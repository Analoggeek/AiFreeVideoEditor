const TASTE_STORAGE_KEY = "cutaura_director_taste_v1";
const BRAND_KITS_STORAGE_KEY = "cutaura_brand_kits_v1";
const ACTIVE_KIT_STORAGE_KEY = "cutaura_active_brand_kit_v1";

export const DEFAULT_TASTE_PROFILE = {
  pacingPreset: "balanced", // "tight" | "balanced" | "cinematic"
  deadAirTrim: true,
  transitionMood: "dynamic", // "dynamic" | "clean" | "none"
  colorMood: "auto-cinema", // "auto-cinema" | "warm-indian" | "crisp-studio" | "none"
  defaultCaptionPresetId: "hormozi",
  rules: [
    "Cut pauses longer than 0.7s automatically",
    "Use punchy zoom cuts on key hooks",
  ],
};

export const BUILTIN_BRAND_KITS = [
  {
    id: "desi-creator-pro",
    name: "Desi Creator Pro",
    channelHandle: "@CutAuraCreator",
    primaryColor: "#ffffff",
    accentColor: "#ff6b3d",
    highlightColor: "#ffe600",
    fontId: "montserrat-black",
    captionPresetId: "hormozi",
    showWatermark: false,
    logoDataUrl: "",
  },
  {
    id: "hindi-storyteller",
    name: "Hindi Storyteller",
    channelHandle: "@HindiReels",
    primaryColor: "#ffffff",
    accentColor: "#ffb703",
    highlightColor: "#ffb703",
    fontId: "poppins-black",
    captionPresetId: "devanagari-bold",
    showWatermark: false,
    logoDataUrl: "",
  },
  {
    id: "tech-minimal",
    name: "Tech & SaaS Studio",
    channelHandle: "@TechReview",
    primaryColor: "#f8fafc",
    accentColor: "#19f0ff",
    highlightColor: "#19f0ff",
    fontId: "anton",
    captionPresetId: "boxed",
    showWatermark: false,
    logoDataUrl: "",
  },
  {
    id: "cinema-film",
    name: "Cinema Documentary",
    channelHandle: "@CinemaIndia",
    primaryColor: "#f5f5f5",
    accentColor: "#f5b942",
    highlightColor: "#f5b942",
    fontId: "oswald",
    captionPresetId: "cinematic",
    showWatermark: false,
    logoDataUrl: "",
  },
];

export function loadTasteProfile() {
  if (typeof window === "undefined") return { ...DEFAULT_TASTE_PROFILE };
  try {
    const raw = window.localStorage.getItem(TASTE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TASTE_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_TASTE_PROFILE,
      ...parsed,
      rules: Array.isArray(parsed?.rules) ? parsed.rules : DEFAULT_TASTE_PROFILE.rules,
    };
  } catch {
    return { ...DEFAULT_TASTE_PROFILE };
  }
}

export function saveTasteProfile(profile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TASTE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBrandKits() {
  if (typeof window === "undefined") return [...BUILTIN_BRAND_KITS];
  try {
    const raw = window.localStorage.getItem(BRAND_KITS_STORAGE_KEY);
    if (!raw) return [...BUILTIN_BRAND_KITS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...BUILTIN_BRAND_KITS];
  } catch {
    return [...BUILTIN_BRAND_KITS];
  }
}

export function saveBrandKits(kits) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BRAND_KITS_STORAGE_KEY, JSON.stringify(kits));
  } catch {
    // ignore storage quota errors
  }
}

export function loadActiveBrandKitId() {
  if (typeof window === "undefined") return BUILTIN_BRAND_KITS[0].id;
  try {
    return window.localStorage.getItem(ACTIVE_KIT_STORAGE_KEY) || BUILTIN_BRAND_KITS[0].id;
  } catch {
    return BUILTIN_BRAND_KITS[0].id;
  }
}

export function saveActiveBrandKitId(id) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_KIT_STORAGE_KEY, id);
  } catch {
    // ignore
  }
}

export function getPacingIntervalSeconds(pacingPreset = "balanced") {
  if (pacingPreset === "tight") return 2.1;
  if (pacingPreset === "cinematic") return 5.2;
  return 3.4;
}

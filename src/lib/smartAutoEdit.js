import { DEFAULT_COLOR_GRADE } from "./colorGrade.js";
import { getPacingIntervalSeconds } from "./directorTaste.js";
import { makeId } from "./timeline.js";

const DYNAMIC_TRANSITIONS = ["fade", "zoom", "wipe-left", "blur", "diagonal-fold", "flash"];
const CLEAN_TRANSITIONS = ["fade", "blur", "zoom"];
const AUTO_ANIMATIONS_IN = ["zoom", "fade", "slide-up", "slide-left"];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function isLocalOrBlobUrl(url = "") {
  return /^(blob:|data:)/i.test(String(url));
}

async function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!isLocalOrBlobUrl(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function sampleSegmentColorStats(segment) {
  const defaultStats = { luma: 120, contrast: 40, warmth: 0, saturation: 0.26 };
  if (!segment?.src || typeof document === "undefined") return defaultStats;

  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 36;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return defaultStats;

  try {
    if (segment.type === "video") {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      if (!isLocalOrBlobUrl(segment.src)) {
        video.crossOrigin = "anonymous";
      }
      video.preload = "auto";
      video.src = segment.src;
      await new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error("timeout")), 3500);
        video.onloadeddata = () => {
          window.clearTimeout(timer);
          resolve();
        };
        video.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error("video-error"));
        };
      });
      const probeTime = clamp(
        (Number(segment.sourceStart) || 0) + Math.min(1.2, (Number(segment.duration) || 2) * 0.35),
        0,
        Math.max(0, (Number(video.duration) || 2) - 0.1),
      );
      if (Number.isFinite(probeTime) && probeTime > 0.05) {
        await new Promise((resolve) => {
          const timer = window.setTimeout(resolve, 1000);
          video.onseeked = () => {
            window.clearTimeout(timer);
            resolve();
          };
          video.currentTime = probeTime;
        });
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    } else {
      const img = await loadImageElement(segment.src);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const count = data.length / 4;
    let sumLuma = 0;
    let sumSqLuma = 0;
    let sumWarmth = 0;
    let sumSat = 0;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      sumLuma += luma;
      sumSqLuma += luma * luma;
      sumWarmth += r - b;
      sumSat += maxC > 0 ? (maxC - minC) / maxC : 0;
    }

    const meanLuma = sumLuma / count;
    const variance = Math.max(0, sumSqLuma / count - meanLuma * meanLuma);
    return {
      luma: meanLuma,
      contrast: Math.sqrt(variance),
      warmth: sumWarmth / count,
      saturation: sumSat / count,
    };
  } catch {
    return defaultStats;
  }
}

export function buildAutoColorGrade(stats, colorMood = "auto-cinema") {
  if (colorMood === "none") return {};
  const { luma, contrast, warmth, saturation } = stats;
  const shadowLift = luma < 108 ? clamp(Math.round((108 - luma) * 0.45), 6, 26) : luma > 168 ? -8 : 6;
  const highlightBoost = contrast < 44 ? 12 : 6;
  const baseSat = saturation < 0.34 ? clamp(Math.round((0.36 - saturation) * 90), 8, 22) : 8;
  const baseTemp = warmth < -10 ? 8 : warmth > 22 ? -6 : 3;

  if (colorMood === "warm-indian") {
    return {
      filterId: "effect-warm",
      colorGrade: {
        ...DEFAULT_COLOR_GRADE,
        temperature: clamp(baseTemp + 12, -20, 32),
        tint: 3,
        saturation: clamp(baseSat + 10, 8, 30),
        shadows: { hue: 28, saturation: 8, luminance: shadowLift },
        midtones: { hue: 36, saturation: 10, luminance: 4 },
        highlights: { hue: 44, saturation: 12, luminance: highlightBoost + 4 },
        offset: { hue: 0, saturation: 0, luminance: luma < 100 ? 6 : 0 },
      },
    };
  }

  if (colorMood === "crisp-studio") {
    return {
      filterId: "effect-clean",
      colorGrade: {
        ...DEFAULT_COLOR_GRADE,
        temperature: clamp(baseTemp - 2, -16, 16),
        tint: 0,
        saturation: clamp(baseSat + 4, 4, 20),
        shadows: { hue: 210, saturation: 5, luminance: shadowLift + 2 },
        midtones: { hue: 200, saturation: 3, luminance: 3 },
        highlights: { hue: 40, saturation: 4, luminance: highlightBoost + 2 },
        offset: { hue: 0, saturation: 0, luminance: luma < 96 ? 6 : 0 },
      },
    };
  }

  return {
    filterId: contrast < 42 || luma < 110 ? "effect-clean" : "effect-cinematic",
    colorGrade: {
      ...DEFAULT_COLOR_GRADE,
      temperature: baseTemp,
      tint: 0,
      saturation: baseSat,
      shadows: { hue: 210, saturation: 6, luminance: shadowLift },
      midtones: { hue: 34, saturation: 5, luminance: luma < 112 ? 6 : 2 },
      highlights: { hue: 40, saturation: 8, luminance: highlightBoost },
      offset: { hue: 0, saturation: 0, luminance: luma < 96 ? 8 : 0 },
    },
  };
}

async function analyzeAudioTimeline(audioBlob, totalDuration, paceSeconds = 3.4, trimDeadAir = true) {
  const safeTotal = Math.max(1, Number(totalDuration) || 1);
  if (!audioBlob || safeTotal < 3) {
    return { splitPoints: [], keepRanges: null };
  }

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return { splitPoints: [], keepRanges: null };
    const ctx = new AudioCtx();
    try {
      const buf = await audioBlob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      const channel = decoded.getChannelData(0);
      const sampleRate = decoded.sampleRate;
      const stepSec = 0.05; // 50ms resolution
      const windowSize = Math.max(1, Math.floor(sampleRate * stepSec));
      const energies = [];
      for (let i = 0; i < channel.length; i += windowSize) {
        let sum = 0;
        const end = Math.min(channel.length, i + windowSize);
        for (let j = i; j < end; j += 1) sum += channel[j] * channel[j];
        energies.push(Math.sqrt(sum / Math.max(1, end - i)));
      }

      // 1. Dead-air silence removal (Ronin-style zero-prompt rough cut)
      let keepRanges = null;
      if (trimDeadAir && energies.length > 20) {
        const sorted = [...energies].sort((a, b) => a - b);
        const noiseFloor = sorted[Math.floor(sorted.length * 0.15)] || 0.005;
        const peak = sorted[Math.floor(sorted.length * 0.96)] || 0.08;
        if (peak > noiseFloor * 2.6 && peak > 0.014) {
          const threshold = Math.max(noiseFloor * 2.1, peak * 0.085);
          const minSilenceBins = Math.round(0.75 / stepSec); // 750ms dead air
          const padBins = Math.round(0.16 / stepSec); // 160ms natural breath padding

          const silentMask = energies.map((e) => e < threshold);
          const keepMask = new Array(energies.length).fill(true);

          let runStart = -1;
          for (let i = 0; i <= silentMask.length; i += 1) {
            const isSilent = i < silentMask.length ? silentMask[i] : false;
            if (isSilent && runStart === -1) {
              runStart = i;
            } else if (!isSilent && runStart !== -1) {
              const runLen = i - runStart;
              if (runLen >= minSilenceBins) {
                const cutStart = runStart + padBins;
                const cutEnd = i - padBins;
                for (let k = cutStart; k < cutEnd; k += 1) {
                  keepMask[k] = false;
                }
              }
              runStart = -1;
            }
          }

          const ranges = [];
          let activeStart = -1;
          for (let i = 0; i <= keepMask.length; i += 1) {
            const kept = i < keepMask.length ? keepMask[i] : false;
            if (kept && activeStart === -1) {
              activeStart = i;
            } else if (!kept && activeStart !== -1) {
              const s = Number((activeStart * stepSec).toFixed(2));
              const e = Number(Math.min(safeTotal, i * stepSec).toFixed(2));
              if (e - s >= 0.45) {
                ranges.push({ start: s, end: e });
              }
              activeStart = -1;
            }
          }
          const keptSum = ranges.reduce((acc, r) => acc + (r.end - r.start), 0);
          if (ranges.length >= 1 && keptSum >= 1.2 && keptSum < safeTotal - 0.6) {
            keepRanges = ranges;
          }
        }
      }

      // 2. Beat/pause-aligned cut points based on creator's pacing taste
      const splitPoints = [];
      const minStep = Math.max(1.5, paceSeconds * 0.65);
      let cursor = Math.max(1.8, paceSeconds);
      while (cursor < safeTotal - 1.5) {
        const searchStartIdx = Math.max(0, Math.floor((cursor - 0.6) / stepSec));
        const searchEndIdx = Math.min(energies.length - 1, Math.floor((cursor + 0.9) / stepSec));
        let bestIdx = Math.floor(cursor / stepSec);
        let minEnergy = Infinity;
        for (let idx = searchStartIdx; idx <= searchEndIdx; idx += 1) {
          if (energies[idx] < minEnergy) {
            minEnergy = energies[idx];
            bestIdx = idx;
          }
        }
        const splitAt = clamp(bestIdx * stepSec, 1.4, safeTotal - 1.3);
        if (!splitPoints.length || splitAt - splitPoints.at(-1) >= minStep) {
          splitPoints.push(Number(splitAt.toFixed(2)));
        }
        cursor = splitAt + paceSeconds;
      }
      return { splitPoints, keepRanges };
    } finally {
      await ctx.close().catch(() => {});
    }
  } catch {
    return { splitPoints: [], keepRanges: null };
  }
}

function slicePiece(segment, startPoint, endPoint, idx, totalDuration, baseSourceStart, baseSourceDuration, playbackRate) {
  const partDuration = Number(Math.max(0.25, endPoint - startPoint).toFixed(3));
  const pieceSourceStart = Number((baseSourceStart + startPoint * playbackRate).toFixed(3));
  const pieceSourceDuration = Number(Math.min(baseSourceDuration, partDuration * playbackRate).toFixed(3));
  const allFrames = Array.isArray(segment.trackFrames) ? segment.trackFrames : [];

  let pieceFrames = [];
  if (allFrames.length) {
    const fromRatio = startPoint / Math.max(0.1, totalDuration);
    const toRatio = endPoint / Math.max(0.1, totalDuration);
    const fromIdx = Math.max(0, Math.floor(fromRatio * allFrames.length));
    const toIdx = Math.max(fromIdx + 1, Math.ceil(toRatio * allFrames.length));
    pieceFrames = allFrames.slice(fromIdx, toIdx);
  }

  return {
    ...segment,
    id: idx === 0 ? segment.id : makeId("visual"),
    duration: partDuration,
    sourceStart: pieceSourceStart,
    sourceDuration: pieceSourceDuration,
    playbackRate,
    trackFrames: pieceFrames,
  };
}

function buildPiecesFromSegment(segment, localKeepRanges, localSplits) {
  const duration = Math.max(0.2, Number(segment.duration) || 2);
  const playbackRate = Math.max(0.25, Math.min(4, Number(segment.playbackRate) || 1));
  const baseSourceStart = Math.max(0, Number(segment.sourceStart) || 0);
  const baseSourceDuration = Math.max(0.2, Number(segment.sourceDuration) || duration * playbackRate);

  const windows = Array.isArray(localKeepRanges) && localKeepRanges.length
    ? localKeepRanges
    : [{ start: 0, end: duration }];

  const finalSlices = [];
  windows.forEach((win) => {
    const insideSplits = localSplits.filter((t) => t > win.start + 1.2 && t < win.end - 1.2);
    const points = [win.start, ...insideSplits, win.end];
    for (let i = 0; i < points.length - 1; i += 1) {
      if (points[i + 1] - points[i] >= 0.35) {
        finalSlices.push([points[i], points[i + 1]]);
      }
    }
  });

  if (!finalSlices.length) return [segment];

  return finalSlices.map(([s, e], idx) =>
    slicePiece(segment, s, e, idx, duration, baseSourceStart, baseSourceDuration, playbackRate),
  );
}

export async function runUniversalAutoEdit({
  visualSegments = [],
  sourceAudioBlob = null,
  options = {},
  tasteProfile = null,
  onProgress,
}) {
  if (!visualSegments.length) {
    throw new Error("Add at least one video or image clip first.");
  }

  const {
    smartCuts = true,
    deadAirTrim = tasteProfile?.deadAirTrim ?? true,
    autoTransitions = true,
    autoAnimations = true,
    autoColorCorrect = true,
  } = options;

  const paceSeconds = getPacingIntervalSeconds(tasteProfile?.pacingPreset || "balanced");
  const transitionMood = tasteProfile?.transitionMood || "dynamic";
  const colorMood = tasteProfile?.colorMood || "auto-cinema";

  onProgress?.({ progress: 12, phase: "Analyzing video lighting & color balance..." });
  const colorStatsList = await Promise.all(visualSegments.map(sampleSegmentColorStats));

  const originalDuration = visualSegments.reduce((acc, s) => acc + (Number(s.duration) || 0), 0);
  let audioSplitPoints = [];
  let keepRanges = null;

  if (smartCuts || deadAirTrim) {
    onProgress?.({ progress: 34, phase: deadAirTrim ? "Scanning dead air, pauses & cut rhythm..." : "Detecting cut rhythm..." });
    const analyzed = await analyzeAudioTimeline(sourceAudioBlob, originalDuration, paceSeconds, Boolean(deadAirTrim));
    audioSplitPoints = analyzed.splitPoints;
    keepRanges = analyzed.keepRanges;
    if (smartCuts && !audioSplitPoints.length && originalDuration >= paceSeconds + 1.4) {
      let t = paceSeconds;
      while (t < originalDuration - 1.4) {
        audioSplitPoints.push(Number(t.toFixed(2)));
        t += paceSeconds;
      }
    }
  }

  onProgress?.({ progress: 56, phase: "Applying zero-prompt cuts, transitions, motion & color..." });
  let runningStart = 0;
  let editedSegments = [];

  visualSegments.forEach((segment, segIdx) => {
    const segDur = Math.max(0.2, Number(segment.duration) || 2);
    const segEnd = runningStart + segDur;

    const localSplits = smartCuts && segment.type === "video"
      ? audioSplitPoints
          .filter((globalT) => globalT > runningStart + 1.2 && globalT < segEnd - 1.2)
          .map((globalT) => Number((globalT - runningStart).toFixed(2)))
      : [];

    const localKeep = deadAirTrim && segment.type === "video" && Array.isArray(keepRanges)
      ? keepRanges
          .map((r) => ({
            start: Math.max(0, r.start - runningStart),
            end: Math.min(segDur, r.end - runningStart),
          }))
          .filter((r) => r.end - r.start >= 0.35)
      : null;

    const pieces = buildPiecesFromSegment(segment, localKeep, localSplits);
    const colorPatch = autoColorCorrect ? buildAutoColorGrade(colorStatsList[segIdx], colorMood) : {};

    pieces.forEach((piece) => {
      editedSegments.push({
        ...piece,
        ...colorPatch,
      });
    });
    runningStart = segEnd;
  });

  const activeTransitionPool = transitionMood === "clean"
    ? CLEAN_TRANSITIONS
    : transitionMood === "none"
      ? ["none"]
      : DYNAMIC_TRANSITIONS;

  editedSegments = editedSegments.map((segment, index) => {
    const isLast = index === editedSegments.length - 1;
    const applyTransitionsNow = autoTransitions && transitionMood !== "none" && !isLast;
    const transitionId = applyTransitionsNow
      ? activeTransitionPool[index % activeTransitionPool.length]
      : segment.transition?.id || "none";
    const transitionDuration = applyTransitionsNow ? 0.35 : (segment.transition?.duration || 0.35);

    const animInId = autoAnimations
      ? AUTO_ANIMATIONS_IN[index % AUTO_ANIMATIONS_IN.length]
      : (segment.animation?.in?.id || "none");
    const animOutId = autoAnimations && index % 2 === 1
      ? "fade"
      : (segment.animation?.out?.id || "none");

    const baseTransform = segment.baseTransform || { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
    const dynamicKeyframes = autoAnimations && segment.duration >= 1.5
      ? [
          { time: 0, x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
          {
            time: Number((segment.duration * 0.88).toFixed(2)),
            x: 0,
            y: 0,
            scale: index % 2 === 0 ? 1.07 : 1.03,
            rotation: 0,
            opacity: 1,
          },
        ]
      : segment.keyframes;

    return {
      ...segment,
      baseTransform,
      keyframes: dynamicKeyframes,
      transition: {
        id: transitionId,
        duration: transitionDuration,
      },
      animation: {
        in: { id: animInId, duration: 0.45 },
        out: { id: animOutId, duration: 0.35 },
      },
    };
  });

  const finalDuration = editedSegments.reduce((acc, s) => acc + (Number(s.duration) || 0), 0);
  const deadAirTrimmedSeconds = Number(Math.max(0, originalDuration - finalDuration).toFixed(1));

  const stats = {
    originalClips: visualSegments.length,
    resultingClips: editedSegments.length,
    cutsCreated: Math.max(0, editedSegments.length - visualSegments.length),
    deadAirTrimmedSeconds,
    transitionsApplied: autoTransitions && transitionMood !== "none" ? Math.max(0, editedSegments.length - 1) : 0,
    animationsApplied: autoAnimations ? editedSegments.length : 0,
    colorGradedClips: autoColorCorrect && colorMood !== "none" ? editedSegments.length : 0,
  };

  onProgress?.({ progress: 78, phase: "Timeline edit plan ready!" });
  return { editedSegments, stats };
}

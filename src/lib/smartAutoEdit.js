import { DEFAULT_COLOR_GRADE } from "./colorGrade.js";
import { makeId } from "./timeline.js";

const AUTO_TRANSITIONS = ["fade", "zoom", "wipe-left", "blur", "diagonal-fold", "flash"];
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

export function buildAutoColorGrade(stats) {
  const { luma, contrast, warmth, saturation } = stats;
  const shadowLift = luma < 108 ? clamp(Math.round((108 - luma) * 0.45), 6, 26) : luma > 168 ? -8 : 6;
  const highlightBoost = contrast < 44 ? 12 : 6;
  const satBoost = saturation < 0.34 ? clamp(Math.round((0.36 - saturation) * 90), 8, 22) : 8;
  const tempAdjust = warmth < -10 ? 8 : warmth > 22 ? -6 : 3;

  return {
    filterId: contrast < 42 || luma < 110 ? "effect-clean" : "effect-cinematic",
    colorGrade: {
      ...DEFAULT_COLOR_GRADE,
      temperature: tempAdjust,
      tint: 0,
      saturation: satBoost,
      shadows: { hue: 210, saturation: 6, luminance: shadowLift },
      midtones: { hue: 34, saturation: 5, luminance: luma < 112 ? 6 : 2 },
      highlights: { hue: 40, saturation: 8, luminance: highlightBoost },
      offset: { hue: 0, saturation: 0, luminance: luma < 96 ? 8 : 0 },
    },
  };
}

async function detectBeatSplitTimes(audioBlob, totalDuration) {
  const safeTotal = Math.max(1, Number(totalDuration) || 1);
  if (!audioBlob || safeTotal < 5) {
    return [];
  }

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return [];
    const ctx = new AudioCtx();
    try {
      const buf = await audioBlob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      const channel = decoded.getChannelData(0);
      const sampleRate = decoded.sampleRate;
      const windowSize = Math.max(1, Math.floor(sampleRate * 0.1));
      const energies = [];
      for (let i = 0; i < channel.length; i += windowSize) {
        let sum = 0;
        const end = Math.min(channel.length, i + windowSize);
        for (let j = i; j < end; j += 1) sum += channel[j] * channel[j];
        energies.push(Math.sqrt(sum / Math.max(1, end - i)));
      }

      const splitTimes = [];
      let cursor = 3.2;
      while (cursor < safeTotal - 2.2) {
        const searchStartIdx = Math.max(0, Math.floor((cursor - 0.7) * 10));
        const searchEndIdx = Math.min(energies.length - 1, Math.floor((cursor + 1.1) * 10));
        let bestIdx = Math.floor(cursor * 10);
        let minEnergy = Infinity;
        for (let idx = searchStartIdx; idx <= searchEndIdx; idx += 1) {
          if (energies[idx] < minEnergy) {
            minEnergy = energies[idx];
            bestIdx = idx;
          }
        }
        const splitAt = clamp(bestIdx / 10, 1.8, safeTotal - 1.6);
        if (!splitTimes.length || splitAt - splitTimes.at(-1) >= 2.2) {
          splitTimes.push(Number(splitAt.toFixed(2)));
        }
        cursor = splitAt + 3.6;
      }
      return splitTimes;
    } finally {
      await ctx.close().catch(() => {});
    }
  } catch {
    return [];
  }
}

function splitSegmentAtLocalTimes(segment, localSplits) {
  const duration = Math.max(0.2, Number(segment.duration) || 2);
  const playbackRate = Math.max(0.25, Math.min(4, Number(segment.playbackRate) || 1));
  const baseSourceStart = Math.max(0, Number(segment.sourceStart) || 0);
  const baseSourceDuration = Math.max(0.2, Number(segment.sourceDuration) || duration * playbackRate);
  const points = [0, ...localSplits.filter((t) => t > 1.3 && t < duration - 1.3), duration];
  if (points.length <= 2) return [segment];

  const allFrames = Array.isArray(segment.trackFrames) ? segment.trackFrames : [];

  return points.slice(0, -1).map((startPoint, idx) => {
    const endPoint = points[idx + 1];
    const partDuration = Number((endPoint - startPoint).toFixed(3));
    const pieceSourceStart = Number((baseSourceStart + startPoint * playbackRate).toFixed(3));
    const pieceSourceDuration = Number(Math.min(baseSourceDuration, partDuration * playbackRate).toFixed(3));

    let pieceFrames = [];
    if (allFrames.length) {
      const fromRatio = startPoint / duration;
      const toRatio = endPoint / duration;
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
  });
}

export async function runUniversalAutoEdit({
  visualSegments = [],
  sourceAudioBlob = null,
  options = {},
  onProgress,
}) {
  if (!visualSegments.length) {
    throw new Error("Add at least one video or image clip first.");
  }

  const {
    smartCuts = true,
    autoTransitions = true,
    autoAnimations = true,
    autoColorCorrect = true,
  } = options;

  onProgress?.({ progress: 12, phase: "Analyzing video lighting & color balance..." });
  const colorStatsList = await Promise.all(visualSegments.map(sampleSegmentColorStats));

  let audioSplitPoints = [];
  if (smartCuts) {
    onProgress?.({ progress: 34, phase: "Detecting speech pauses & cut rhythm..." });
    const totalDur = visualSegments.reduce((acc, s) => acc + (Number(s.duration) || 0), 0);
    audioSplitPoints = await detectBeatSplitTimes(sourceAudioBlob, totalDur);
    if (!audioSplitPoints.length && totalDur >= 4.5) {
      let t = 2.8;
      while (t < totalDur - 1.6) {
        audioSplitPoints.push(Number(t.toFixed(2)));
        t += 3.4;
      }
    }
  }

  onProgress?.({ progress: 56, phase: "Applying smart cuts, transitions, motion & color..." });
  let runningStart = 0;
  let editedSegments = [];

  visualSegments.forEach((segment, segIdx) => {
    const segDur = Math.max(0.2, Number(segment.duration) || 2);
    const segEnd = runningStart + segDur;
    const localSplits = smartCuts && segment.type === "video"
      ? audioSplitPoints
          .filter((globalT) => globalT > runningStart + 1.3 && globalT < segEnd - 1.3)
          .map((globalT) => Number((globalT - runningStart).toFixed(2)))
      : [];

    const pieces = splitSegmentAtLocalTimes(segment, localSplits);
    const colorPatch = autoColorCorrect ? buildAutoColorGrade(colorStatsList[segIdx]) : {};

    pieces.forEach((piece) => {
      editedSegments.push({
        ...piece,
        ...colorPatch,
      });
    });
    runningStart = segEnd;
  });

  editedSegments = editedSegments.map((segment, index) => {
    const isLast = index === editedSegments.length - 1;
    const transitionId = autoTransitions && !isLast
      ? AUTO_TRANSITIONS[index % AUTO_TRANSITIONS.length]
      : segment.transition?.id || "none";
    const transitionDuration = autoTransitions && !isLast ? 0.38 : (segment.transition?.duration || 0.35);

    const animInId = autoAnimations
      ? AUTO_ANIMATIONS_IN[index % AUTO_ANIMATIONS_IN.length]
      : (segment.animation?.in?.id || "none");
    const animOutId = autoAnimations && index % 2 === 1
      ? "fade"
      : (segment.animation?.out?.id || "none");

    const baseTransform = segment.baseTransform || { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
    const dynamicKeyframes = autoAnimations && segment.duration >= 1.6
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
        in: { id: animInId, duration: 0.48 },
        out: { id: animOutId, duration: 0.35 },
      },
    };
  });

  const stats = {
    originalClips: visualSegments.length,
    resultingClips: editedSegments.length,
    cutsCreated: Math.max(0, editedSegments.length - visualSegments.length),
    transitionsApplied: autoTransitions ? Math.max(0, editedSegments.length - 1) : 0,
    animationsApplied: autoAnimations ? editedSegments.length : 0,
    colorGradedClips: autoColorCorrect ? editedSegments.length : 0,
  };

  onProgress?.({ progress: 78, phase: "Timeline edit plan ready!" });
  return { editedSegments, stats };
}

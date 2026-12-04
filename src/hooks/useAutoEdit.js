import { useCallback, useEffect, useRef, useState } from "react";
import { createAutoEditTranslator, createFrameCaptionSession, extractAutoEditFrames, generateFrameCaptions, generateImageVoiceoverText, probeBuiltInAI } from "../lib/autoEdit.js";
import { runUniversalAutoEdit } from "../lib/smartAutoEdit.js";
import { transcribeAudioToCaptionSegments } from "../lib/asr.js";
import { getCaptionStylePreset, applyCaptionPresetToStyle } from "../lib/captionStyles.js";
import { getVisualSegmentsTotal, makeId } from "../lib/timeline.js";

export function useAutoEdit({
  language, visualSegments, setVisualSegments, setImageDuration, setImageClipCount,
  setSelectedVisualSegmentId, sourceAudioBlob,
  captionSegments, commitCaptionSegments, setCaptionsEnabled,
  setCaptionStyle, setCaptionStylePresetId, setCaptionSize,
  setTrackVisibility, setSelectedSegmentId, setSelectedTrack, notify, t,
}) {
  const [support, setSupport] = useState({ availability: "unknown", reason: "", language: "en" });
  const [job, setJob] = useState({ running: false, progress: 0, phase: "" });
  const [review, setReview] = useState({ open: false, candidates: [], captions: [], segments: [], error: "" });
  const [smartOptions, setSmartOptions] = useState({
    smartCuts: true,
    autoTransitions: true,
    autoAnimations: true,
    autoColorCorrect: true,
    autoCaptions: true,
  });
  const [lastSummary, setLastSummary] = useState(null);
  const abortRef = useRef(null);
  const supportDownloadAttemptRef = useRef(0);
  const candidateUrlsRef = useRef([]);
  const clearCandidateUrls = useCallback(() => {
    candidateUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    candidateUrlsRef.current = [];
  }, []);
  useEffect(() => clearCandidateUrls, [clearCandidateUrls]);
  const checkSupport = useCallback(async () => {
    setSupport((value) => ({ ...value, availability: "checking" }));
    const result = await probeBuiltInAI(language);
    setSupport(result);
    return result;
  }, [language]);
  useEffect(() => { checkSupport(); }, [checkSupport]);
  useEffect(() => {
    if (!support.stalled) return undefined;
    let cancelled = false;
    const refreshAvailability = async () => {
      const result = await probeBuiltInAI(language);
      if (cancelled || result.availability !== "available") return;
      supportDownloadAttemptRef.current = 0;
      setSupport({ ...result, availability: "available", progress: 100, stalled: false });
    };
    refreshAvailability();
    const interval = window.setInterval(refreshAvailability, 5_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [language, support.stalled]);
  const prepareSupport = useCallback(async () => {
    // Do not await availability here. Chrome requires create() to run inside
    // the button click's transient user-activation window when a model still
    // needs downloading. Support was already probed by checkSupport().
    const environment = support;
    if (environment.availability !== "downloadable" && environment.availability !== "downloading") {
      return checkSupport();
    }
    supportDownloadAttemptRef.current += 1;
    const downloadAttempt = supportDownloadAttemptRef.current;
    const needsTranslation = environment.promptLanguage !== environment.language;
    const initialDownloads = {
      prompt: { progress: 0, state: "downloading", attempt: downloadAttempt },
      ...(needsTranslation ? { translation: { progress: 0, state: "downloading", attempt: downloadAttempt } } : {}),
    };
    setSupport({ ...environment, availability: "downloading", progress: 0, downloads: initialDownloads, stalled: false });
    let promptSession = null;
    let translator = null;
    let promptProgress = 0;
    let translationProgress = 0;
    const updateProgress = (kind, loaded) => {
      const value = Math.max(0, Math.min(1, Number(loaded) || 0));
      if (kind === "prompt") promptProgress = value;
      else translationProgress = value;
      const progress = Math.round((needsTranslation ? (promptProgress + translationProgress) / 2 : promptProgress) * 100);
      setSupport((current) => ({
        ...current,
        availability: "downloading",
        progress,
        downloads: {
          ...current.downloads,
          [kind]: {
            ...(current.downloads?.[kind] || initialDownloads[kind]),
            progress: Math.round(value * 100),
            state: value >= 1 ? "complete" : "downloading",
          },
        },
      }));
    };
    try {
      [promptSession, translator] = await Promise.all([
        createFrameCaptionSession({
          language,
          onDownloadProgress: (loaded) => updateProgress("prompt", loaded),
        }).then((session) => { updateProgress("prompt", 1); return session; }),
        createAutoEditTranslator({
          language,
          onDownloadProgress: (loaded) => updateProgress("translation", loaded),
        })?.then((session) => { updateProgress("translation", 1); return session; }) || null,
      ]);
      const ready = await probeBuiltInAI(language);
      supportDownloadAttemptRef.current = 0;
      setSupport({ ...ready, progress: ready.availability === "available" ? 100 : undefined });
      return ready;
    } catch (error) {
      const retryable = ["ModelDownloadStalledError", "NetworkError", "AbortError"].includes(error?.name);
      let failed = { ...environment, availability: retryable ? "downloadable" : "unavailable", stalled: retryable };
      setSupport((current) => {
        failed = {
          ...current,
          availability: retryable ? "downloadable" : "unavailable",
          reason: error?.name || "model-download-failed",
          stalled: retryable,
          downloads: Object.fromEntries(Object.entries(current.downloads || initialDownloads).map(([kind, download]) => [
            kind,
            download.state === "complete" ? download : { ...download, state: retryable ? "stalled" : "failed" },
          ])),
        };
        return failed;
      });
      return failed;
    } finally {
      promptSession?.destroy?.();
      translator?.destroy?.();
    }
  }, [checkSupport, language, support]);

  const generateImageCaption = useCallback(async (segment) => {
    if (!segment?.src || segment.type === "video" || support.availability !== "available" || job.running) return;
    const index = visualSegments.findIndex((item) => item.id === segment.id);
    if (index < 0) return;
    const start = visualSegments.slice(0, index).reduce((sum, item) => sum + Math.max(0, Number(item.duration) || 0), 0);
    const end = start + Math.max(0.2, Number(segment.duration) || 0.2);
    setJob({ running: true, progress: 15, phase: t("autoEditWritingCaptions") });
    try {
      const text = await generateImageVoiceoverText({ src: segment.src, language });
      const previousCaption = [...captionSegments]
        .sort((left, right) => (Number(left.start) || 0) - (Number(right.start) || 0))
        .filter((item) => (Number(item.start) || 0) <= start)
        .at(-1);
      const caption = { id: makeId("caption"), text, start, end, hidden: false, fontId: previousCaption?.fontId || "default", visualSegmentId: segment.id };
      const next = [...captionSegments, caption].sort((a, b) => (Number(a.start) || 0) - (Number(b.start) || 0));
      commitCaptionSegments(next, t("imageAiCaptionAdded"), next.findIndex((item) => item.id === caption.id));
      setCaptionsEnabled(true);
      setTrackVisibility((visibility) => ({ ...visibility, caption: true }));
      setSelectedTrack("caption"); setSelectedSegmentId(caption.id);
      notify(t("imageAiCaptionAdded"));
    } catch (error) {
      console.error(error);
      notify(t("imageAiCaptionFailed"));
    } finally {
      setJob({ running: false, progress: 0, phase: "" });
    }
  }, [captionSegments, commitCaptionSegments, job.running, language, notify, setCaptionsEnabled, setSelectedSegmentId, setSelectedTrack, setTrackVisibility, support.availability, t, visualSegments]);
  const run = useCallback(async () => {
    if (!visualSegments.length || job.running) return;
    const environment = support.availability === "unknown" ? await checkSupport() : support;
    if (environment.availability === "unavailable") return void notify(t("autoEditUnavailable"));
    abortRef.current = new AbortController();
    clearCandidateUrls();
    setReview({ open: true, candidates: [], captions: [], segments: [], error: "" });
    let session = null;
    let translator = null;
    setJob({ running: true, progress: 2, phase: t("autoEditFindingScenes") });
    // Chrome requires LanguageModel.create() to happen during the button's
    // transient user activation when the model still needs downloading.
    const sessionPromise = createFrameCaptionSession({
      language,
      signal: abortRef.current.signal,
      onDownloadProgress: (loaded) => setJob({ running: true, progress: Math.max(4, Math.round(loaded * 55)), phase: t("autoEditDownloadingModel") }),
    });
    const translatorPromise = createAutoEditTranslator({
      language,
      signal: abortRef.current.signal,
      onDownloadProgress: (loaded) => setJob({ running: true, progress: Math.max(4, Math.round(loaded * 55)), phase: t("autoEditDownloadingModel") }),
    });
    try {
      const frames = await extractAutoEditFrames(visualSegments, (progress) => setJob({ running: true, progress, phase: t("autoEditFindingScenes") }), abortRef.current.signal);
      const candidates = frames.map((frame, index) => {
        const url = URL.createObjectURL(frame.blob);
        candidateUrlsRef.current.push(url);
        return { id: `${frame.segmentId}-${index}`, segmentId: frame.segmentId, segmentIndex: frame.segmentIndex, segmentName: frame.segmentName, url, time: frame.time, difference: frame.difference, aspectRatio: frame.aspectRatio };
      });
      const segments = candidates.reduce((items, candidate) => items.some((item) => item.id === candidate.segmentId) ? items : [...items, { id: candidate.segmentId, index: candidate.segmentIndex, name: candidate.segmentName, status: "waiting", error: "" }], []);
      setReview((value) => ({ ...value, candidates, segments }));
      setJob({ running: true, progress: 60, phase: t("autoEditWritingCaptions") });
      session = await sessionPromise;
      translator = await translatorPromise;
      const captions = await generateFrameCaptions({
        frames, duration: getVisualSegmentsTotal(visualSegments), language, session, translator, signal: abortRef.current.signal,
        onPartial: (partial) => {
          const modelProgress = partial.allWindows ? partial.completedWindows / partial.allWindows : 0;
          setJob({ running: true, progress: Math.min(96, 60 + Math.round(modelProgress * 36)), phase: t("autoEditWritingCaptions") });
          setReview((value) => ({
            ...value,
            captions: partial.captions.length ? [...value.captions.filter((caption) => caption.visualSegmentId !== partial.segmentId), ...partial.captions].sort((a, b) => a.start - b.start) : value.captions,
            segments: value.segments.map((segment) => segment.id === partial.segmentId ? { ...segment, status: partial.status, error: partial.error || "", windowIndex: partial.windowIndex || 0, totalWindows: partial.totalWindows || 0 } : segment),
          }));
        },
      });
      if (!captions.length) {
        setJob({ running: false, progress: 100, phase: t("autoEditNoResults") });
        return;
      }
      setReview((value) => ({ ...value, captions }));
      setJob({ running: false, progress: 100, phase: t("autoEditDone") });
    } catch (error) {
      if (error?.name !== "AbortError") setReview((value) => ({ ...value, error: error?.message || String(error) }));
      setJob({ running: false, progress: 0, phase: "" });
    } finally {
      session?.destroy?.();
      translator?.destroy?.();
    }
  }, [checkSupport, clearCandidateUrls, job.running, language, notify, support, t, visualSegments]);
  const cancel = () => { abortRef.current?.abort(); setJob({ running: false, progress: 0, phase: "" }); };
  const closeReview = () => {
    if (job.running) abortRef.current?.abort();
    setJob({ running: false, progress: 0, phase: "" });
    setReview({ open: false, candidates: [], captions: [], segments: [], error: "" });
    clearCandidateUrls();
  };
  const applyCaptions = () => {
    if (!review.captions.length) return;
    commitCaptionSegments(review.captions);
    setCaptionsEnabled(true); setSelectedTrack("caption"); setSelectedSegmentId(review.captions[0].id);
    notify(t("autoEditDone"));
    closeReview();
  };

  const runSmartAutoEdit = useCallback(async () => {
    if (!visualSegments.length || job.running) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setLastSummary(null);
    setJob({ running: true, progress: 5, phase: "Starting Universal AI Auto-Edit..." });

    try {
      const effectiveAudioBlob = sourceAudioBlob
        || visualSegments.find((seg) => seg.type === "video" && seg.blob instanceof Blob)?.blob
        || null;

      const { editedSegments, stats } = await runUniversalAutoEdit({
        visualSegments,
        sourceAudioBlob: effectiveAudioBlob,
        options: smartOptions,
        onProgress: ({ progress, phase }) => setJob({ running: true, progress, phase }),
      });

      controller.signal.throwIfAborted();
      if (setVisualSegments) {
        setVisualSegments(editedSegments);
      }
      const nextDuration = getVisualSegmentsTotal(editedSegments);
      setImageDuration?.(nextDuration);
      setImageClipCount?.(Math.max(1, Math.ceil(nextDuration / 2)));
      if (editedSegments[0]?.id) {
        setSelectedVisualSegmentId?.(editedSegments[0].id);
        setSelectedTrack?.("image");
      }

      let captionCount = 0;
      let captionNote = "";
      if (smartOptions.autoCaptions && effectiveAudioBlob) {
        try {
          setJob({ running: true, progress: 80, phase: "Downloading / running Whisper AI captions..." });
          const asrResult = await transcribeAudioToCaptionSegments(effectiveAudioBlob, {
            preferredLanguage: language || "en",
            timelineOffset: 0,
            grouping: "phrases",
            signal: controller.signal,
            onProgress: ({ progress, phase }) => {
              const scaled = 80 + Math.round((Number(progress) || 0) * 0.18);
              setJob({ running: true, progress: Math.min(98, scaled), phase: phase || "Generating AI Captions..." });
            },
          });
          if (asrResult?.segments?.length) {
            captionCount = asrResult.segments.length;
            const hasDevanagari = /[\u0900-\u097F]/.test(asrResult.text || "");
            const chosenPreset = getCaptionStylePreset(hasDevanagari ? "devanagari-bold" : "hormozi");
            if (chosenPreset && setCaptionStyle && setCaptionStylePresetId) {
              setCaptionStyle((prev) => applyCaptionPresetToStyle(prev, chosenPreset));
              setCaptionStylePresetId(chosenPreset.id);
              setCaptionSize?.(chosenPreset.captionSize);
            }
            commitCaptionSegments(asrResult.segments, `Auto-Edit added ${captionCount} captions`, 0);
            setCaptionsEnabled(true);
            setTrackVisibility((v) => ({ ...v, caption: true }));
          }
        } catch (err) {
          if (err?.name === "AbortError") throw err;
          console.warn("Smart Auto-Edit captions skipped:", err);
          captionNote = " (captions skipped — check internet for first Whisper download)";
        }
      }

      const summary = {
        ...stats,
        captionsAdded: captionCount,
        captionNote,
      };
      setLastSummary(summary);
      setJob({ running: false, progress: 100, phase: "Auto-Edit complete!" });
      notify(
        `Auto-Edit complete: ${stats.resultingClips} clips · ${stats.transitionsApplied} transitions · Color & Motion${captionCount ? ` + ${captionCount} AI captions` : ""}${captionNote}`,
      );
    } catch (error) {
      if (error?.name !== "AbortError") {
        notify(error?.message || "Auto-Edit failed");
      }
      setJob({ running: false, progress: 0, phase: "" });
    } finally {
      abortRef.current = null;
    }
  }, [
    commitCaptionSegments,
    job.running,
    language,
    notify,
    setCaptionSize,
    setCaptionStyle,
    setCaptionStylePresetId,
    setCaptionsEnabled,
    setImageClipCount,
    setImageDuration,
    setSelectedTrack,
    setSelectedVisualSegmentId,
    setTrackVisibility,
    setVisualSegments,
    smartOptions,
    sourceAudioBlob,
    visualSegments,
  ]);

  return {
    support, job, review, smartOptions, setSmartOptions, lastSummary,
    checkSupport, prepareSupport, run, runSmartAutoEdit, generateImageCaption, cancel, closeReview, applyCaptions,
  };
}

import { useState } from "react";

import { DEFAULT_SCRIPT } from "../config/editor.js";
import { createCaptionSegments } from "../lib/timeline.js";

const DEFAULT_CAPTION_STYLE = {
  backgroundColor: "#05080d",
  backgroundOpacity: 0,
  textColor: "#ffffff",
  highlightWords: "",
  highlightColor: "#19f0ff",
  borderColor: "#19f0ff",
  borderWidth: 0,
  radius: 8,
  letterSpacing: 0.4,
  lineGap: 0,
  paddingX: 18,
  paddingY: 8,
  shadowOpacity: 0.85,
  effect: "normal",
  fontId: "montserrat-black",
  textStrokeColor: "#000000",
  textStrokeWidth: 3.5,
  uppercase: true,
  animation: "pop",
  autoHighlight: true,
};

export function useCaptionState() {
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [captionPosition, setCaptionPosition] = useState("bottom");
  const [captionPlacement, setCaptionPlacement] = useState({ x: 50, y: 78 });
  const [captionSize, setCaptionSize] = useState(22);
  const [captionStyle, setCaptionStyle] = useState(DEFAULT_CAPTION_STYLE);
  const [captionStylePresetId, setCaptionStylePresetId] = useState("hormozi");
  const [captionStylePresets, setCaptionStylePresets] = useState([]);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [captionSegments, setCaptionSegments] = useState(() => createCaptionSegments(DEFAULT_SCRIPT));
  const [selectedSegmentId, setSelectedSegmentId] = useState("");

  return {
    captionPlacement, captionPosition, captionSegments, captionSize, captionStyle,
    captionStylePresetId, captionStylePresets,
    captionsEnabled, script, selectedSegmentId, setCaptionPlacement,
    setCaptionPosition, setCaptionSegments, setCaptionSize, setCaptionStyle,
    setCaptionStylePresetId, setCaptionStylePresets,
    setCaptionsEnabled, setScript, setSelectedSegmentId,
  };
}

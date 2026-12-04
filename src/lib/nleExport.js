function escapeXml(value = "") {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toFrames(seconds, fps = 30) {
  return Math.max(0, Math.round((Number(seconds) || 0) * fps));
}

export function buildFcp7Xml({
  projectName = "CutAura-Studio-Edit",
  width = 1280,
  height = 720,
  fps = 30,
  visualSegments = [],
  audioSegments = [],
  musicSegments = [],
  captionSegments = [],
} = {}) {
  const safeName = escapeXml(projectName);
  let totalFrames = 0;
  let timelineCursor = 0;

  const videoClipXml = visualSegments.map((seg, idx) => {
    const durFrames = Math.max(1, toFrames(seg.duration, fps));
    const startFrame = timelineCursor;
    const endFrame = startFrame + durFrames;
    const inFrame = toFrames(seg.sourceStart || 0, fps);
    const outFrame = inFrame + toFrames(seg.sourceDuration || seg.duration, fps);
    timelineCursor = endFrame;
    totalFrames = Math.max(totalFrames, endFrame);

    const clipName = escapeXml(seg.name || `Clip-${idx + 1}`);
    const filePath = escapeXml(seg.name ? `file://localhost/${seg.name}` : `file://localhost/clip-${idx + 1}.mp4`);
    const transitionXml = seg.transition?.id && seg.transition.id !== "none" && idx < visualSegments.length - 1
      ? `<effect><name>${escapeXml(seg.transition.id)}</name><effectid>Cross Dissolve</effectid></effect>`
      : "";

    return `          <clipitem id="clipitem-v-${idx + 1}">
            <name>${clipName}</name>
            <duration>${Math.max(durFrames, outFrame)}</duration>
            <rate><timebase>${fps}</timebase><ntsc>FALSE</ntsc></rate>
            <start>${startFrame}</start>
            <end>${endFrame}</end>
            <in>${inFrame}</in>
            <out>${outFrame}</out>
            <file id="file-v-${idx + 1}">
              <name>${clipName}</name>
              <pathurl>${filePath}</pathurl>
              <media>
                <video><samplecharacteristics><width>${width}</width><height>${height}</height></samplecharacteristics></video>
                <audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></audio>
              </media>
            </file>
            ${transitionXml}
          </clipitem>`;
  }).join("\n");

  const audioItems = [
    ...audioSegments.map((seg, idx) => ({ seg, label: seg.name || `Voice-${idx + 1}` })),
    ...musicSegments.map((seg, idx) => ({ seg, label: seg.name || `Music-${idx + 1}` })),
  ];

  const audioClipXml = audioItems.map(({ seg, label }, idx) => {
    const startFrame = toFrames(seg.start || 0, fps);
    const durFrames = Math.max(1, toFrames(seg.duration || 2, fps));
    const endFrame = startFrame + durFrames;
    totalFrames = Math.max(totalFrames, endFrame);
    const safeLabel = escapeXml(label);
    return `          <clipitem id="clipitem-a-${idx + 1}">
            <name>${safeLabel}</name>
            <duration>${durFrames}</duration>
            <rate><timebase>${fps}</timebase><ntsc>FALSE</ntsc></rate>
            <start>${startFrame}</start>
            <end>${endFrame}</end>
            <in>0</in>
            <out>${durFrames}</out>
            <file id="file-a-${idx + 1}">
              <name>${safeLabel}</name>
              <pathurl>${escapeXml(`file://localhost/${label}.wav`)}</pathurl>
            </file>
          </clipitem>`;
  }).join("\n");

  const markerXml = captionSegments.slice(0, 120).map((cap, idx) => {
    const startFrame = toFrames(cap.start || 0, fps);
    const endFrame = toFrames(cap.end || (cap.start || 0) + 1.5, fps);
    totalFrames = Math.max(totalFrames, endFrame);
    return `    <marker>
      <name>${escapeXml(`Caption ${idx + 1}`)}</name>
      <comment>${escapeXml(cap.text || "")}</comment>
      <in>${startFrame}</in>
      <out>${endFrame}</out>
    </marker>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4">
  <sequence id="cutaura-sequence-1">
    <name>${safeName}</name>
    <duration>${Math.max(1, totalFrames)}</duration>
    <rate><timebase>${fps}</timebase><ntsc>FALSE</ntsc></rate>
    <media>
      <video>
        <format>
          <samplecharacteristics>
            <width>${width}</width>
            <height>${height}</height>
            <anamorphic>FALSE</anamorphic>
            <pixelaspectratio>square</pixelaspectratio>
            <fielddominance>none</fielddominance>
          </samplecharacteristics>
        </format>
        <track>
${videoClipXml}
        </track>
      </video>
      <audio>
        <track>
${audioClipXml}
        </track>
      </audio>
    </media>
${markerXml}
  </sequence>
</xmeml>
`;
}

export function downloadFcp7Xml(options) {
  const xml = buildFcp7Xml(options);
  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const baseName = String(options?.projectName || "cutaura-timeline").replace(/[^\w.-]+/g, "-");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${baseName}-premiere-resolve.xml`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

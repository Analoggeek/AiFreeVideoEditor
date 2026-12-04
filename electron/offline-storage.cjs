const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

function getStudioRootDir(app) {
  const docs = app && typeof app.getPath === "function" ? app.getPath("documents") : path.join(os.homedir(), "Documents");
  return path.join(docs, "CutAura Studio");
}

function getProjectsDir(app) {
  return path.join(getStudioRootDir(app), "Projects");
}

function getModelsDir(app) {
  const userData = app && typeof app.getPath === "function" ? app.getPath("userData") : path.join(os.homedir(), ".cutaura-studio");
  return path.join(userData, "ai-models");
}

async function ensureDirectories(app) {
  const dirs = [getStudioRootDir(app), getProjectsDir(app), getModelsDir(app)];
  await Promise.all(dirs.map((dir) => fsp.mkdir(dir, { recursive: true })));
  return { rootDir: dirs[0], projectsDir: dirs[1], modelsDir: dirs[2] };
}

async function writeFileAtomic(targetPath, data) {
  await fsp.mkdir(path.dirname(targetPath), { recursive: true });
  const tempPath = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fsp.writeFile(tempPath, data);
  await fsp.rename(tempPath, targetPath);
}

async function listLocalProjects(app) {
  const { projectsDir } = await ensureDirectories(app);
  const entries = await fsp.readdir(projectsDir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".timeline")) continue;
    const fullPath = path.join(projectsDir, entry.name);
    try {
      const stat = await fsp.stat(fullPath);
      results.push({
        name: entry.name.replace(/\.timeline$/i, ""),
        fileName: entry.name,
        filePath: fullPath,
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      });
    } catch {
      // Skip unreadable entry
    }
  }
  results.sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1));
  return results;
}

function inspectBundledRuntimes(distDir) {
  const checks = [
    { id: "mediapipe", label: "MediaPipe Vision WASM", rel: "vendor/mediapipe/vision" },
    { id: "migan", label: "MI-GAN AI Repair Runtime", rel: "vendor/migan-ort/ort-wasm-simd.jsep.wasm" },
    { id: "opencv", label: "OpenCV.js Vision Core", rel: "vendor/opencv.js" },
    { id: "vocal", label: "Vocal Remover ONNX", rel: "vendor/vocal-remover" },
  ];
  return checks.map((item) => {
    const target = path.join(distDir, item.rel);
    const exists = fs.existsSync(target);
    return { id: item.id, label: item.label, bundled: exists };
  });
}

module.exports = {
  getStudioRootDir,
  getProjectsDir,
  getModelsDir,
  ensureDirectories,
  writeFileAtomic,
  listLocalProjects,
  inspectBundledRuntimes,
};

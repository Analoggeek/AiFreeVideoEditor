import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { realpathSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";

const execute = promisify(execFile);

export async function buildStorage(directory) {
  await mkdir(directory, { recursive: true });
  if (process.platform === "darwin") {
    const target = join(directory, "timeline-studio-storage");
    await execute(
      "/usr/bin/clang",
      [
        "-std=c11",
        "-O2",
        "-Wall",
        "-Wextra",
        "-Werror",
        fileURLToPath(new URL("../native/macos/storage.c", import.meta.url)),
        "-framework",
        "Security",
        "-framework",
        "CoreFoundation",
        "-o",
        target,
      ],
      { timeout: 60_000 },
    );
    return target;
  }

  // Cross-platform fallback marker for Windows & Linux (uses Electron/Node atomic storage)
  const fallbackMarker = join(directory, "cross-platform-storage.json");
  await writeFile(
    fallbackMarker,
    JSON.stringify(
      {
        mode: "node-atomic-storage",
        platform: process.platform,
        arch: process.arch,
        ready: true,
      },
      null,
      2,
    ),
    "utf8",
  );
  return fallbackMarker;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const directory = fileURLToPath(new URL("../.cache/local-host/", import.meta.url));
  console.info(await buildStorage(directory));
}

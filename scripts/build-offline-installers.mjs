import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const args = process.argv.slice(2);
const target = args[0] || "current";

function run(cmd, cmdArgs) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, cmdArgs, { stdio: "inherit", shell: process.platform === "win32" });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${cmdArgs.join(" ")} exited with code ${code}`));
    });
    child.on("error", reject);
  });
}

async function main() {
  if (!existsSync("dist/editor.html")) {
    console.info("Building production web + WASM assets first...");
    await run("npm", ["run", "build"]);
  }

  if (target === "mac") {
    console.info("Packaging macOS Offline Installers (Intel x64 + Apple Silicon arm64 + Universal)...");
    await run("npx", ["electron-builder", "--mac", "dmg", "zip", "--x64", "--arm64", "--universal", "--publish", "never"]);
  } else if (target === "mac-intel") {
    console.info("Packaging macOS Intel (x64) Offline Installer...");
    await run("npx", ["electron-builder", "--mac", "dmg", "zip", "--x64", "--publish", "never"]);
  } else if (target === "win") {
    console.info("Packaging Windows Offline Installers (x64 + arm64 NSIS & Portable)...");
    await run("npx", ["electron-builder", "--win", "nsis", "portable", "--x64", "--arm64", "--publish", "never"]);
  } else if (target === "linux") {
    console.info("Packaging Linux Offline Installer (AppImage + tar.gz)...");
    await run("npx", ["electron-builder", "--linux", "AppImage", "tar.gz", "--x64", "--publish", "never"]);
  } else if (target === "all") {
    console.info("Packaging Cross-Platform Offline Installers...");
    await run("npx", ["electron-builder", "--mac", "zip", "--x64", "--arm64", "--win", "nsis", "portable", "--x64", "--publish", "never"]);
  } else {
    await run("npx", ["electron-builder", "--publish", "never"]);
  }
  console.info("Done! Offline installers are in ./dist-electron/");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

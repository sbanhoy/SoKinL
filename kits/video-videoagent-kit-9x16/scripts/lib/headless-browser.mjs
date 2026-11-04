// headless-browser.mjs: find a headless Chromium (HyperFrames / puppeteer / Playwright cache first, then Edge / Chrome) and stop
// exactly one browser process tree. Shared by make-cover.mjs and capture-shot.mjs. Never touches other chrome processes.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** files named like a headless Chromium binary below `dir` (at most `depth` levels; missing folder = none) */
function findShells(dir, depth = 4) {
  if (depth < 0 || !existsSync(dir)) return [];
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...findShells(p, depth - 1));
    else if (/^chrome-headless-shell(\.exe)?$/.test(e.name)) out.push(p);
  }
  return out;
}

/** headless Chromium executables, newest build first; an explicit --browser wins and must exist */
export function browsers(override) {
  if (override) {
    if (!existsSync(override)) throw new Error(`--browser ${override} does not exist`);
    return [override];
  }
  const home = homedir();
  const found = [
    ...findShells(`${home}/.cache/hyperframes/chrome`),
    ...findShells(`${home}/.cache/puppeteer/chrome-headless-shell`),
    ...(process.env.LOCALAPPDATA ? findShells(`${process.env.LOCALAPPDATA}/ms-playwright`) : []),
  ].sort().reverse();
  const system = process.platform === "win32"
    ? ["ProgramFiles(x86)", "ProgramFiles"].map((v) => process.env[v] && `${process.env[v]}/Microsoft/Edge/Application/msedge.exe`)
    : ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  const all = [...found, ...system.filter((p) => p && existsSync(p))];
  if (!all.length) throw new Error("no headless Chromium found: run `npx hyperframes@0.8.75 snapshot` once (it downloads one) or pass --browser <exe>");
  return all;
}

/** stop the browser process `child` and its helper processes (this tree only) */
export function killTree(child) {
  if (!child?.pid) return;
  if (process.platform === "win32") {
    try { execFileSync("taskkill", ["/F", "/T", "/PID", String(child.pid)], { stdio: "ignore" }); } catch { /* already gone */ }
  } else child.kill("SIGKILL");
}

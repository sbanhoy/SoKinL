#!/usr/bin/env node
// check-sfx-fallback.mjs — Bộ kiểm của Claude (Đợt 3, task s1/s2). DSH KHÔNG được đọc/sửa file này.
// Lỗi thật 15/11: server điền mặc định cue "synth-pop" nhưng kit english-listening/farm chỉ có pop/swish/chime…
// → build-timeline dừng "missing SFX …/synth-pop.mp3" (A/B el-cafe v1+v2, farm 8/11). SFX là trang trí: thiếu
// file thì lõi phải thay bằng SFX cùng loại có sẵn, không có thì bỏ cue + cảnh báo, KHÔNG dừng build.
//   node tools/studio-ci/checks/check-sfx-fallback.mjs [--only=unit|mix|manifest]
import { readFileSync, writeFileSync, existsSync, cpSync, statSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CORE = path.join(WS, "sokinl-core");
const MIX = path.join(CORE, "pipeline/scripts/lib/render-audio-mix.mjs");
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7);
const want = (g) => !only || only.split(",").includes(g);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const done = () => {
  console.log(`check-sfx-fallback: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};

// ---------- unit: pickSfx(id, available) ----------
if (want("unit")) {
  let mod = null;
  try {
    mod = await import(pathToFileURL(MIX).href + "?t=" + Date.now());
  } catch (e) {
    rec("import lib/render-audio-mix.mjs", false, e.message);
  }
  const pick = mod?.pickSfx;
  rec("export pickSfx (function)", typeof pick === "function");
  if (typeof pick === "function") {
    const cases = [
      [["synth-pop", ["pop", "swish"]], "pop"],
      [["synth-whoosh", ["chime", "swish"]], "swish"],
      [["synth-success", ["pop", "chime"]], "chime"],
      [["synth-tick", ["pop"]], "pop"],
      [["synth-pop", ["synth-pop", "pop"]], "synth-pop"],
      [["pop", ["pop"]], "pop"],
      [["sfx-whoosh", ["whoosh", "swish"]], "whoosh"],
      [["synth-pop", ["stamp"]], null],
      [["laser", ["pop", "swish"]], null],
      [["synth-pop", []], null],
      [["synth-pop", undefined], null],
    ];
    for (const [[id, av], exp] of cases) {
      let got;
      try {
        got = pick(id, av);
      } catch (e) {
        got = "THROW " + e.message;
      }
      rec(`pickSfx(${JSON.stringify(id)}, ${JSON.stringify(av)}) = ${JSON.stringify(exp)}`, got === exp, `nhận ${JSON.stringify(got)}`);
    }
  }
}

// ---------- mix: build-timeline thật trên project kit english-listening, cue trỏ SFX không có ----------
if (want("mix")) {
  const src = path.join(WS, "kits/kit-english-listening");
  const okSrc = existsSync(path.join(src, "data/script.json")) && existsSync(path.join(src, "assets/audio/sfx"));
  rec("có project mẫu kits/kit-english-listening (+ assets/audio/sfx)", okSrc);
  if (okSrc) {
    const t = tmpDir("sfx-mix-");
    cpSync(src, t, { recursive: true, filter: (p) => !/\/(renders|snapshots|out|node_modules|\.git)(\/|$)/.test(p) });
    const { applyCore } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/core-apply.mjs")).href);
    const r = applyCore(t, "english-listening", { coreRoot: CORE, force: "v2" });
    const libMix = path.join(t, "scripts/lib/render-audio-mix.mjs");
    rec("applyCore v2 chép lib/render-audio-mix.mjs bản lõi", r?.applied === true && existsSync(libMix) &&
      readFileSync(libMix, "utf8") === readFileSync(MIX, "utf8"));
    const scenes = JSON.parse(readFileSync(path.join(t, "data/script.json"), "utf8")).scenes || [];
    const ids = scenes.map((s) => s.id);
    const have = readdirSync(path.join(t, "assets/audio/sfx")).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4));
    rec("mẫu có ≥ 2 cảnh, có pop.mp3, KHÔNG có synth-pop.mp3", ids.length >= 2 && have.includes("pop") && !have.includes("synth-pop"), have.join(","));
    writeFileSync(path.join(t, "data/cues.json"), JSON.stringify([
      { sfx: "synth-pop", scene: ids[0], at: 0.15, vol: 0.2 },
      { sfx: "synth-whoosh", scene: ids[1], at: 0.2, vol: 0.2 },
      { sfx: "laser-zap", scene: ids[1], at: 0.4, vol: 0.2 },
    ], null, 2) + "\n");
    const mixOut = path.join(t, "assets/audio/mix.m4a");
    const before = existsSync(mixOut) ? statSync(mixOut).mtimeMs : 0;
    const p = spawnSync("node", ["scripts/build-timeline.mjs"], { cwd: t, encoding: "utf8", timeout: 240000 });
    const out = (p.stdout || "") + (p.stderr || "");
    rec("build-timeline exit 0 dù cue trỏ SFX không có", p.status === 0, `exit ${p.status}: ${out.split("\n").filter((l) => /Error|missing/.test(l)).slice(0, 2).join(" | ").slice(0, 240)}`);
    rec("không còn lỗi 'missing SFX'", !/missing SFX/.test(out));
    rec("mix.m4a được ghi mới", existsSync(mixOut) && statSync(mixOut).mtimeMs > before);
    rec("cảnh báo nêu synth-pop → pop", /synth-pop[^\n]*\bpop\b/.test(out.replace(/synth-pop\.mp3/g, "")), out.split("\n").filter((l) => /synth-pop/.test(l)).slice(0, 1).join(""));
    rec("cảnh báo nêu bỏ laser-zap", /laser-zap/.test(out));
    rec("cảnh báo nêu synth-whoosh → swish", /synth-whoosh[^\n]*\bswish\b/.test(out));
  }
}

// ---------- manifest: lõi ghi nhận bản gộp ----------
if (want("manifest")) {
  const man = JSON.parse(readFileSync(path.join(CORE, "pipeline/MANIFEST.json"), "utf8"));
  const e = (man.files || []).find((x) => x.name === "render-audio-mix.mjs" && x.role === "dep");
  const raw = createHash("sha256").update(readFileSync(MIX)).digest("hex");
  rec("MANIFEST có mục dep render-audio-mix.mjs", !!e);
  rec("MANIFEST sha = sha256 file lõi hiện tại", e?.sha === raw, `${String(e?.sha).slice(0, 8)} vs ${raw.slice(0, 8)}`);
  rec("MANIFEST mergeNotes nói về SFX thay thế", /SFX/.test(e?.mergeNotes || "") && Array.isArray(e?.merged) && e.merged.length > 0, e?.mergeNotes);
  rec("baseSha khác sha (đã gộp thật)", e && e.baseSha !== e.sha);
  const mm = readFileSync(path.join(WS, "tools/core/make-manifest.mjs"), "utf8");
  rec("make-manifest.mjs khai báo gộp cho dep lib/render-audio-mix.mjs", /lib\/render-audio-mix\.mjs/.test(mm));
}
done();

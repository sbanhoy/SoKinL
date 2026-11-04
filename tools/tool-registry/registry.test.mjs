import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deburr, loadRegistry, plan, runTool, validate } from "./registry.mjs";

const TMP = mkdtempSync(join(tmpdir(), "regtest-"));

function makeClickTrack(path) {
  const py = `
import sys
sys.path.insert(0, "tools/beat-sync")
import test_beatcut as tb
tb.write_wav(r"${path}", tb.click_track(120.0, 10.0))
`;
  const r = spawnSync("python3", ["-c", py], { encoding: "utf8" });
  assert.equal(r.status, 0, `tạo wav lỗi: ${r.stderr}`);
}

test("registry hợp lệ: mọi tool có schema, placeholder khớp inputs", () => {
  assert.deepEqual(validate(loadRegistry()), []);
});

test("deburr bỏ dấu để so khớp câu nói", () => {
  assert.equal(deburr("Cắt theo NHỊP nhạc"), "cat theo nhip nhac");
});

test("plan: câu tiếng Việt -> bước beatcut, báo thiếu input audio", () => {
  const p = plan("dựng video cắt theo nhịp nhạc giúp em");
  assert.ok(p.intents.includes("beat-cut"), `intents=${p.intents}`);
  assert.ok(p.steps.map((s) => s.tool).includes("beatcut"));
  assert.equal(p.ready, false);
  assert.deepEqual(p.steps.find((s) => s.tool === "beatcut").missing, ["audio"]);
});

test("plan: nhiều ý định 1 câu, giữ thứ tự registry, không lặp bước", () => {
  const p = plan("chuẩn hoá âm lượng rồi ghép clip và làm thumbnail");
  assert.deepEqual([...p.intents].sort(), ["assemble", "loudness", "poster"]);
  const names = p.steps.map((s) => s.tool);
  assert.equal(new Set(names).size, names.length, "bước bị lặp");
  assert.ok(names.includes("loudnorm") && names.includes("concat") && names.includes("poster"));
  assert.equal(p.unknown, false);
});

test("plan: câu lạc đề -> unknown, không bịa bước", () => {
  const p = plan("hôm nay trời đẹp quá");
  assert.equal(p.unknown, true);
  assert.equal(p.steps.length, 0);
});

test("run: thiếu input bắt buộc -> fail rõ ràng (code 2)", () => {
  const r = runTool("beatcut", {});
  assert.equal(r.ok, false);
  assert.equal(r.code, 2);
  assert.match(r.stderr, /thiếu input: audio/);
});

test("run: beatcut chạy thật trên click 120 BPM qua registry", () => {
  const wav = join(TMP, "click120.wav");
  makeClickTrack(wav);
  assert.ok(existsSync(wav), "wav không được tạo");
  const r = runTool("beatcut", { audio: wav, min_cut: 0.8 });
  assert.equal(r.ok, true, r.stderr);
  assert.ok(r.json, "không parse được JSON");
  assert.ok(Math.abs(r.json.bpm - 120) <= 2, `bpm=${r.json.bpm}`);
  assert.ok(r.json.cuts_count >= 4, `cuts=${r.json.cuts_count}`);
});

test("run: probe trả JSON có duration", () => {
  const wav = join(TMP, "click120.wav");
  if (!existsSync(wav)) makeClickTrack(wav);
  const r = runTool("probe", { src: wav });
  assert.equal(r.ok, true, r.stderr);
  const dur = Number(r.json?.format?.duration);
  assert.ok(dur > 9 && dur < 11, `duration=${dur}`);
});

test("plan: video từ srt -> probe + hypit-render", () => {
  const p = plan("dựng video từ phụ đề giúp mình");
  assert.ok(p.intents.includes("video-from-srt"));
  assert.ok(p.steps.map((s) => s.tool).includes("hypit-render"));
});

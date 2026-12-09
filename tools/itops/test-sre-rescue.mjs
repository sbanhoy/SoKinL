// Unit & Integration tests for SRE 24/7 Daemon, Health, Daily Brief, and Studio Auto-Rescue Engine
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { autoRescueProject } from "../../sokinl-ai/app/auto-rescue.mjs";
import { runAllChecks } from "./health.mjs";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("autoRescueProject repairs broken script.json, storyboard.json, cues.json, stale lock, and facts.md", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sre-rescue-test-"));
  try {
    fs.mkdirSync(path.join(tmpDir, "data"), { recursive: true });
    // Create stale lock (> 15 min old)
    const lockPath = path.join(tmpDir, ".build.lock");
    fs.writeFileSync(lockPath, "stale-lock");
    const oldTime = new Date(Date.now() - 25 * 60 * 1000);
    fs.utimesSync(lockPath, oldTime, oldTime);

    // Create script.json with overly long voiceover and missing on_screen_text
    const script = {
      scenes: [
        {
          id: "s01",
          voiceover: "Chôm chôm Long Khánh tươi ngon mới hái tại vườn sáng nay giá chỉ 45k một ký giao tận nơi trong ngày",
          lines: [{ text: "Chôm chôm Long Khánh tươi ngon mới hái tại vườn sáng nay giá chỉ 45k một ký giao tận nơi trong ngày" }],
        },
        {
          id: "s02",
          voiceover: "Nhắn Zalo đặt hàng ngay hôm nay để nhận ưu đãi 15%",
          lines: [{ text: "Nhắn Zalo đặt hàng ngay hôm nay để nhận ưu đãi 15%" }],
        },
      ],
    };
    fs.writeFileSync(path.join(tmpDir, "data", "script.json"), JSON.stringify(script, null, 2));

    // Create cues.json with nonexistent scene and invalid word anchor
    const cues = [
      { scene: "s01", word: "email_khong_co", sfx: "whoosh" },
      { scene: "s99_nonexistent", sfx: "pop" },
    ];
    fs.writeFileSync(path.join(tmpDir, "data", "cues.json"), JSON.stringify(cues, null, 2));

    const fakeJob = {
      id: "job-test-123",
      error: "exit code 1: gate A fail — câu quá dài",
      step: "gateA",
      logs: ["✖ gate A fail: câu quá dài"],
    };

    const report = await autoRescueProject({
      projectId: "test-proj",
      projectDir: tmpDir,
      lastJob: fakeJob,
      kitId: "farm",
    });

    assert.ok(Array.isArray(report.healedActions), "Should return healedActions array");
    assert.ok(report.healedActions.length >= 3, "Should perform multiple deterministic heal actions");
    assert.equal(fs.existsSync(lockPath), false, "Stale .build.lock should be removed");
    assert.equal(fs.existsSync(path.join(tmpDir, "data", "facts.md")), true, "facts.md should be created");

    const fixedCues = JSON.parse(fs.readFileSync(path.join(tmpDir, "data", "cues.json"), "utf8"));
    assert.equal(fixedCues.length, 1, "Cues for nonexistent scenes should be removed");
    assert.equal(fixedCues[0].word, undefined, "Invalid cue word should be converted to time offset");
    assert.equal(typeof fixedCues[0].at, "number");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("health.mjs includes flow_music_cache and cloud_llm_offload checks", async () => {
  const report = await runAllChecks(WORKSPACE);
  assert.ok(Array.isArray(report.checks));
  const ids = new Set(report.checks.map((c) => c.id));
  assert.ok(ids.has("flow_music_cache"), "Should check Google Flow music cache");
  assert.ok(ids.has("cloud_llm_offload"), "Should check Command-Code deepseek-v4.1-flash offload");
});

test("sre-status.json and sre-to-dsh.md inbox artifacts are present and valid", () => {
  const statusFile = path.join(WORKSPACE, ".agents", "state", "sre-status.json");
  const inboxFile = path.join(WORKSPACE, ".agents", "inbox", "sre", "sre-to-dsh.md");
  assert.equal(fs.existsSync(statusFile), true, "sre-status.json should exist");
  assert.equal(fs.existsSync(inboxFile), true, "sre-to-dsh.md should exist");
  const st = JSON.parse(fs.readFileSync(statusFile, "utf8"));
  assert.ok(st.lastPatrolAt || st.rescuedProjectsCount >= 0);
});

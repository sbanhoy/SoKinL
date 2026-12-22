// Preset có câu riêng thì chữ trên hình phải khớp câu giọng đọc, không giữ chữ của video mẫu (22/12/2026).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildViralKitDraft, SPECIALIZED_KIT_PRESETS } from "./viral-kits-engine.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

async function draft(kit, prompt) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `vke-${kit}-`));
  try {
    fs.mkdirSync(path.join(dir, "data"));
    for (const f of ["script.json", "storyboard.json"]) {
      fs.copyFileSync(path.join(REPO, "kits", `kit-${kit}`, "data", f), path.join(dir, "data", f));
    }
    await buildViralKitDraft(dir, kit, prompt, null, { enableLlm: false });
    const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
    return { script: read("script.json"), board: read("storyboard.json"), facts: fs.readFileSync(path.join(dir, "data", "facts.md"), "utf8") };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("english-listening: câu trên hình đúng câu giọng đọc", async () => {
  const { script, board } = await draft("english-listening", "Bài luyện nghe: Linh đi chợ sáng thứ bảy (Saturday market)");
  for (const scene of board.scenes.filter((s) => s.en)) {
    const spoken = script.scenes.find((s) => s.id === scene.id);
    assert.equal(scene.en, spoken.lines[0].text, scene.id);
  }
});

test("english-listening: đáp án đúng ô, có trong câu nghe", async () => {
  const { board } = await draft("english-listening", "Saturday market");
  const quiz = board.scenes.find((s) => s.options);
  const answer = board.scenes.find((s) => s.answer).answer;
  const [letter, text] = answer.split(" — ");
  assert.equal(quiz.options["ABCD".indexOf(letter)].toUpperCase(), text);
  assert.ok(quiz.options.every((o) => !/^[A-D]\./.test(o)), "kit tự đánh chữ cái, ô không được ghi lại");
});

test("travel-spot: nhãn đầu theo đề, không giữ nhãn Ninh Bình của mẫu", async () => {
  const { board } = await draft("travel-spot", "Lịch trình 2 ngày ở Đà Lạt cho người mê cà phê");
  assert.ok(!/ninh bình|tràng an|hoa lư|hang múa|tam cốc/i.test(JSON.stringify(board)));
});

test("travel-spot Đà Lạt: ảnh đi cùng credit, có trong media.json, đề 2 ngày ra lịch 2 ngày", async () => {
  const media = JSON.parse(fs.readFileSync(path.join(REPO, "kits/kit-travel-spot/data/media.json"), "utf8")).items;
  const { board, facts } = await draft("travel-spot", "Lịch trình 2 ngày ở Đà Lạt cho người mê cà phê");
  assert.match(board.scenes[0].eyebrow, /2 NGÀY/);
  for (const scene of board.scenes) {
    const item = media.find((m) => m.full === scene.photo);
    assert.ok(item, `${scene.photo} thiếu nguồn`);
    const credit = scene.credit.toLowerCase();
    assert.ok(credit.includes(item.license.toLowerCase()), `${scene.id}: ${scene.credit}`);
    assert.ok(credit.includes(item.artist.normalize("NFKC").toLowerCase()), `${scene.id}: ${scene.credit}`);
  }
  assert.match(facts, /## Nguồn/);
});

test("travel-spot Đà Lạt: không nêu giá, km, nhiệt độ khi chưa có nguồn", () => {
  const presets = SPECIALIZED_KIT_PRESETS["travel-spot"].filter((p) => p.meta.destination === "Đà Lạt");
  assert.equal(presets.length, 2);
  for (const p of presets) assert.doesNotMatch(JSON.stringify(p.scenes), /\d+\s*(k\b|km|độ|m\b|đ\b|h\d)/i);
});

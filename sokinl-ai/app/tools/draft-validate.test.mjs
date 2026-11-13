// Test tái hiện 3 lỗi thật trong fail-analysis 14 ngày tới 13/11/2026 (nhóm 1, 12, 13).
// Mỗi ca: dữ liệu nháp ĐÚNG NHƯ log lỗi → trước khi sửa validator/renderer fail, sau khi sửa pass.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateDraft, COMIC_TYPES } from "./draft-validate.mjs";

function optionCompareDraft({ optionScenes = 3 } = {}) {
  const ids = ["s01", "s02", "s03", "s04", "s05", "s06"].slice(0, optionScenes + 2);
  const scenes = [
    {
      id: ids[0],
      type: "stack",
      count: { unit: "CÁCH" },
      items: Array.from({ length: optionScenes + 1 }, (_, i) => ({ opt: i + 1, at: `cach-${i + 1}` })),
      alert: { text: "DỄ CHỌN NHẦM", at: "nhầm" },
    },
  ];
  for (let i = 1; i <= optionScenes; i++) {
    scenes.push({
      id: ids[i],
      type: "option",
      opt: i,
      at: `cach-${i + 1}`,
      chips: [{ text: `LỰA CHỌN ${i}`, at: "chọn" }],
    });
  }
  scenes.push({ id: ids[ids.length - 1], type: "pick", title: { text: "CHỌN NHANH", at: "chọn" }, rows: [] });
  return {
    script: { title: "5 chủ đề cho bé", scenes: scenes.map((s) => ({ id: s.id, on_screen_text: `Lựa chọn ${s.id}`, voiceover: "x" })) },
    // ĐÚNG ca 06h 13/11 (project ngay-5-chu-de-ba-dung): KHÔNG có top-level options.
    storyboard: { scenes },
  };
}

test("1. option-compare thiếu top-level options (ca 06h 13/11) → tự thêm 3 options đủ name+icon", () => {
  const draft = optionCompareDraft({ optionScenes: 3 });
  assert.equal(draft.storyboard.options, undefined, "fixture phải giống nháp hỏng: không có options");

  const r = validateDraft("option-compare", draft.script, draft.storyboard);
  assert.equal(r.ok, true, r.errors.join("; "));
  assert.equal(r.repaired, true);
  assert.equal(r.storyboard.options.length, 3);
  for (const o of r.storyboard.options) {
    assert.equal(typeof o.name, "string");
    assert.ok(o.name.length > 0);
    assert.equal(typeof o.icon, "string");
    assert.ok(o.icon.length > 0);
  }
  // stack không còn đếm cả cảnh pick như một lựa chọn
  const stack = r.storyboard.scenes.find((s) => s.type === "stack");
  assert.equal(stack.items.length, 3);
  // hàm thuần: không sửa object gốc
  assert.equal(draft.storyboard.options, undefined);
});

test("2. option-compare chỉ có 2 lựa chọn (không sửa tất định được) → ok=false, lỗi nói rõ thiếu gì", () => {
  const draft = optionCompareDraft({ optionScenes: 2 });
  const r = validateDraft("option-compare", draft.script, draft.storyboard);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /3.4 lựa chọn/.test(e)), r.errors.join("; "));
});

test("3. comic lẫn type của farm (10/11, 12/11) → đổi về từ vựng comic kèm field renderer cần", () => {
  const storyboard = {
    scenes: [
      { id: "s01", type: "hook", title: "Mở màn" },
      { id: "s02", type: "label", text: "Nhãn farm" },
      { id: "s03", type: "tips", text: "Mẹo farm" },
      { id: "s04", type: "outro", line: "Hết" },
    ],
  };
  const script = { title: "Comic thử", scenes: storyboard.scenes.map((s) => ({ id: s.id, voiceover: "x", on_screen_text: "x" })) };

  const r = validateDraft("comic", script, storyboard);
  assert.equal(r.ok, true, r.errors.join("; "));
  assert.equal(r.repaired, true);
  for (const s of r.storyboard.scenes) {
    assert.ok(COMIC_TYPES.includes(s.type), `loại cảnh ${s.type} không có trong từ vựng comic`);
  }
  const [cover, p1, p2, outro] = r.storyboard.scenes;
  assert.equal(cover.type, "cover");
  assert.ok(cover.title.length > 0 && cover.subtitle.length > 0);
  for (const p of [p1, p2]) {
    assert.equal(p.type, "power");
    assert.ok(p.title.length > 0);
    assert.ok(Array.isArray(p.card.items) && p.card.items.length > 0);
  }
  assert.equal(outro.type, "outro");
  assert.ok(outro.line.length > 0);
});

test("4. english-learning title 32 ký tự (ca 11-08 06:57) → cắt tại ranh giới từ, không nửa từ", () => {
  const script = { title: "Chỉ đường sai kiểu dịch từng chữ" };
  assert.ok(script.title.length > 20);

  const r = validateDraft("english-learning", script, {});
  assert.equal(r.ok, true, r.errors.join("; "));
  assert.equal(r.repaired, true);
  assert.ok(r.script.title.length <= 20, `title còn ${r.script.title.length} ký tự`);
  assert.equal(r.script.title, "Chỉ đường sai kiểu");
  assert.ok(script.title.length > 20, "không được sửa object gốc");
});

test("5. nháp option-compare hợp lệ sẵn → ok, không đánh dấu repaired", () => {
  const draft = optionCompareDraft({ optionScenes: 3 });
  const first = validateDraft("option-compare", draft.script, draft.storyboard);
  // chuẩn hoá lần 1 (thêm options), lần 2 phải im lặng
  const again = validateDraft("option-compare", first.script, first.storyboard);
  assert.equal(again.ok, true, again.errors.join("; "));
  assert.equal(again.repaired, false);
});

test("6. quickstart ghi script.json khi project CHƯA có thư mục data/ (ca ENOENT 12/11) → tự tạo và ghi được", async () => {
  const { draftProject } = await import("./simple-draft.mjs");
  const dir = mkdtempSync(path.join(os.tmpdir(), "draft-mkdir-"));
  assert.equal(existsSync(path.join(dir, "data")), false, "fixture phải không có data/");

  const prev = process.env.DRAFT_LLM_DISABLE;
  process.env.DRAFT_LLM_DISABLE = "1"; // chỉ dùng fallback tất định: không gọi mạng
  try {
    const res = await draftProject({ dir, kit: "farm", prompt: "Video bán mật ong rừng cho bà con vùng cao", runtime: 30 });
    assert.equal(res.ok, true);
    assert.equal(existsSync(path.join(dir, "data", "script.json")), true);
    assert.equal(existsSync(path.join(dir, "data", "storyboard.json")), true);
    const written = JSON.parse(readFileSync(path.join(dir, "data", "script.json"), "utf8"));
    assert.ok(Array.isArray(written.scenes) && written.scenes.length >= 4);
  } finally {
    if (prev === undefined) delete process.env.DRAFT_LLM_DISABLE;
    else process.env.DRAFT_LLM_DISABLE = prev;
  }
});

test("7. project dir không tồn tại → lỗi tiếng Việt rõ, không phải TypeError", async () => {
  const { draftProject } = await import("./simple-draft.mjs");
  const missing = path.join(os.tmpdir(), "khong-co-project-nay-20261113");
  await assert.rejects(() => draftProject({ dir: missing, kit: "farm", prompt: "x" }), /không tồn tại/);
});

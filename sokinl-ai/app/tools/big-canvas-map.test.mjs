import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { adaptKitTemplateDraft } from "./framejam-bridge.mjs";
import { anchorOf, buildCanvasMap, draftOutline, fillCanvasProject, MAP_PRESETS, outlineProblems } from "./big-canvas-map.mjs";

import { buildKitStyles } from "./kit-playbooks-styles.mjs";

const outline = MAP_PRESETS[0].outline;
const norm = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, "");
const spoken = (scene) => scene.lines.flatMap((l) => l.text.split(/\s+/).map(norm)).filter(Boolean);
const anchors = (x) => (x && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => (/^(at|\w+At)$/.test(k) ? [v] : anchors(v))) : []);

test("anchorOf: từ đầu cụm, đếm lần đọc thứ mấy", () => {
  assert.equal(anchorOf("giá bán", ["Ghi giá vốn và giá bán."]), "giá#2");
  assert.equal(anchorOf("Mặt bằng", ["Nhánh thứ hai: mặt bằng."]), "mặt");
  assert.equal(anchorOf("không có", ["Nhánh thứ hai."]), undefined);
});

test("preset đạt luật, mọi mốc vẽ là từ được đọc trong chính cảnh đó", () => {
  assert.deepEqual(outlineProblems(outline), []);
  const { script, storyboard } = buildCanvasMap(outline, { language: "vi" });
  assert.deepEqual(storyboard.scenes.map((s) => s.id), script.scenes.map((s) => s.id));
  storyboard.scenes.forEach((scene, i) => {
    const said = spoken(script.scenes[i]);
    const list = anchors(scene);
    assert.ok(list.length > 0);
    for (const at of list) {
      const [word, n = "1"] = at.split("#");
      assert.ok(said.filter((w) => w === word).length >= Number(n), `${scene.id}: ${at}`);
    }
  });
});

test("bản đồ không còn chữ của sơ đồ mẫu và không lặp lời", () => {
  const { script, storyboard } = buildCanvasMap(outline);
  assert.doesNotMatch(JSON.stringify({ script, storyboard }), /cửa hàng online|website|lạm phát/i);
  assert.equal(new Set(script.scenes.map((s) => s.text)).size, script.scenes.length);
});

test("dàn ý sai bị chặn: số ngoài đề, label không được đọc, thiếu nhánh", () => {
  const branches = outline.branches.map((b, i) => (i ? b : { ...b, label: "Vốn 50 triệu" }));
  const problems = outlineProblems({ ...outline, branches }).join("\n");
  assert.match(problems, /«50»/);
  assert.match(problems, /nguyên văn «Vốn 50 triệu»/);
  assert.match(outlineProblems({ ...outline, branches: branches.slice(0, 2) }).join("\n"), /cần 4–8 nhánh/);
});

test("draftOutline: trả lỗi cho LLM sửa, hết lượt thì dừng chứ không vẽ sơ đồ mẫu", async () => {
  const seen = [];
  const replies = [JSON.stringify({ ...outline, root: "" }), "```json\n" + JSON.stringify(outline) + "\n```"];
  const got = await draftOutline("đề", async (m) => { seen.push(m[1].content); return replies.shift(); });
  assert.equal(got.root, outline.root);
  assert.match(seen[1], /root phải có/);
  await assert.rejects(draftOutline("đề", async () => null, 2), /chưa điền được bản đồ/);
});

const project = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "canvas-map-"));
  fs.mkdirSync(path.join(dir, "data"));
  fs.writeFileSync(path.join(dir, "data", "script.json"), JSON.stringify({ title: "mẫu", voice: { engine: "vieneu" }, scenes: [] }));
  fs.writeFileSync(path.join(dir, "data", "storyboard.json"), JSON.stringify({ topic: "Cửa hàng online", scenes: [] }));
  return dir;
};

test("đường Studio thật: đề mở quán ăn ra đúng sáu nhánh, giữ giọng của project", async (t) => {
  const dir = project();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const res = await adaptKitTemplateDraft(dir, "big-canvas", "Bản đồ tư duy: mở quán ăn nhỏ cần chuẩn bị gì");
  assert.equal(res.branches, 6);
  const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
  assert.equal(read("script.json").voice.engine, "vieneu");
  assert.equal(read("storyboard.json").root.label, "Mở quán ăn");
});

test("không điền được thì báo lỗi và để nguyên file của project", async (t) => {
  const dir = project();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const before = fs.readFileSync(path.join(dir, "data", "script.json"), "utf8");
  await assert.rejects(fillCanvasProject(dir, "Bản đồ tư duy về trồng rau", { chat: async () => "xin lỗi" }), /chưa điền được/);
  assert.equal(fs.readFileSync(path.join(dir, "data", "script.json"), "utf8"), before);
});

test("big-canvas: mọi style là mực tối trên giấy sáng; kit khác giữ bảng màu cũ", () => {
  const lum = (hex) => [1, 3, 5].reduce((n, i) => n + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
  for (const st of buildKitStyles("big-canvas")) {
    assert.ok(lum(st.palette.bg) > 220, `${st.id} nền ${st.palette.bg}`);
    assert.ok(lum(st.palette.ink) < 60, `${st.id} chữ ${st.palette.ink}`);
  }
  assert.equal(buildKitStyles("stickman-meme")[0].palette.bg, "#1A1528");
});

test("hook đọc dài sau nét vẽ cuối thì bị chặn (hình đứng quá 2 giây, qc-kit tạch 22/12)", () => {
  const hook = { ...outline.hook, sticky: outline.hook.sticky.slice(0, 2), lines: [...outline.hook.lines.slice(0, 2), "Có sáu nhánh, và nhánh nào cũng nối về một chỗ: quán của bạn."] };
  assert.match(outlineProblems({ ...outline, hook }).join("; "), /hình sẽ đứng/);
  assert.deepEqual(outlineProblems(outline), []);
});

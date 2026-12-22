// 22/12/2026: cổng cho cảnh tới sceneWordLimit (22 từ) nhưng khâu ghi file cắt ở 18 từ, nên câu 19 từ
// hợp lệ bị xén đuôi («…đồng ý với bạn về vấn đề», «… Nếu con nói») và giọng đọc đọc câu cụt.
// Chạy: node --test sokinl-ai/app/tools/simple-draft-cat-cau.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { draftProject, draftBudget, sceneWordLimit, cleanSpokenLine } from "./simple-draft.mjs";

const n = (s) => s.split(/\s+/).filter(Boolean).length;

test("cảnh dài hơn ngân sách nhưng trong trần cổng thì giữ nguyên câu", async () => {
  const words = (k, tail) => `${Array.from({ length: k - n(tail) }, (_, i) => ["sóng", "nhà", "tường", "phòng"][i % 4]).join(" ")} ${tail}`;
  let cap = 0;
  let limit = 0;
  let long = "";
  const dir = mkdtempSync(path.join(os.tmpdir(), "draft-cat-"));
  await draftProject({
    dir, kit: "tech", prompt: "Vì sao Wi-Fi yếu khi đứng xa", runtime: 80,
    llm: async () => {
      const b = draftBudget({ runtime: 80, sceneCount: 19 });
      cap = b.wordsPerScene[1];
      limit = sceneWordLimit(b);
      long = words(cap + 1, "đi qua bức tường này.");
      return JSON.stringify({
        title: "Wi-Fi yếu khi đứng xa",
        scenes: Array.from({ length: 19 }, (_, i) => ({ id: `s${i + 1}`, voiceover: i === 8 ? long : words(14, "yếu dần khi xa."), on_screen_text: "Sóng yếu dần" })),
      });
    },
  });
  assert.ok(cap + 1 <= limit, "ca thử phải nằm trong trần cổng");
  const s = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
  assert.match(s.scenes[8].voiceover, /đi qua bức tường này/);
});

test("vượt trần thì bỏ trọn câu cuối, không để lại nửa câu", () => {
  const a = "Nếu con hay nói sai câu này thì hãy nhắc con rằng agree là động từ.";
  const out = cleanSpokenLine(`${a} Nếu con nói đúng thì nhớ khen con ngay nhé.`, { maxWords: 18, display: true });
  assert.equal(out.replace(/[.!?]+$/, ""), a.replace(/\.$/, ""));
});

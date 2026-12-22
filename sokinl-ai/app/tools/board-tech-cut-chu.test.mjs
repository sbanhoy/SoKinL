// 22/12/2026, dựng thử kit tech: ô chữ ra «Không phải tính», «Động», «Nên cách chuẩn vẫn là 'I».
// Chạy: node --test sokinl-ai/app/tools/board-tech-cut-chu.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { polishText } from "./board-util.mjs";
import { techFallback } from "./board-tech.mjs";

test("từ loại («động từ», «tính từ») không bị coi là hư từ treo; «từ» đứng lẻ vẫn bị bỏ", () => {
  assert.equal(polishText("Không phải tính từ"), "Không phải tính từ");
  assert.equal(polishText("Động từ"), "Động từ");
  assert.equal(polishText("Agree là động từ."), "Agree là động từ");
  assert.equal(polishText("Hàng lấy từ"), "Hàng lấy");
});

test("bảng dự phòng dạng flow giữ trọn vế dưới 40 ký tự", () => {
  const b = techFallback({ id: "s12", voiceover: "Nhưng 'agree' là động từ trạng thái. Nên cách chuẩn vẫn là 'I agree'.", on_screen_text: "Chuẩn vẫn là I agree" }, new Set());
  assert.deepEqual(b.steps.map((s) => s.label), ["'agree' là động từ trạng thái", "Nên cách chuẩn vẫn là 'I agree'"]);
});

test("bảng dự phòng dạng tree tách ở từ nối gần giữa, không chẻ đôi cụm «duy nhất»", () => {
  const b = techFallback({ id: "s06", voiceover: "Bài viết cũng nói lựa chọn duy nhất để dùng 'agree' là 'I agree'.", on_screen_text: "Duy nhất: I agree" }, new Set());
  assert.deepEqual(b.children.map((c) => c.title), ["Bài viết cũng nói lựa chọn duy nhất", "để dùng 'agree' là 'I agree'"]);
});

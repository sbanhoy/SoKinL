// text-clip.test.mjs — clipWords: cắt chữ hiển thị theo ranh giới từ.
// Chạy: node --test sokinl-ai/app/tools/text-clip.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { clipWords } from "./text-clip.mjs";

const words = (s) => String(s).split(/\s+/).filter(Boolean);

test("vừa max thì giữ nguyên", () => {
  assert.equal(clipWords("Ngắn gọn", 20), "Ngắn gọn");
  assert.equal(clipWords("MIỄN PHÍ, DỄ LÀM QUEN", 21), "MIỄN PHÍ, DỄ LÀM QUEN");
});

test("chuẩn hoá NFC + gộp khoảng trắng", () => {
  assert.equal(clipWords("  Ngắn   gọn  ", 20), "Ngắn gọn");
  const decomposed = "Họa sĩ".normalize("NFD");
  assert.equal(clipWords(decomposed, 20), "Họa sĩ");
});

test("ca thật option-compare: không cắt giữa từ QUEN", () => {
  const out = clipWords("MIỄN PHÍ, DỄ LÀM QUEN", 20);
  assert.equal(out, "MIỄN PHÍ, DỄ LÀM");
  assert.ok(!out.includes("QUE"));
  assert.ok(out.length <= 20);
});

test("bỏ dấu , ; : thừa ở cuối", () => {
  assert.equal(clipWords("MIỄN PHÍ, DỄ LÀM QUEN", 10), "MIỄN PHÍ");
  assert.equal(clipWords("Xin chào;", 20), "Xin chào");
  assert.equal(clipWords("Một hai ba:", 20), "Một hai ba");
  assert.ok(!/[,;:]$/.test(clipWords("MIỄN PHÍ, DỄ LÀM QUEN", 10)));
});

test("không bao giờ cắt giữa từ: mọi từ ra đều là từ nguyên vẹn của đầu vào", () => {
  const inputs = [
    ["MIỄN PHÍ, DỄ LÀM QUEN", 20],
    ["Chọn theo việc, không theo tên công cụ", 24],
    ["Đổi router Wi-Fi 7 mà mạng vẫn giật khi cả nhà xem phim", 36],
    ["Họa sĩ Nguyễn Hùng Lân", 12],
    ["Cà phê phin truyền thống đậm đà", 26],
  ];
  for (const [s, max] of inputs) {
    const out = clipWords(s, max);
    const inWords = s.normalize("NFC").trim().split(/\s+/);
    const outWords = words(out);
    assert.ok(outWords.length >= 1, `${s}: rỗng`);
    assert.ok(out.length <= max || outWords.length === 1, `${s} (${max}): "${out}" dài ${out.length}`);
    outWords.forEach((w, i) => {
      const raw = inWords[i];
      const bare = raw.replace(/[,;:.!?…]+$/, "");
      assert.ok(w === raw || w === bare, `${s}: từ ${i} bị cắt ("${w}")`);
    });
  }
});

test("từ đầu dài hơn max thì trả nguyên từ đầu", () => {
  assert.equal(clipWords("Supercalifragilisticexpialidocious là một từ dài", 10), "Supercalifragilisticexpialidocious");
});

test("không thêm dấu ba chấm", () => {
  assert.ok(!clipWords("Miễn phí, dễ làm quen cho người mới", 12).includes("…"));
});

test("đầu vào rỗng / không phải chuỗi", () => {
  assert.equal(clipWords("", 20), "");
  assert.equal(clipWords("   ", 20), "");
  assert.equal(clipWords(null, 20), "");
  assert.equal(clipWords(undefined, 20), "");
  assert.equal(clipWords(123, 20), "123");
});

test("max nhỏ hơn/tối thiểu không ném lỗi", () => {
  assert.equal(clipWords("Một hai ba", 0), "Một");
  assert.equal(clipWords("Một hai ba", -5), "Một");
  assert.equal(clipWords("Một hai ba", 1), "Một");
});

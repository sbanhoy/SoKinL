// text-clip.test.mjs — clipWords: cắt chữ hiển thị theo ranh giới từ.
// Chạy: node --test sokinl-ai/app/tools/text-clip.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { clipWords, clipTitle } from "./text-clip.mjs";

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

test("không cắt ngang tên riêng nhiều chữ (Buôn Ma | Thuột, mẫu farm tiep31 21/12/2026)", () => {
  assert.equal(clipWords("Cà phê Robusta Buôn Ma Thuột", 26), "Cà phê"); // cụm viết hoa liền nhau, lùi trọn cụm
  assert.equal(clipWords("Cà phê rang mộc Buôn Ma Thuột", 24), "Cà phê rang mộc");
  // tên riêng trọn vẹn trong giới hạn thì giữ
  assert.equal(clipWords("Cà phê Buôn Ma Thuột ngon đậm", 20), "Cà phê Buôn Ma Thuột");
  // cả chuỗi là tên riêng: không trả rỗng
  assert.equal(clipWords("Thành Phố Hồ Chí Minh", 12), "Thành Phố Hồ");
  // chữ in hoa toàn bộ: giữ luật cũ
  assert.equal(clipWords("CÀ PHÊ BUÔN MA THUỘT", 14), "CÀ PHÊ BUÔN MA");
});

test("clipTitle: tiêu đề ngắn giữ trọn cụm tên riêng khi cụm vừa giới hạn (farm label tiep31g 21/12/2026)", () => {
  // server sanitizeStoryboard trước cắt «Cà phê Robusta Buôn Ma» (mất «Thuột»)
  assert.equal(clipTitle("Cà phê Robusta Buôn Ma Thuột", 26), "Robusta Buôn Ma Thuột");
  // vừa giới hạn thì giữ nguyên
  assert.equal(clipTitle("Cà phê Buôn Ma Thuột", 26), "Cà phê Buôn Ma Thuột");
  // không có cụm tên riêng bị cắt: như clipWords
  assert.equal(clipTitle("Một hai ba bốn năm sáu bảy", 12), clipWords("Một hai ba bốn năm sáu bảy", 12));
  // cụm tên riêng dài hơn giới hạn: như clipWords
  assert.equal(clipTitle("Cà phê Thành Phố Hồ Chí Minh", 12), clipWords("Cà phê Thành Phố Hồ Chí Minh", 12));
  // chữ in hoa toàn bộ: như clipWords
  assert.equal(clipTitle("CÀ PHÊ ROBUSTA BUÔN MA THUỘT", 26), clipWords("CÀ PHÊ ROBUSTA BUÔN MA THUỘT", 26));
  // tên riêng chỉ là phần nhỏ của tiêu đề: không thay cả tiêu đề bằng tên
  assert.equal(clipTitle("Mẹo nhỏ cho bạn khi đi Đà Lạt", 25), clipWords("Mẹo nhỏ cho bạn khi đi Đà Lạt", 25));
});

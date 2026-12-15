// Test builder storyboard riêng của kit comic (schema cover/power/statement/outro).
// Chạy: node --test sokinl-ai/app/tools/simple-draft-comic.test.mjs
//
// Vì sao có file này: kit comic dùng bộ loại cảnh riêng trong data/theme.json
// (cover, stats, power, statement, outro). Trước 12/11/2026 simple-draft rơi nhầm vào
// farmStoryboard nên storyboard ra hook/label/tips và build-timeline chết với
// "Invalid storyboard: unknown scene type" — ca 06h sáng 12/11 không ra video.
import test from "node:test";
import assert from "node:assert/strict";
import {
  comicStoryboard,
  comicBoomWord,
  comicCoverTitle,
  COMIC_SCENE_TYPES,
  COMIC_BOOM_MAX_CHARS,
} from "./simple-draft.mjs";

const COMIC_THEME_TYPES = ["cover", "stats", "power", "statement", "outro"];

const IDS = ["s01", "s02", "s03", "s04", "s05"];
const VO = [
  "Cắt video kiểu truyện tranh mà vẫn kịp giờ lên sóng.",
  "Bước một là chọn đúng khung panel cho từng đoạn thoại.",
  "Bước hai là căn chữ nằm gọn trong khung, không tràn viền.",
  "Một cú bấm là studio tự lo phần cắt ghép thủ công.",
  "Nhắn tin để nhận kit comic trước khi mở bán đại trà.",
];
const OST = [
  "KỊP LÊN SÓNG",
  "PANEL CHUẨN",
  "CHỮ GỌN KHUNG",
  "QUÁ TIỆN",
  "NHẬN KIT NGAY",
];

test("1. 5 cảnh ra đúng bộ loại cảnh của theme comic, giữ nguyên id", () => {
  const board = comicStoryboard(IDS, VO, OST, "Kit Comic");
  assert.deepEqual(board.scenes.map((s) => s.id), IDS);
  const types = board.scenes.map((s) => s.type);
  assert.deepEqual(types, ["cover", "power", "power", "statement", "outro"]);
  for (const t of types) {
    assert.ok(COMIC_SCENE_TYPES.includes(t), `loại cảnh ${t} không có trong từ vựng comic`);
    assert.ok(COMIC_THEME_TYPES.includes(t), `loại cảnh ${t} không có trong theme`);
  }
});

test("2. cảnh cover có issue/version/title/subtitle để renderer vẽ được", () => {
  const cover = comicStoryboard(IDS, VO, OST, "Kit Comic").scenes[0];
  for (const key of ["issue", "version", "title", "subtitle"]) {
    assert.equal(typeof cover[key], "string");
    assert.ok(cover[key].length > 0, `cover.${key} rỗng`);
  }
  assert.equal(cover.title, "KIT COMIC");
  assert.equal(cover.subtitle, "KỊP LÊN SÓNG");
});

test("3. cảnh power có kicker + title + card list đúng schema comic-cards", () => {
  const power = comicStoryboard(IDS, VO, OST, "Kit Comic").scenes[1];
  assert.equal(power.type, "power");
  assert.match(power.kicker, /^PANEL #\d+$/);
  assert.equal(power.title, "PANEL CHUẨN");
  assert.equal(power.card.kind, "list");
  assert.ok(Array.isArray(power.card.items) && power.card.items.length >= 1);
  assert.equal(power.card.items[0].text, "PANEL CHUẨN");
  for (const it of power.card.items) assert.ok(String(it.text || "").length > 0);
});

test("4. cảnh statement có chữ ngắn (không tràn khung) và sub là câu trên hình", () => {
  const st = comicStoryboard(IDS, VO, OST, "Kit Comic").scenes[3];
  assert.equal(st.type, "statement");
  assert.ok(st.text.length > 0 && st.text.length <= COMIC_BOOM_MAX_CHARS, `text "${st.text}" phải ngắn để không tràn khung`);
  assert.equal(st.text, st.text.toUpperCase());
  assert.equal(st.sub, "QUÁ TIỆN");
});

test("5. cảnh outro chốt bằng line + continued của brand", () => {
  const outro = comicStoryboard(IDS, VO, OST, "Kit Comic").scenes.at(-1);
  assert.equal(outro.type, "outro");
  assert.equal(outro.line, "NHẬN KIT NGAY");
  assert.ok(String(outro.continued || "").length > 0);
});

test("6. video ngắn 3 cảnh vẫn đúng schema (cover, power, outro)", () => {
  const board = comicStoryboard(["a", "b", "c"], ["Mở", "Thân", "Chốt"], ["MỞ", "THÂN", "CHỐT"], "Tiêu đề");
  assert.deepEqual(board.scenes.map((s) => s.type), ["cover", "power", "outro"]);
  assert.deepEqual(board.scenes.map((s) => s.id), ["a", "b", "c"]);
});

test("7. thiếu câu trên hình vẫn không ra field rỗng/undefined", () => {
  const board = comicStoryboard(IDS, [], [], "");
  for (const s of board.scenes) {
    assert.ok(COMIC_SCENE_TYPES.includes(s.type));
    if (s.type === "cover") assert.ok(s.title && s.subtitle);
    if (s.type === "power") assert.ok(s.title && s.card.items[0].text);
    if (s.type === "statement") assert.ok(s.text && s.sub);
    if (s.type === "outro") assert.ok(s.line);
  }
});

test("8. cover nhận đủ tiêu đề kịch bản, không cắt còn 4 từ", () => {
  const cover = comicStoryboard(IDS, VO, OST, "Kit Comic: Cắt Hay Auto?").scenes[0];
  assert.equal(cover.title, "KIT COMIC: CẮT HAY AUTO?");
  // renderer tách từng từ thành span .w, CSS tự ngắt dòng nên title không cần ký tự xuống dòng
  assert.ok(!cover.title.includes("\n"));
});

test("9. tiêu đề bìa dài bất thường bị chặn ở 16 từ, rỗng thì lấy câu dự phòng", () => {
  const long = Array.from({ length: 20 }, (_, i) => `từ${i + 1}`).join(" ");
  assert.equal(comicCoverTitle(long).split(/\s+/).length, 16);
  assert.equal(comicCoverTitle(""), "KIT COMIC");
  assert.equal(comicCoverTitle("  "), "KIT COMIC");
});

test("10. cụm 'bùm' lấy cụm có nghĩa, không cắt nửa từ", () => {
  assert.equal(comicBoomWord("cắt thủ công hay auto-edit?"), "AUTO-EDIT");
  assert.equal(comicBoomWord("tốc độ diệt khủng long!"), "KHỦNG LONG");
  assert.equal(comicBoomWord("quá tiện"), "QUÁ TIỆN");
  assert.equal(comicBoomWord("một cú bấm"), "CÚ BẤM");
  assert.equal(comicBoomWord("MÀU NỔ, PANEL RÕ"), "MÀU NỔ RÕ");
  assert.equal(comicBoomWord("PANEL #02"), "BÙM!");
  assert.equal(comicBoomWord(""), "BÙM!");
  for (const s of ["một cú bấm là studio tự lo phần cắt ghép", "Bước hai là căn chữ nằm gọn trong khung"]) {
    assert.ok(comicBoomWord(s).length <= COMIC_BOOM_MAX_CHARS, `"${s}" ra quá dài`);
  }
});

test("11. statement không in nhãn panel thay cho nội dung", () => {
  const board = comicStoryboard(["a", "b", "c", "d"], ["Mở", "Thân", "Gần cuối", "Chốt"], ["MỞ", "THÂN", "PANEL #02", "CHỐT"], "Kit Comic");
  const st = board.scenes.find((s) => s.type === "statement");
  assert.equal(st.text, "BÙM!", "không có nội dung thì dùng chữ bùm mặc định, không in PANEL #02");
  assert.equal(st.sub, "PANEL #02");
});

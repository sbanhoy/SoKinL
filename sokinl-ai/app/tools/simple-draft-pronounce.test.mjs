// Test bảng phát âm: chữ hiển thị giữ chính tả chuẩn, phiên âm chỉ cho giọng đọc (14/11/2026).
// Chạy: node --test sokinl-ai/app/tools/simple-draft-pronounce.test.mjs
//
// Vì sao có file này: ca tech 14/11 17:26 ("Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu") ra lời đọc +
// phụ đề "oai phai 7", "chín phẩy sáu Gbps". Từ đây: voiceover/lines[].text/on_screen_text giữ
// chính tả; cách đọc nằm ở script.json "pronounce" (lõi applyPronounce gắn line.say cho TTS).
// Test này KHÔNG gọi mạng: draftProject nhận LLM giả trả JSON dựng sẵn.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  draftProject,
  mergePronounce,
  pronounceTermInText,
  revertPhoneticSpelling,
  readDefaultPronounce,
} from "./simple-draft.mjs";

const DEFAULTS = { "Wi-Fi": "oai phai", AI: "ây ai", CapCut: "cáp cắt", Gbps: "gi-ga-bít mỗi giây" };
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

test("1. gộp bảng: mặc định CHỈ từ có trong lời đọc, model trả thì luôn nhận và override", () => {
  const merged = mergePronounce({
    text: "Wi-Fi 7 nhanh hơn Wi-Fi 6, còn CapCut để cắt video.",
    model: { "Wi-Fi": "oai-phai", Gbps: "gờ-bít" },
    defaults: DEFAULTS,
  });
  assert.equal(merged["Wi-Fi"], "oai-phai", "model trả thắng bảng mặc định");
  assert.equal(merged.Gbps, "gờ-bít", "model trả thêm từ không có trong bảng mặc định");
  assert.ok(!("AI" in merged), "AI không xuất hiện trong lời đọc thì không vào bảng");
  assert.equal(merged.CapCut, "cáp cắt", "từ có trong lời đọc lấy từ bảng mặc định");
});

test("2. khớp NGUYÊN TỪ như respell: không thay một phần của từ khác", () => {
  assert.equal(pronounceTermInText("AI", "AI editor cho người mới"), true);
  assert.equal(pronounceTermInText("AI", "mai mốt ai cũng dùng"), false, '"ai" viết thường không phải AI');
  assert.equal(pronounceTermInText("Wi-Fi", "mạng Wi-Fi 7"), true);
  assert.equal(pronounceTermInText("Wi-Fi", "Wi-Fi6 vẫn chạy"), false, "Wi-Fi6 là một từ khác");
  // Cùng chữ nhưng còn từ tiếng Việt viết thường → bỏ khỏi bảng để không đọc sai cả câu.
  const merged = mergePronounce({ text: "AI editor hay ai cũng dùng?", defaults: DEFAULTS });
  assert.ok(!("AI" in merged), "có 'ai' viết thường thì không đưa AI vào bảng");
});

test("3. hậu kiểm đổi ngược phiên âm về chính tả chuẩn", () => {
  const out = revertPhoneticSpelling(
    "Kênh oai phai 7 rộng 320 MHz, ây ai viết kịch bản bằng cáp cắt.",
    DEFAULTS,
  );
  assert.match(out, /Wi-Fi 7/);
  assert.match(out, /\bAI\b/);
  assert.match(out, /CapCut/);
  assert.doesNotMatch(out, /oai phai|ây ai|cáp cắt/i);
  // Không phá từ tiếng Việt bình thường.
  assert.equal(revertPhoneticSpelling("mai mốt ai cũng biết", DEFAULTS), "mai mốt ai cũng biết");
});

// ── Ca tích hợp: draftProject với LLM giả ────────────────────────────────────────────────────────
const VO_GOC = [
  "Wi-Fi 7 rộng 320 MHz, tải phim nhanh hơn Wi-Fi 6. Xem hết video để biết nên nâng cấp chưa.",
  "Băng tần rộng gấp đôi nên nhiều thiết bị cùng lúc vẫn chạy êm, không còn giành sóng hay rớt mạng giữa chừng.",
  "Một luồng 320 MHz cho tốc độ tới 9,6 Gbps, nhanh hơn hẳn chuẩn cũ khi tải file lớn.",
  "Nhà nhiều người dùng chung thì Wi-Fi 6 vẫn đủ, chưa cần nâng cấp vội nếu chưa có thiết bị mới.",
  "Muốn mạng mượt cho cả nhà thì lưu video này lại, cân nhắc Wi-Fi 7 khi mua router mới nhé.",
];
const OST = ["WI-FI 7", "NHIỀU THIẾT BỊ", "9,6 GBPS", "WI-FI 6 VẪN ĐỦ", "LƯU LẠI NHÉ"];

function scriptOf(vo = VO_GOC, pronounce = {}) {
  return {
    editorial_core: {
      target_audience: "Người dùng Wi-Fi tại nhà",
      pain_or_curiosity: "Muốn biết có cần nâng cấp lên Wi-Fi 7",
      core_message: "Wi-Fi 7 nhanh hơn nhờ băng tần rộng",
    },
    hook_selection: {
      hook_candidates: [
        { angle: "result_or_stat", text: "Wi-Fi 7 rộng 320 MHz, tải phim nhanh hơn Wi-Fi 6" },
        { angle: "curiosity_question", text: "Wi-Fi 7 có đáng nâng cấp không?" },
        { angle: "pain_or_mistake", text: "Router cũ chậm vì băng tần hẹp" },
      ],
      selected_hook: "Wi-Fi 7 rộng 320 MHz, tải phim nhanh hơn Wi-Fi 6",
      selection_reason: "Có số liệu cụ thể, đứng một mình vẫn hiểu",
    },
    pronounce,
    title: "Wi-Fi 7 hay Wi-Fi 6",
    scenes: vo.map((t, i) => ({
      id: `s${String(i + 1).padStart(2, "0")}`,
      scene_type: i === 0 ? "hook" : "statement",
      voiceover: t,
      on_screen_text: OST[i % OST.length],
    })),
  };
}

function tempProject(tag) {
  const dir = mkdtempSync(path.join(os.tmpdir(), `draft-pronounce-${tag}-`));
  mkdirSync(path.join(dir, "data"), { recursive: true });
  return dir;
}

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const PHON = /oai[\s-]?phai|ây[\s-]?ai|cáp[\s-]?cắt/i;

test("4. draftProject: phụ đề giữ 'Wi-Fi 7', bảng pronounce ghi vào script.json, say có phiên âm", async () => {
  const dir = tempProject("clean");
  const calls = [];
  const llm = async () => {
    calls.push(1);
    return JSON.stringify(scriptOf());
  };
  const res = await draftProject({ dir, kit: "farm", prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", runtime: 30, llm });
  assert.equal(calls.length, 1, "không có lỗi cứng thì chỉ 1 lần gọi LLM");
  assert.equal(res.llm_calls, 1);

  const script = readJson(path.join(dir, "data/script.json"));
  const scenes = script.scenes;
  assert.ok(scenes.length >= 3, `phải có >= 3 cảnh, có ${scenes.length}`);
  const shown = scenes.flatMap((s) => [s.voiceover, s.on_screen_text, ...(s.lines || []).map((l) => l.text)]).join(" \n ");
  assert.match(shown, /Wi-?Fi/, "chữ hiển thị giữ 'Wi-Fi'");
  assert.doesNotMatch(shown, PHON, "chữ hiển thị không còn phiên âm");
  assert.match(shown, /9,6 Gbps/, "số + đơn vị giữ đúng chính tả");

  assert.equal(script.pronounce?.["Wi-Fi"], "oai phai", "bảng mặc định vào script.json");
  assert.equal(script.pronounce?.MHz, "mê-ga-héc", "MHz cũng nằm trong bảng");
  assert.equal(script.pronounce?.Gbps, "gi-ga-bít mỗi giây", "Gbps cũng nằm trong bảng");

  const said = scenes.flatMap((s) => (s.lines || []).map((l) => l.say || ""));
  assert.ok(said.some((t) => /oai phai/i.test(t)), `giọng đọc nhận phiên âm qua line.say: ${JSON.stringify(said.slice(0, 2))}`);
  assert.ok(said.some((t) => /chín phẩy sáu/.test(t)), "số được đọc thành chữ ở bản đọc, không ở phụ đề");
});

test("5. draftProject: model lỡ viết phiên âm vào lời đọc → đổi ngược trước khi ghi", async () => {
  const phonetic = VO_GOC.slice();
  phonetic[0] = "Kênh oai phai 7 rộng 320 MHz, tải phim nhanh hơn Wi-Fi 6. Xem hết video để biết nên nâng cấp chưa.";
  const dir = tempProject("revert");
  const llm = async () => JSON.stringify(scriptOf(phonetic, { "Wi-Fi": "oai phai" }));
  await draftProject({ dir, kit: "farm", prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", runtime: 30, llm });

  const script = readJson(path.join(dir, "data/script.json"));
  const first = script.scenes[0];
  assert.match(first.voiceover, /Wi-Fi 7/, "phiên âm trong lời đọc được đổi ngược");
  assert.doesNotMatch(first.voiceover, /oai phai/i);
  assert.match(first.lines[0].text, /Wi-Fi 7/);
  assert.match(first.lines[0].say, /oai phai/i, "bản đọc vẫn giữ phiên âm");
  assert.ok(script.pronounce?.["Wi-Fi"], "bảng phát âm vẫn có Wi-Fi");
});

test("6. bảng mặc định đọc được từ file pronounce-vi.json", () => {
  const defaults = readDefaultPronounce();
  assert.equal(defaults["Wi-Fi"], "oai phai");
  assert.equal(defaults.CapCut, "cáp cắt");
  assert.equal(defaults.Premiere, "pờ-rì-mia");
  assert.ok(words(JSON.stringify(defaults)) > 5);
});

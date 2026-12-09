#!/usr/bin/env node
// check-hedge.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa, KHÔNG cần đọc): khâu viết kịch bản giữ "từ giới hạn"
// của sự thật nguồn + đường viết lại sau duyệt nội dung (15/11/2026).
// Ca thật 14–15/11: duyệt nội dung trước dựng chặn 5/14 job trong 36 h. Wi-Fi 7: nguồn "khoảng 9,6 Gbps / lên đến 46 Gbps"
// → kịch bản "Wi-Fi 7 chạm 46 Gbps, Wi-Fi 6 dừng ở 9,6 Gbps"; CapCut: nguồn "hỗ trợ chỉnh sửa 4K" → "Xuất video 4K";
// cà phê: tự thêm "Không cần đun". Viết lại sau khi bị chặn thì nhét lỗi vào --prompt và KHÔNG truyền --runtime
// (server.mjs) → bản viết lại thành video 30 s, và chữ lỗi lọt vào đề/tiêu đề.
//   node tools/studio-ci/checks/check-hedge.mjs                 (không gọi mạng)
//   node tools/studio-ci/checks/check-hedge.mjs --only=unit     (chấm từng phần: unit,prompt,draft,cli,server)
//   node tools/studio-ci/checks/check-hedge.mjs --live          (+ viết 2 kịch bản thật từ research mẫu + duyệt nội dung thật)
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const HEDGE = path.join(WS, "sokinl-ai/app/tools/hedge.mjs");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
const SERVER = path.join(WS, "sokinl-ai/app/server.mjs");
const FIX = path.join(WS, ".agents/fixtures");
let fail = 0;
let warn = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d && !ok ? " — " + String(d).slice(0, 400) : ""}`);
};
const note = (n, d = "") => {
  warn++;
  console.log(`WARN  ${n}${d ? " — " + String(d).slice(0, 600) : ""}`);
};
const done = () => {
  console.log(`check-hedge: ${fail ? "FAIL" : "PASS"} (${fail} loi${warn ? `, ${warn} canh bao` : ""})`);
  process.exit(fail ? 1 : 0);
};
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
// "unit" = cả 4 nhóm con của hedge.mjs: num (normNum/numbersIn/hasHedge), fact (hedgedNumbers), units (textUnits), prob (hedgeProblems)
const UNIT_SUB = ["num", "fact", "units", "prob", "cls", "unsrc", "over", "scene"];
const want = (g) => !ONLY.length || ONLY.includes(g) || (UNIT_SUB.includes(g) && ONLY.includes("unit"));
const S = (v) => String(JSON.stringify(v)).slice(0, 300);
const safe = (fn) => {
  try {
    return { v: fn(), e: "" };
  } catch (e) {
    return { v: undefined, e: e.message };
  }
};

let h = null;
if (UNIT_SUB.some(want) || process.argv.includes("--live")) {
  try {
    h = await import(pathToFileURL(HEDGE).href);
  } catch (e) {
    rec("import sokinl-ai/app/tools/hedge.mjs", false, e.message);
    done();
  }
}

// ---------------------------------------------------------------- unit: hedge.mjs
if (want("num")) {
  for (const [raw, exp] of [["9,6", "9.6"], ["9.6", "9.6"], ["1.000", "1000"], ["180.000", "180000"], ["1.000,5", "1000.5"], ["46", "46"], ["802.11", "802.11"]]) {
    const r = safe(() => h.normNum(raw));
    rec(`normNum("${raw}") = "${exp}"`, r.v === exp, r.e || S(r.v));
  }
  const nums = (t) => {
    const r = safe(() => h.numbersIn(t));
    return r.e ? r.e : (r.v || []).map((x) => `${x.num}:${x.unit}`).join(" ");
  };
  for (const [t, exp] of [
    ["Wi-Fi 7 lên đến 46 Gbps, nhé", "46:gbps"],
    ["Bước 2 làm 3 lần", "2:làm 3:lần"],
    ["iOS 9 có 12 tính năng", "12:tính"],
    ["Sạc tới 4,2V mỗi cell", "4.2:v"],
    ["Điều chế 4096-QAM", "4096:qam"],
    ["khoảng 300–500 chu kỳ", "300: 500:chu"],
    ["giảm 35%.", "35:%"],
    ["Xuất MP4 rồi đăng", ""],
    ["Có lúc 180.000 bản một tập", "180000:bản"],
    // dựng thật 15/11 12:31 (pin lần 4): nguồn "300 - 500 chu kỳ", kịch bản "300 tới 500 chu kỳ" bị báo số tự thêm
    ["cho 300 - 500 chu kỳ", "300: 500:chu"],
    ["được 300 tới 500 chu kỳ", "300: 500:chu"],
    ["đạt 1.000 đến 2.000 lần", "1000: 2000:lần"],
  ]) {
    const got = nums(t);
    rec(`numbersIn("${t}") → ${exp || "(không số)"}`, got === exp, got);
  }
  for (const [t, exp] of [["Tối đa 46 Gbps", true], ["wi-fi 7 lên đến", true], ["~9,6", true], ["Wi-Fi 7 chạm 46 Gbps", false], ["khoảngg 46", false], ["Tốc độ lý thuyết 9,6", false], ["Sạc đến 4,2V", true]]) {
    const r = safe(() => h.hasHedge(t));
    rec(`hasHedge("${t}") = ${exp}`, r.v === exp, r.e || S(r.v));
  }
  {
    const r = safe(() => h.hasHedge("Sạc tới 4,20V", h.FACT_HEDGES));
    rec("hasHedge(\"Sạc tới 4,20V\", FACT_HEDGES) = false (\"tới\" một mình không tính ở nguồn)", r.v === false, r.e || S(r.v));
  }
}
if (want("fact")) {
  const hn = (t) => safe(() => h.hedgedNumbers(t));
  {
    const r = hn("Tốc độ lý thuyết tối đa của Wi-Fi 6 khoảng 9,6 Gbps, còn Wi-Fi 7 lên đến 46 Gbps.");
    const a = (r.v || []).find((x) => x.num === "9.6");
    const b = (r.v || []).find((x) => x.num === "46");
    rec("hedgedNumbers Wi-Fi: 9,6 Gbps có \"khoảng\"", !!a && a.unit === "gbps" && a.hedge === "khoảng", r.e || S(r.v));
    rec("hedgedNumbers Wi-Fi: 46 Gbps có \"lên đến\" (cụm gần số nhất)", !!b && b.unit === "gbps" && b.hedge === "lên đến", r.e || S(r.v));
  }
  for (const t of ["Wi-Fi 7 ra mắt năm 2024.", "Mất 1,5 ngày để phân cảnh kịch bản."]) {
    const r = hn(t);
    rec(`hedgedNumbers("${t}") = []`, Array.isArray(r.v) && r.v.length === 0, r.e || S(r.v));
  }
  {
    const r = hn("Có lúc lên đến 180.000 bản một tập.");
    const a = (r.v || []).find((x) => x.num === "180000");
    rec("hedgedNumbers: 180.000 bản có giới hạn (lên đến/có lúc)", !!a && ["lên đến", "có lúc"].includes(a.hedge), r.e || S(r.v));
  }
  {
    const r = hn("Sạc tới 4,20V thì pin chịu khoảng 300–500 chu kỳ. Pin mới chạy 4,2V.");
    const got = (r.v || []).map((x) => x.num);
    rec("hedgedNumbers: khoảng 300–500 → có 300 (hedge \"khoảng\")", got.includes("300") && (r.v || []).find((x) => x.num === "300")?.hedge === "khoảng", r.e || S(r.v));
    rec("hedgedNumbers: không lấy 4,20V (\"tới\" một mình) và 4,2V câu sau", Array.isArray(r.v) && !r.v.some((x) => x.raw === "4,2" || x.raw === "4,20"), r.e || S(r.v));
  }
  {
    const r = hn("Độ rộng kênh tối đa của Wi-Fi 6 là 160 MHz, của Wi-Fi 7 là 320 MHz.");
    const a = (r.v || []).find((x) => x.num === "160");
    rec("hedgedNumbers: \"tối đa\" trước \"Wi-Fi 6\" vẫn áp cho 160 (Wi-Fi 6 không phải số đo)", !!a && a.hedge === "tối đa" && a.unit === "mhz", r.e || S(r.v));
  }
  {
    const r = hn("Pin sạc đầy để ở 25°C một năm còn khoảng 80% dung lượng, để ở 40°C chỉ còn khoảng 65%.");
    const got = (r.v || []).map((x) => x.num);
    rec("hedgedNumbers: \"khoảng 80%, để ở 40°C\" → 80 và 65 có giới hạn, 25 và 40 KHÔNG", got.includes("80") && got.includes("65") && !got.includes("40") && !got.includes("25"), r.e || S(r.v));
  }
  {
    // dựng thật 15/11 12:31: "điện áp thấp hơn (4V)" — "hơn" là so sánh, số trong ngoặc là chú thích → không phải giới hạn của 4
    const r = hn("Sạc với điện áp thấp hơn (4V) giúp pin đạt khoảng 1.000 - 2.000 chu kỳ.");
    const got = (r.v || []).map((x) => x.num);
    rec("hedgedNumbers: số ngay sau \"(\" (chú thích) không nhận giới hạn của chữ trước; 1.000 vẫn có \"khoảng\"", Array.isArray(r.v) && !got.includes("4") && got.includes("1000"), r.e || S(r.v));
  }
  {
    const r = hn("Pin có thể đạt hơn 1.000 chu kỳ.");
    const a = (r.v || []).find((x) => x.num === "1000");
    rec("hedgedNumbers: hơn 1.000 chu kỳ → hedge \"hơn\"", !!a && a.hedge === "hơn", r.e || S(r.v));
  }

}
if (want("units")) {
  // textUnits
  {
    const script = {
      title: "Wi-Fi 7 khác gì",
      scenes: [
        { id: "s1", voiceover: "Wi-Fi 7 chạm 46 Gbps.", on_screen_text: "46 Gbps", lines: [{ text: "Câu một  có   khoảng trắng" }], board: { type: "stat", label: "Tối đa", num: 46, suffix: " Gbps", at: "chạm", tone: "red" } },
        { id: "s2", voiceover: "Wi-Fi 7 chạm 46 Gbps.", on_screen_text: "" },
      ],
    };
    const sb = { scenes: [{ id: "s3", type: "bars", header: "Tốc độ", items: [{ label: "Wi-Fi 6", num: 9.6, dec: 1, suffix: " Gbps", tone: "dim" }] }] };
    const r = safe(() => h.textUnits(script, sb));
    const u = r.v || [];
    rec("textUnits: có tiêu đề, lời đọc, chữ màn hình, lines[].text (gộp khoảng trắng)", u.includes("Wi-Fi 7 khác gì") && u.includes("Wi-Fi 7 chạm 46 Gbps.") && u.includes("46 Gbps") && u.includes("Câu một có khoảng trắng"), r.e || S(u));
    rec("textUnits: không trùng, không rỗng", u.length >= 4 && u.length === new Set(u).size && !u.some((x) => !String(x).trim()), S(u));
    const bd = u.find((x) => /Tối đa/.test(x) && /46/.test(x));
    rec("textUnits: bảng của script → \"<chữ màn hình> · Tối đa 46 Gbps\" (chữ màn hình làm tiêu đề bảng; không lấy at/tone/type)", bd === "46 Gbps · Tối đa 46 Gbps", S(u));
    const sbu = u.find((x) => /Wi-Fi 6/.test(x) && /9\.6/.test(x));
    rec("textUnits: bảng storyboard → đơn vị có \"Wi-Fi 6\" + 9.6 + Gbps, không có dim/1", !!sbu && /Gbps/.test(sbu) && !/dim/.test(sbu) && !/\b1\b/.test(sbu.replace("9.6", "")), S(u));
    rec("textUnits: mục bảng storyboard mang tiêu đề cảnh (header chuỗi) phía trước: \"Tốc độ · …\"", !!sbu && sbu.startsWith("Tốc độ · "), S(u));
  }
  {
    // dựng thật 15/11 10:22 (Wi-Fi 7 lần 3): thanh số 9,6 / 46 Gbps nằm dưới tiêu đề "Thông lượng tối đa" → không được báo thiếu "tối đa";
    // storyboard đã dựng có audioDuration/sceneDuration (3.54, 6.72…) → không phải chữ người xem thấy.
    const sb = { scenes: [{ id: "s06", type: "bars", header: { text: "Thông lượng tối đa" }, items: [{ label: "Wi-Fi 6", num: 9.6, dec: 1, suffix: " Gbps" }, { label: "Wi-Fi 7", num: 46, suffix: " Gbps" }], audioDuration: 3.54, sceneDuration: 4.04, voiceStart: 21.5 }] };
    const r = safe(() => h.textUnits({ scenes: [] }, sb));
    const u = r.v || [];
    rec("textUnits: header {text} làm tiền tố cho mục bảng (\"Thông lượng tối đa · Wi-Fi 6 9.6 Gbps\")", u.includes("Thông lượng tối đa · Wi-Fi 6 9.6 Gbps") && u.includes("Thông lượng tối đa · Wi-Fi 7 46 Gbps"), r.e || S(u));
    rec("textUnits: không lấy audioDuration/sceneDuration/voiceStart", !u.some((x) => /3\.54|4\.04|21\.5/.test(x)), S(u));
    rec("textUnits: header vẫn là 1 đơn vị riêng, không lặp \"X · X\"", u.includes("Thông lượng tối đa") && !u.some((x) => /Thông lượng tối đa · Thông lượng tối đa/.test(x)), S(u));
    const p = safe(() => h.hedgeProblems([{ text: "Wi-Fi 6 có thông lượng dữ liệu tối đa 9,6 Gbps; Wi-Fi 7 có thông lượng tối đa 46 Gbps." }], u));
    rec("hedgeProblems trên đơn vị có tiêu đề \"… tối đa\" → không báo oan 9,6/46", Array.isArray(p.v) && p.v.length === 0, p.e || S(p.v));
  }

}
if (want("prob")) {
  // hedgeProblems
  const F = [
    { text: "Tốc độ lý thuyết tối đa của Wi-Fi 6 khoảng 9,6 Gbps, còn Wi-Fi 7 lên đến 46 Gbps." },
    { text: "Độ rộng kênh tối đa của Wi-Fi 6 là 160 MHz, của Wi-Fi 7 là 320 MHz." },
    { text: "Pin thường chai sau khoảng 2 năm." },
    { source: { title: "không có text" } },
  ];
  const hp = (units, facts = F) => safe(() => h.hedgeProblems(facts, units));
  {
    const r = hp(["Wi-Fi 7 chạm 46 Gbps, Wi-Fi 6 dừng ở 9,6 Gbps"]);
    const v = r.v || [];
    rec("hedgeProblems: ca thật Wi-Fi 7 → báo cả 46 (\"lên đến\") và 9,6 (\"khoảng\")", v.length === 2 && v.some((x) => /46/.test(x) && /"lên đến"/.test(x)) && v.some((x) => /9,6/.test(x) && /"khoảng"/.test(x)), r.e || S(v));
    rec("hedgeProblems: chữ lỗi có trích nguồn (nguồn: \"…\")", v.length > 0 && v.every((x) => /\(nguồn: ".+"\)/.test(x)), S(v));
  }
  {
    const r = hp(["Kênh Wi-Fi 6 rộng 160 MHz, Wi-Fi 7 lên 320 MHz"]);
    const v = r.v || [];
    rec("hedgeProblems: ca thật kênh 160/320 MHz bỏ \"tối đa\" → báo", v.length >= 1 && v.some((x) => /"tối đa"/.test(x)), r.e || S(v));
  }
  {
    const r = hp(["Tốc độ lý thuyết 9,6 Gbps so với 46 Gbps"]);
    rec("hedgeProblems: ca thật \"Tốc độ lý thuyết 9,6 Gbps so với 46 Gbps\" → báo 2", (r.v || []).length === 2, r.e || S(r.v));
  }
  for (const units of [
    ["Wi-Fi 7 lên đến 46 Gbps, Wi-Fi 6 khoảng 9,6 Gbps."],
    ["Tối đa 46 Gbps"],
    ["46 Gbps tối đa"],
    ["~9,6 Gbps", "≤ 46 Gbps"],
    ["Wi-Fi 6 khoảng 9,6 Gbps", "Wi-Fi 7 tối đa 46 Gbps"],
    ["Băng thông tối đa: Wi-Fi 6 là 160 MHz, Wi-Fi 7 là 320 MHz"],
    ["Wi-Fi 7 có 46 người dùng thử"],
    ["Bước 2: mở cài đặt", "Wi-Fi 2 đời"],
    ["Không có số nào"],
  ]) {
    const r = hp(units);
    rec(`hedgeProblems không báo oan: ${S(units).slice(0, 70)}`, Array.isArray(r.v) && r.v.length === 0, r.e || S(r.v));
  }
  {
    // dựng thật 15/11: bộ duyệt chặn "Wi-Fi 6 tối đa 9,6 Gbps" (nguồn "khoảng 9,6") → phải giữ từ CÙNG NHÓM
    const r = hp(["Wi-Fi 6 tối đa 9,6 Gbps, Wi-Fi 7 lên đến 46 Gbps."]);
    rec("hedgeProblems: đổi \"khoảng\" thành \"tối đa\" (khác nhóm) → báo 9,6 cần \"khoảng\"", (r.v || []).length === 1 && /9,6/.test(r.v[0]) && /"khoảng"/.test(r.v[0]), r.e || S(r.v));
    const r2 = hp(["≤ 9,6 Gbps"]);
    rec("hedgeProblems: ký hiệu khác nhóm (\"≤\" cho số \"khoảng\") → báo", (r2.v || []).length === 1, r2.e || S(r2.v));
  }
  {
    const r = hp(["Wi-Fi 7: 46"]);
    rec("hedgeProblems: số trơn trên bảng \"Wi-Fi 7: 46\" (không đơn vị, số lớn) → báo", (r.v || []).length === 1, r.e || S(r.v));
  }
  {
    const r = hp(["Sau 2 năm pin chai"]);
    rec("hedgeProblems: số nhỏ cùng đơn vị (\"khoảng 2 năm\" → \"2 năm\") → báo", (r.v || []).length === 1 && /"khoảng"/.test(r.v[0]), r.e || S(r.v));
  }
  {
    const r = hp(["46 Gbps", "Wi-Fi 7 chạm 46 Gbps", "46 Gbps nhé"]);
    rec("hedgeProblems: cùng một số lặp 3 đơn vị → 1 lỗi", (r.v || []).length === 1, r.e || S(r.v));
  }
  {
    const r = hp(["46 Gbps"], []);
    const r2 = hp(["46 Gbps"], [{ text: "Wi-Fi 7 đạt 46 Gbps." }]);
    rec("hedgeProblems: không fact / fact không có giới hạn → []", Array.isArray(r.v) && !r.v.length && Array.isArray(r2.v) && !r2.v.length, r.e || r2.e || S([r.v, r2.v]));
  }
  {
    const many = Array.from({ length: 10 }, (_, i) => ({ text: `Mức ${i + 11} có khoảng ${100 + i * 7} lần.` }));
    const units = many.map((_, i) => `${100 + i * 7} lần`);
    const r = hp(units, many);
    rec("hedgeProblems: tối đa 6 lỗi", (r.v || []).length === 6, r.e || S(r.v));
  }
}

if (want("cls")) {
  for (const [w, exp] of [["khoảng", "approx"], ["lên đến", "upper"], ["đến", "upper"], ["tối đa", "upper"], ["≥", "lower"], ["hơn", "lower"], ["có lúc", "some"], ["xyz", ""]]) {
    const r = safe(() => h.hedgeClass(w));
    rec(`hedgeClass("${w}") = "${exp}"`, r.v === exp, r.e || S(r.v));
  }
  const C = h.HEDGE_CLASS || {};
  for (const [args, exp, name] of [
    [["~9,6", ["khoảng"], ["~"]], true, "ký hiệu trong symbols truyền vào"],
    [["tối đa 9,6 Gbps", C.approx?.words, C.approx?.symbols], false, "\"tối đa\" không thuộc nhóm approx"],
    [["≤ 9,6", C.approx?.words, C.approx?.symbols], false, "\"≤\" không thuộc nhóm approx"],
    [["~9,6"], true, "mặc định vẫn nhận mọi ký hiệu"],
    [["khoảng 9,6", C.approx?.words, C.approx?.symbols], true, "\"khoảng\" thuộc nhóm approx"],
  ]) {
    const r = safe(() => h.hasHedge(...args));
    rec(`hasHedge 3 tham số: ${name}`, r.v === exp, r.e || S(r.v));
  }
}
if (want("unsrc")) {
  const PIN = JSON.parse(readFileSync(path.join(FIX, "research-pin.json"), "utf8")).facts;
  const SRC = "Vì sao pin điện thoại bị chai sau vài năm";
  const us = (units, facts = PIN, src = SRC) => safe(() => h.unsourcedNumbers(facts, src, units));
  {
    const r = us(["Vì sao pin chai sau 2 năm", "Pin tụt nửa chừng sau hai năm"]);
    rec("unsourcedNumbers: ca thật \"sau 2 năm\" (đề nói \"vài năm\") → báo", (r.v || []).length === 1 && /"2 năm"/.test(r.v[0]) && /không có trong sự thật nguồn/.test(r.v[0]), r.e || S(r.v));
  }
  for (const [units, name] of [
    [["Pin còn khoảng 80% dung lượng sau một năm", "Hạ xuống 4,10V, pin đạt khoảng 600–1.000 chu kỳ", "Mức 4,20V chỉ cho khoảng 300 chu kỳ"], "số có trong nguồn (80%, 4,10V, 600, 1.000 chu kỳ, 4,20V, 300)"],
    [["3 cách sạc", "Bước 2: mở cài đặt", "Gen 2"], "số đếm nhỏ (3 cách, Bước 2, Gen 2)"],
    [["Zalo 0933.522.175"], "số điện thoại ≥ 8 chữ số"],
    [["Không có số"], "không có số"],
  ]) {
    const r = us(units);
    rec(`unsourcedNumbers không báo oan: ${name}`, Array.isArray(r.v) && r.v.length === 0, r.e || S(r.v));
  }
  {
    const r = us(["Sạc nhanh 65W"]);
    rec("unsourcedNumbers: 65W khác đơn vị với nguồn 65% → báo", (r.v || []).length === 1, r.e || S(r.v));
    const r2 = us(["Pin 5000mAh dùng được bao lâu"], PIN, "Pin 5000mAh dùng được bao lâu?");
    rec("unsourcedNumbers: số có trong câu người dùng (5000mAh) → không báo", Array.isArray(r2.v) && r2.v.length === 0, r2.e || S(r2.v));
    const r3 = us(["Ra mắt năm 2024", "Ra mắt năm 2024 nhé"]);
    rec("unsourcedNumbers: cùng số lặp → 1 lỗi", (r3.v || []).length === 1, r3.e || S(r3.v));
    const r4 = us(["sau 2 năm"], []);
    rec("unsourcedNumbers: không có fact → []", Array.isArray(r4.v) && r4.v.length === 0, r4.e || S(r4.v));
    const r6 = us(["Sạc đầy chỉ được 300 tới 500 chu kỳ.", "Sạc tới 4V thôi, pin chịu được 1.000 tới 2.000 chu kỳ."], [{ text: "Sạc đúng 4,2V cho 300 - 500 chu kỳ; sạc 4V giúp pin đạt 1.000 - 2.000 chu kỳ." }], "");
    rec("unsourcedNumbers: \"300 tới 500\" khớp nguồn \"300 - 500\" (ca thật 15/11 12:31) → không báo", Array.isArray(r6.v) && r6.v.length === 0, r6.e || S(r6.v));
    const r5 = us(Array.from({ length: 8 }, (_, i) => `${i + 11} km`));
    rec("unsourcedNumbers: tối đa 6 lỗi", (r5.v || []).length === 6, r5.e || S(r5.v));
  }
}

if (want("over")) {
  // dựng thật 15/11 11:30 "pin chai": nguồn "các thiết bị như smartphone, máy tính bảng hay laptop" → "mọi máy", "khắp nơi"
  const PF = [{ text: "Chai pin là nỗi ám ảnh với người dùng các thiết bị điện tử như smartphone, máy tính bảng hay laptop." }, { text: "Pin Li-ion sạc tới 4,20V chịu khoảng 300–500 chu kỳ." }];
  const oc = (units, facts = PF, src = "Vì sao pin điện thoại bị chai sau vài năm") => safe(() => h.overclaimProblems(facts, src, units));
  {
    const r = oc(["Pin chai là chuyện của mọi máy: điện thoại, máy tính bảng, laptop.", "Pin chai có mặt khắp nơi"]);
    const v = r.v || [];
    rec("overclaimProblems: ca thật \"mọi máy\" + \"khắp nơi\" → 2 lỗi", v.length === 2 && v.some((x) => /từ phóng rộng "mọi"/.test(x)) && v.some((x) => /từ phóng rộng "khắp nơi"/.test(x)), r.e || S(v));
  }
  for (const [units, name, facts, src] of [
    [["Mọi pin Li-ion đều chai dần"], "từ có trong nguồn", [{ text: "Mọi pin Li-ion đều chai theo thời gian." }]],
    [["Mọi pin đều chai dần"], "từ có trong câu người dùng", PF, "Có phải mọi pin đều chai?"],
    [["Chào mọi người, lưu video nhé"], "\"mọi người\" (lời gọi khán giả)"],
    [["Không hoàn toàn đúng đâu", "Chưa chắc chắn là pin hỏng"], "có phủ định ngay trước"],
    [["Sạc luôn cho nhanh", "Đầu tiên, mở cài đặt pin"], "\"luôn\" một mình, \"Đầu tiên,\" (bước 1)"],
    [["Pin chai sau khoảng 300 chu kỳ"], "không có từ phóng rộng"],
  ]) {
    const r = oc(units, facts || PF, src);
    rec(`overclaimProblems không báo oan: ${name}`, Array.isArray(r.v) && r.v.length === 0, r.e || S(r.v));
  }
  {
    const r = oc(["Máy nào cũng chai"]);
    rec("overclaimProblems: \"máy nào cũng\" → báo \"nào cũng\"", (r.v || []).length === 1 && /"nào cũng"/.test(r.v[0]), r.e || S(r.v));
    const r2 = oc(["Luôn luôn sạc đầy là hại", "Đây là cách tốt nhất"]);
    rec("overclaimProblems: \"luôn luôn\", \"tốt nhất\" → 2 lỗi", (r2.v || []).length === 2, r2.e || S(r2.v));
    const r3 = oc(["Mọi máy đều vậy", "mọi máy", "Pin của mọi hãng"]);
    rec("overclaimProblems: cùng từ lặp nhiều đơn vị → 1 lỗi", (r3.v || []).length === 1, r3.e || S(r3.v));
    const r4 = oc(["Mọi máy đều vậy"], []);
    rec("overclaimProblems: không có fact → []", Array.isArray(r4.v) && r4.v.length === 0, r4.e || S(r4.v));
    const r5 = oc(["mọi", "tất cả", "khắp nơi", "ai cũng", "duy nhất", "kỷ lục", "vô địch", "suốt đời"].map((w) => `Pin ${w} như vậy`));
    rec("overclaimProblems: tối đa 6 lỗi", (r5.v || []).length === 6, r5.e || S(r5.v));
  }
}

if (want("scene")) {
  // bản pin cuối 15/11 12:31: "Xuống 2,7V…" không có trong nguồn, bộ duyệt bỏ sót → lượt sửa khoanh vùng phải biết cảnh nào máy bắt
  const F2 = [{ text: "Pin lithium có thể già đi dù ít dùng." }, { text: "Sạc đúng 4,2V cho khoảng 300 - 500 chu kỳ." }];
  const SC = [
    { id: "s1", voiceover: "Sạc 4,2V được khoảng 300 tới 500 chu kỳ.", on_screen_text: "Khoảng 300–500 chu kỳ" },
    { id: "s2", voiceover: "Xuống 2,7V, mạch bảo vệ cho pin ngủ.", on_screen_text: "Ngủ đông" },
    { id: "s3", voiceover: "Mọi máy đều vậy.", on_screen_text: "" },
    { id: 4, voiceover: "Sạc 4,2V chịu 300 chu kỳ.", on_screen_text: "" },
  ];
  const r = safe(() => h.sceneProblems(F2, "Vì sao pin chai", SC));
  const v = r.v || [];
  const by = (id) => v.find((x) => x.id === id);
  rec("sceneProblems: đúng các cảnh có lỗi máy soát, theo thứ tự, id là chuỗi → s2, s3, 4", Array.isArray(r.v) && v.map((x) => x.id).join(",") === "s2,s3,4", r.e || S(v));
  rec("sceneProblems: s2 báo số không nguồn \"2,7 v\"", (by("s2")?.problems || []).some((x) => /"2,7 v"/.test(x)), S(by("s2")));
  rec("sceneProblems: s3 báo từ phóng rộng \"mọi\"", (by("s3")?.problems || []).some((x) => /từ phóng rộng "mọi"/.test(x)), S(by("s3")));
  rec("sceneProblems: cảnh 4 báo thiếu \"khoảng\" khi nói 300", (by("4")?.problems || []).some((x) => /"khoảng"/.test(x) && /300/.test(x)), S(by("4")));
  const r0 = safe(() => h.sceneProblems([], "x", SC));
  rec("sceneProblems: không có fact → []", Array.isArray(r0.v) && r0.v.length === 0, r0.e || S(r0.v));
}

// ---------------------------------------------------------------- prompt / draft / cli: simple-draft.mjs
let sd = null;
if (want("prompt") || want("draft") || want("cap")) {
  try {
    sd = await import(pathToFileURL(SD).href);
  } catch (e) {
    rec("import simple-draft.mjs", false, e.message);
    done();
  }
}
const FACTS = JSON.parse(readFileSync(path.join(FIX, "research-wifi7.json"), "utf8")).facts;
if (want("prompt")) {
  const p = String(sd.buildResearchPromptBlock({ facts: FACTS }) || "");
  // chỉ chấm phần LUẬT: bỏ các dòng chép sự thật (fixture có sẵn chữ "lên đến", "tối đa")
  const rules = p.split("\n").filter((l) => !FACTS.some((f) => l.includes(f.text.slice(0, 30)))).join("\n");
  rec("prompt sự thật có luật GIỮ TỪ GIỚI HẠN (nhắc lời đọc + chữ màn hình + bảng)", /GIỮ TỪ GIỚI HẠN/.test(rules) && /lời đọc/i.test(rules) && /chữ (trên )?màn hình/i.test(rules) && /bảng/i.test(rules), rules.slice(-900));
  rec("prompt (phần luật) có ví dụ giữ \"lên đến\" và \"tối đa\"", /lên đến/.test(rules) && /tối đa/i.test(rules), rules.slice(-900));
  rec("prompt có luật KHÔNG ĐỔI VIỆC (tính năng của tên nào gán đúng tên đó)", /KHÔNG ĐỔI VIỆC/.test(rules), rules.slice(-900));
  rec("prompt có luật KHÔNG THÊM KHẲNG ĐỊNH (vd \"không cần\")", /KHÔNG THÊM KHẲNG ĐỊNH/.test(rules) && /không cần/i.test(rules), rules.slice(-900));
  const p0 = String(sd.buildResearchPromptBlock({ facts: [] }) || "");
  rec("prompt khi không có fact giữ nguyên (không chèn luật giới hạn)", /không có/.test(p0) && !/GIỮ TỪ GIỚI HẠN/.test(p0), p0);
  rec("prompt vẫn liệt kê đủ sự thật", FACTS.every((f) => p.includes(f.text.slice(0, 30))), p.slice(0, 300));
}
if (want("draft")) {
  const mk = (v46, v96) => ({
    scenes: [
      { id: "s1", voiceover: "Wi-Fi 7 khác Wi-Fi 6 ở đâu, xem nhanh nhé.", on_screen_text: "Wi-Fi 7 vs Wi-Fi 6" },
      { id: "s2", voiceover: `Wi-Fi 7 ${v46} 46 Gbps.`, on_screen_text: `${v46 === "lên đến" ? "Tối đa " : ""}46 Gbps` },
      { id: "s3", voiceover: `Wi-Fi 6 ${v96} 9,6 Gbps.`, on_screen_text: "Wi-Fi 6" },
      { id: "s4", voiceover: "Lưu video để xem lại nhé.", on_screen_text: "Lưu lại" },
    ],
  });
  const ev = (parsed, opts) => safe(() => sd.evaluateDraftAttempt(parsed, opts));
  const hedgeErr = (r) => (r.v?.hard || []).filter((x) => /giữ từ giới hạn/.test(x));
  const bad = ev(mk("chạm", "dừng ở"), { facts: FACTS });
  const good = ev(mk("lên đến", "khoảng"), { facts: FACTS });
  const none = ev(mk("chạm", "dừng ở"), {});
  rec("evaluateDraftAttempt: bỏ \"lên đến\"/\"khoảng\" → lỗi cứng \"giữ từ giới hạn\" (46 và 9,6)", hedgeErr(bad).length === 2, bad.e || S(bad.v?.hard));
  rec("evaluateDraftAttempt: giữ từ giới hạn → không có lỗi giới hạn", !good.e && hedgeErr(good).length === 0, good.e || S(good.v?.hard));
  rec("evaluateDraftAttempt: không truyền facts → không có lỗi giới hạn (tương thích cũ)", !none.e && hedgeErr(none).length === 0, none.e || S(none.v?.hard));
  const src = readFileSync(SD, "utf8");
  rec("draftProject truyền research facts vào evaluateDraftAttempt", /evaluateDraftAttempt\(parsed,\s*\{[^}]*\bfacts\b/.test(src), "không thấy facts trong lời gọi evaluateDraftAttempt(parsed, {...})");
  // con số tự thêm (dựng thật 15/11 "pin chai sau 2 năm")
  const inv = mk("lên đến", "khoảng");
  inv.scenes[3].voiceover = "Wi-Fi 7 ra mắt năm 2031, lưu video nhé.";
  const unErr = (r) => (r.v?.hard || []).filter((x) => /không có trong sự thật nguồn/.test(x));
  const a1 = ev(inv, { facts: FACTS, prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" });
  const a2 = ev(inv, { facts: FACTS, prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", sourceText: "ra mắt năm 2031" });
  rec("evaluateDraftAttempt: con số tự thêm (2031) → lỗi cứng \"không có trong sự thật nguồn\"", unErr(a1).length === 1 && /2031/.test(unErr(a1)[0]), a1.e || S(a1.v?.hard));
  rec("evaluateDraftAttempt: số có trong sourceText (thông tin sản phẩm) → không báo", !a2.e && unErr(a2).length === 0, a2.e || S(a2.v?.hard));
  rec("evaluateDraftAttempt: kịch bản đúng nguồn → không có lỗi số tự thêm", unErr(good).length === 0, S(good.v?.hard));
  rec("draftProject truyền sourceText (thông tin sản phẩm) vào evaluateDraftAttempt", /evaluateDraftAttempt\(parsed,\s*\{[^}]*\bsourceText\b/.test(src), "");
  // từ phóng rộng (dựng thật 15/11 11:30 "mọi máy", "khắp nơi")
  const wide = mk("lên đến", "khoảng");
  wide.scenes[0].voiceover = "Wi-Fi 7 có mặt khắp nơi, mọi router đều nên đổi.";
  const ovErr = (r) => (r.v?.hard || []).filter((x) => /từ phóng rộng/.test(x));
  const w1 = ev(wide, { facts: FACTS, prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" });
  rec("evaluateDraftAttempt: từ phóng rộng tự thêm (\"khắp nơi\", \"mọi\") → lỗi cứng", ovErr(w1).length === 2, w1.e || S(w1.v?.hard));
  rec("evaluateDraftAttempt: kịch bản đúng nguồn → không có lỗi phóng rộng", ovErr(good).length === 0, S(good.v?.hard));
  const p2 = String(sd.buildResearchPromptBlock({ facts: FACTS }) || "");
  rec("prompt dặn giữ \"như\" khi nguồn nêu ví dụ (không đổi thành \"mọi\"/\"khắp nơi\")", /"như"/.test(p2) && /khắp nơi/.test(p2), p2.slice(-600));
}
if (want("cap")) {
  rec("DRAFT_MAX_TOKENS ≥ 20000 (dựng thật 15/11: tech 80 s, suy luận ăn hết 12000 → rỗng/cụt JSON)", Number(sd.DRAFT_MAX_TOKENS) >= 20000, `DRAFT_MAX_TOKENS=${sd.DRAFT_MAX_TOKENS}`);
  const dir = tmpDir("hedge-cap-");
  mkdirSync(path.join(dir, "data"), { recursive: true });
  const code = `
    import { draftProject } from ${JSON.stringify(pathToFileURL(SD).href)};
    let n = 0;
    const llm = async () => { n++; return "xin lỗi, không phải JSON"; };
    try { await draftProject({ dir: ${JSON.stringify(dir)}, kit: "tech", prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", runtime: 80, llm }); console.log("OK calls=" + n); } catch (e) { console.log("ERR " + e.message); }
  `;
  const p = spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", timeout: 240000, cwd: dir });
  rec("draftProject: cả 2 lượt LLM hỏng JSON → không sập (rơi về bản dự phòng), vẫn ghi data/script.json", /^OK/m.test(p.stdout) && existsSync(path.join(dir, "data/script.json")), `${String(p.stdout).slice(-200)} ${String(p.stderr).slice(-200)}`);
}
if (want("cli")) {
  // draftProject({ reviewFeedback }) → lượt 1 đã có "LƯU Ý SỬA LỖI LẦN TRƯỚC: <phản hồi>", lượt 2 vẫn giữ phản hồi đó.
  const dir = tmpDir("hedge-cli-");
  mkdirSync(path.join(dir, "data"), { recursive: true });
  const rec2 = path.join(dir, "msgs.json");
  const code = `
    import { draftProject } from ${JSON.stringify(pathToFileURL(SD).href)};
    import { writeFileSync } from "node:fs";
    const seen = [];
    const llm = async (messages) => { seen.push(messages.map((m) => m.content).join("\\n")); writeFileSync(${JSON.stringify(rec2)}, JSON.stringify(seen)); return "{}"; };
    try { await draftProject({ dir: ${JSON.stringify(dir)}, kit: "tech", prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", runtime: 45, llm, reviewFeedback: "PHAN-HOI-DUYET: giữ từ lên đến khi nói 46 Gbps" }); } catch (e) { console.error("ERR " + e.message); }
  `;
  const p = spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", timeout: 240000, cwd: dir });
  let seen = [];
  try {
    seen = JSON.parse(readFileSync(rec2, "utf8"));
  } catch {}
  rec("draftProject nhận reviewFeedback: lượt 1 có \"LƯU Ý SỬA LỖI LẦN TRƯỚC\" + phản hồi", seen.length >= 1 && /LƯU Ý SỬA LỖI LẦN TRƯỚC/.test(seen[0]) && /PHAN-HOI-DUYET/.test(seen[0]), `calls=${seen.length} exit=${p.status} ${String(p.stderr).slice(-300)}`);
  rec("draftProject: lượt viết lại thứ 2 vẫn giữ phản hồi duyệt (không bị lỗi cứng ghi đè)", seen.length >= 2 && /PHAN-HOI-DUYET/.test(seen[1]), `calls=${seen.length}`);
  rec("đề bài trong prompt không bị nhét phản hồi (đề vẫn nguyên câu người dùng)", seen.length >= 1 && /Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu/.test(seen[0]), "");
  const src = readFileSync(SD, "utf8");
  rec("CLI simple-draft đọc --feedback và truyền reviewFeedback", /val\("--feedback"/.test(src) && /reviewFeedback/.test(src.slice(src.indexOf("async function runCli"))), "");
}

// ---------------------------------------------------------------- server: đường viết lại
if (want("server")) {
  const src = readFileSync(SERVER, "utf8");
  const a = src.indexOf('registerCustom("content-review"');
  const b = src.indexOf('registerCustom("quickstart-draft"');
  const sec = a >= 0 && b > a ? src.slice(a, b) : "";
  rec("server: tìm thấy bước content-review", !!sec);
  rec("server content-review: viết lại truyền lỗi qua --feedback, --prompt giữ đề gốc", /"--feedback"/.test(sec) && !/Viết lại, sửa các lỗi/.test(sec), sec.slice(sec.indexOf("execFileAsync"), sec.indexOf("execFileAsync") + 400));
  rec("server content-review: viết lại truyền --runtime (không rơi về mặc định 30 s)", /"--runtime"/.test(sec), "");
  rec("server: không còn --runtime \"30\" cứng ở đường viết lại", !/"--runtime",\s*"30"/.test(src), "");
  rec("server: thời lượng viết lại lấy từ data/quality.json của project", /quality\.json/.test(src) && (src.match(/"--feedback"/g) || []).length >= 2, `số chỗ --feedback: ${(src.match(/"--feedback"/g) || []).length}`);
  rec("server: không còn biến rewritePrompt (đề bị nhét lỗi)", !/rewritePrompt/.test(src), "");
  const chk = spawnSync(process.execPath, ["--check", SERVER], { encoding: "utf8" });
  rec("server.mjs cú pháp hợp lệ (node --check)", chk.status === 0, chk.stderr);
}

// ---------------------------------------------------------------- --live: viết thật từ research mẫu + duyệt thật
if (process.argv.includes("--live") && !ONLY.length) {
  const { reviewDraft } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/content-review.mjs")).href);
  const runs = [
    { kit: "tech", prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", fx: "research-wifi7.json" },
    { kit: "tech", prompt: "Vì sao pin điện thoại bị chai sau vài năm", fx: "research-pin.json" },
  ];
  let passReview = 0;
  for (const r of runs) {
    const dir = tmpDir("hedge-live-");
    mkdirSync(path.join(dir, "data"), { recursive: true });
    copyFileSync(path.join(FIX, r.fx), path.join(dir, "data/research.json"));
    writeFileSync(path.join(dir, "data/intake.json"), JSON.stringify({ prompt: r.prompt }));
    const t0 = Date.now();
    const p = spawnSync(process.execPath, [SD, "--project", dir, "--kit", r.kit, "--prompt", r.prompt, "--runtime", "45"], { encoding: "utf8", timeout: 420000 });
    let script = {};
    let sb = {};
    try {
      script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
      sb = existsSync(path.join(dir, "data/storyboard.json")) ? JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8")) : {};
    } catch {}
    const label = `THẬT "${r.prompt.slice(0, 30)}"`;
    const facts = JSON.parse(readFileSync(path.join(FIX, r.fx), "utf8")).facts;
    const units = h.textUnits(script, sb);
    const probs = h.hedgeProblems(facts, units);
    rec(`${label}: viết xong (${Math.round((Date.now() - t0) / 1000)} s)`, p.status === 0 && units.length > 3, `exit ${p.status} ${String(p.stderr).slice(-300)}`);
    rec(`${label}: kịch bản cuối giữ đủ từ giới hạn của nguồn`, probs.length === 0, probs.join(" | "));
    const shown = units.filter((u) => /\d/.test(u)).slice(0, 12);
    console.log(`      câu có số: ${shown.join(" ‖ ")}`);
    const t1 = Date.now();
    const rv = await reviewDraft({ dir, prompt: r.prompt, kitId: r.kit });
    if (rv.verdict === "pass") passReview++;
    else note(`${label}: duyệt nội dung thật = ${rv.verdict} (${Math.round((Date.now() - t1) / 1000)} s)`, (rv.blocking || []).slice(0, 4).join(" | ") || rv.reason);
    console.log(`      duyệt nội dung: ${rv.verdict} (${Math.round((Date.now() - t1) / 1000)} s)`);
  }
  console.log(`      duyệt nội dung đạt ${passReview}/${runs.length}`);
}
done();

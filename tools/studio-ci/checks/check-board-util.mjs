#!/usr/bin/env node
// check-board-util.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa, KHÔNG cần đọc): tiện ích chung của hợp đồng bảng hình.
//   node tools/studio-ci/checks/check-board-util.mjs
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d && !ok ? " — " + String(d).slice(0, 300) : ""}`);
};
let u;
try {
  u = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/board-util.mjs")).href);
} catch (e) {
  rec("import board-util.mjs", false, e.message);
  console.log("check-board-util: FAIL");
  process.exit(1);
}
const WJ = "⁠";
const show = (s) => String(JSON.stringify(s)).replace(/\\u2060/g, "⁠<WJ>");

// spokenTokens
{
  const t = u.spokenTokens("Wi-Fi 7 dùng kênh 320 MHz, nhanh hơn.");
  const want = ["wi-fi", "wi", "fi", "7", "dùng", "kênh", "320", "mhz", "nhanh", "hơn"];
  const miss = want.filter((w) => !t.has(w));
  rec("spokenTokens: chữ thường, bỏ dấu câu, tách quanh '-'", t instanceof Set && miss.length === 0 && !t.has("hơn.") && !t.has("mhz,"), `thiếu ${miss.join(",")} · có ${[...(t || [])].join(",")}`);
  const t2 = u.spokenTokens("Tốc độ 9,6 Gbps, gấp 90% so với trước");
  rec("spokenTokens: giữ số thập phân '9,6' và số trong '90%'", t2.has("9,6") && t2.has("90") && t2.has("gbps"), [...t2].join(","));
  const t3 = u.spokenTokens("Ổ CỨNG Đầy");
  rec("spokenTokens: NFC + chữ thường tiếng Việt", t3.has("ổ") && t3.has("cứng") && t3.has("đầy"), [...t3].join(","));
}

// isGenericText
{
  const yes = ["Chi tiết", "chi tiết:", "Phần 2", "Cách 3", "Lựa chọn 2", "ĐÁNG THỬ", "Tóm tắt nhanh", "  Tổng quan  ", "Bước 1"];
  const no = ["Kênh 320 MHz", "LỰA CHỌN", "Chọn nhanh", "Cách chia sóng mới", "Lựa chọn của dân dựng phim"];
  rec("isGenericText: bắt chữ chung chung", yes.every((s) => u.isGenericText(s) === true), yes.filter((s) => !u.isGenericText(s)).join(" | "));
  rec("isGenericText: không bắt nhầm chữ cụ thể", no.every((s) => u.isGenericText(s) === false), no.filter((s) => u.isGenericText(s)).join(" | "));
}

// polishText
{
  const cases = [
    ["Tự cắt ghép theo lời nói của bạn", 19, "Tự cắt ghép"],
    ["Điều chế 1024-QAM", 40, `Điều chế 1024-${WJ}QAM`],
    ["  Kênh   320 MHz  ", 40, "Kênh 320 MHz"],
    ["Wi-Fi 7 và", 40, `Wi-${WJ}Fi 7`],
    ["Có sẵn mẫu chữ và nhạc", 19, "Có sẵn mẫu chữ"],
    ["Ngắn", 40, "Ngắn"],
    ["2 - 3 lần", 40, "2 - 3 lần"],
  ];
  for (const [s, n, want] of cases) {
    const got = u.polishText(s, n);
    rec(`polishText(${show(s)}, ${n})`, got === want, `được ${show(got)}, cần ${show(want)}`);
  }
  rec("polishText bỏ dấu chấm cuối nhãn", u.polishText("Mỗi tín hiệu.", 40) === "Mỗi tín hiệu", show(u.polishText("Mỗi tín hiệu.", 40)));
  rec("polishText giữ dấu hỏi / chấm than", u.polishText("Router nhà bạn đời nào?", 40) === "Router nhà bạn đời nào?" && u.polishText("Chọn ngay!", 40) === "Chọn ngay!");
  const sfx = u.polishDisplay({ type: "stat", label: "Tốc độ", value: 46, suffix: " Gbps", prefix: "$ " }, 40);
  rec("polishDisplay giữ nguyên suffix/prefix (dấu cách trước đơn vị)", sfx?.suffix === " Gbps" && sfx?.prefix === "$ ", show(sfx));
  const once = u.polishText("1024-QAM", 40);
  rec("polishText chạy 2 lần không chèn WJ kép", u.polishText(once, 40) === once, show(u.polishText(once, 40)));
  const nfc = u.polishText("Tiếng Việt", 40);
  rec("polishText chuẩn NFC", nfc === "Tiếng Việt".normalize("NFC"), show(nfc));
}

// polishDisplay
{
  const input = { id: "s02", type: "flow", steps: [{ label: "Băng 2-4 GHz", at: "x-y", tone: "mint" }, { label: "Theo lời nói của bạn và", at: 1.2 }], at: { title: "a-b" }, note: "Mã 1024-QAM" };
  const before = JSON.stringify(input);
  const out = u.polishDisplay(input, 12);
  rec("polishDisplay: đánh bóng chữ hiển thị", out?.steps?.[0]?.label === `Băng 2-${WJ}4 GHz` && out?.note === `Mã 1024-${WJ}QAM`, show(out));
  rec("polishDisplay: cắt theo maxLen + bỏ hư từ treo", out?.steps?.[1]?.label === "Theo lời nói", show(out?.steps?.[1]?.label));
  rec("polishDisplay: không đụng at / tone / id / type / at-map", out?.steps?.[0]?.at === "x-y" && out?.steps?.[0]?.tone === "mint" && out?.at?.title === "a-b" && out?.id === "s02" && out?.type === "flow" && out?.steps?.[1]?.at === 1.2);
  rec("polishDisplay: không sửa object đầu vào", JSON.stringify(input) === before);
}

// cleanAnchors + anchorFor
{
  const tokens = u.spokenTokens("Wi-Fi 6 dùng 160 MHz, còn bản mới mở rộng lên 320.");
  const input = {
    id: "s02", type: "compare",
    a: { name: "Wi-Fi 6", at: "160" }, b: { name: "Wi-Fi 7", at: "không-có" },
    rows: [{ a: "x", b: "y", at: "rộng", atB: "zzz" }, { a: "p", b: "q", at: "rộng#2" }],
    at: { title: "160", sub: "qqq" },
    steps: [{ label: "x", focus: "rộng" }, { label: "y", focus: "abc" }, { label: "z", at: 1.2 }],
    marks: [{ at: { word: "rộng", plus: 0.2 } }, { at: { word: "zz" } }],
  };
  const before = JSON.stringify(input);
  const repairs = [];
  const out = u.cleanAnchors(input, tokens, repairs, "s02");
  const kept = out?.a?.at === "160" && out?.rows?.[0]?.at === "rộng" && out?.rows?.[1]?.at === "rộng#2" && out?.at?.title === "160" && out?.steps?.[0]?.focus === "rộng" && out?.steps?.[2]?.at === 1.2 && out?.marks?.[0]?.at?.word === "rộng";
  const dropped = !("at" in (out?.b || { at: 1 })) && !("atB" in (out?.rows?.[0] || { atB: 1 })) && !("sub" in (out?.at || { sub: 1 })) && !("focus" in (out?.steps?.[1] || { focus: 1 })) && !("at" in (out?.marks?.[1] || { at: 1 }));
  rec("cleanAnchors: giữ neo có đọc (chuỗi, 'từ#2', số giây, {word}, map)", kept, show(out));
  rec("cleanAnchors: bỏ neo không có trong lời (at, atB, focus, khoá trong map, {word})", dropped, show(out));
  rec("cleanAnchors: ghi repairs (≥ 5 dòng, có id cảnh)", repairs.length >= 5 && repairs.every((r) => String(r).includes("s02")), show(repairs));
  rec("cleanAnchors: không sửa object đầu vào", JSON.stringify(input) === before);
  rec("anchorFor: từ đầu có đọc → chữ thường", u.anchorFor("Mở rộng kênh", tokens) === "mở", show(u.anchorFor("Mở rộng kênh", tokens)));
  rec("anchorFor: từ đầu không đọc → undefined", u.anchorFor("Băng thông", tokens) === undefined);
  rec("anchorFor: bỏ dấu câu, chữ có '-'", u.anchorFor("Wi-Fi 6:", tokens) === "wi-fi", show(u.anchorFor("Wi-Fi 6:", tokens)));
}

console.log(`check-board-util: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);

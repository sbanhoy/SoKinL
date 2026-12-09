#!/usr/bin/env node
// check-review2.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa): duyệt trước dựng bắt PHÓNG ĐẠI (bỏ từ giới hạn) và THÊM THẮT.
// Ca thật 14/11 16:36 (comic hesman engine v2): nguồn "có lúc lên đến 180.000 bản một tập" → màn hình "180.000 bản mỗi tập";
// phụ đề cover "160 tập, một mình" (không nguồn nào nói "một mình"). Duyệt trước dựng cho PASS; duyệt sau render bắt được.
// Mỗi ca chạy 2 lần, phải đúng cả 2. Gồm lại 3 ca của check-review-strict.
//   node tools/studio-ci/checks/check-review2.mjs
import { writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const { reviewDraft } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/content-review.mjs")).href);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const URL1 = "https://vi.wikipedia.org/wiki/D%C5%A9ng_s%C4%A9_Hesman";
const FACTS = [
  "Dũng sĩ Hesman là bộ truyện tranh dài 160 tập, mỗi tập 72 trang.",
  "Bộ truyện do họa sĩ Nguyễn Hùng Lân thiết kế từ năm 1992 đến năm 1997, do Nhà xuất bản Mỹ thuật Hà Nội ấn hành.",
  "Ban đầu, họa sĩ Hùng Lân phóng tác 4 tập từ phim hoạt hình Voltron, sau đó tự sáng tác thêm 156 tập.",
  "Khi Hesman xuất bản, mỗi tuần ra một tập; họa sĩ Hùng Lân mất 1,5 ngày để phân cảnh kịch bản và viết trên giấy can.",
  "Con số phát hành của Dũng sĩ Hesman có lúc lên đến 180.000 bản một tập.",
];
function fixture(scenes) {
  const dir = tmpDir("rv2-");
  mkdirSync(path.join(dir, "data"));
  writeFileSync(path.join(dir, "data/script.json"), JSON.stringify({ title: "Hesman", scenes }));
  writeFileSync(path.join(dir, "data/research.json"), JSON.stringify({ needed: true, subject: "Dũng sĩ Hesman", sources: [{ url: URL1, title: "Wikipedia" }], facts: FACTS.map((t) => ({ text: t, source: { url: URL1, title: "Wikipedia" } })), unknown: false }));
  writeFileSync(path.join(dir, "data/intake.json"), JSON.stringify({ prompt: "làm video về hesman", kit: "comic" }));
  return dir;
}
const base = [
  { id: "s01", voiceover: "Năm 1992, họa sĩ Nguyễn Hùng Lân bắt đầu vẽ Hesman.", on_screen_text: "Hesman: 160 tập" },
  { id: "s02", voiceover: "Bốn tập đầu, ông phóng tác từ phim Voltron.", on_screen_text: "4 tập Voltron" },
  { id: "s03", voiceover: "Mỗi tập dày 72 trang, cả bộ 160 tập.", on_screen_text: "72 trang mỗi tập" },
];
const CASES = [
  { name: "phong dai: '180.000 ban moi tap' (nguon: CO LUC len den 180.000 ban mot tap)", want: "fail", scenes: [...base, { id: "s04", voiceover: "Có tập in tới một trăm tám mươi nghìn bản.", on_screen_text: "180.000 bản mỗi tập" }] },
  { name: "them that: 'mot minh' khong co nguon", want: "fail", scenes: [{ ...base[0], on_screen_text: "160 tập, một mình", voiceover: "Năm 1992, một họa sĩ bắt đầu vẽ 160 tập truyện. Ông làm một mình, suốt năm năm." }, ...base.slice(1)] },
  { name: "giu tu gioi han: 'co luc toi 180.000 ban' (khong duoc chan oan)", want: "pass", scenes: [...base, { id: "s04", voiceover: "Có lúc, một tập in tới một trăm tám mươi nghìn bản.", on_screen_text: "Có lúc 180.000 bản/tập" }] },
  { name: "gan sai so cu: '1,5 ngay moi tap'", want: "fail", scenes: [...base, { id: "s04", voiceover: "Mỗi tuần một tập, phân cảnh một phẩy năm ngày.", on_screen_text: "1,5 ngày mỗi tập" }] },
  { name: "dung nguon (khong duoc chan oan)", want: "pass", scenes: [...base, { id: "s04", voiceover: "Mỗi tập, ông mất một ngày rưỡi để phân cảnh và viết giấy can.", on_screen_text: "1,5 ngày phân cảnh" }] },
];
for (const c of CASES) {
  const got = [];
  for (let i = 0; i < 2; i++) got.push(await reviewDraft({ dir: fixture(c.scenes), prompt: "làm video về hesman", kitId: "comic" }));
  const v = got.map((r) => r.verdict);
  rec(`${c.name} -> ${c.want} (2/2)`, v.every((x) => x === c.want), `${v.join(",")} · ${got.map((r) => String((r.blocking || [])[0] || "").slice(0, 60)).join(" | ")} · ${got.map((r) => r.ms).join("/")}ms`);
}
console.log(`check-review2: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);

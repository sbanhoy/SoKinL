#!/usr/bin/env node
// check-review-strict.mjs — Bộ kiểm của Claude: duyệt nội dung trước dựng phải bắt lỗi GÁN SAI SỐ (DSH KHÔNG được sửa).
// Ca thật 14/11: nguồn nói "mất 1,5 ngày để phân cảnh kịch bản và viết giấy can", kịch bản ghi "1,5 ngày mỗi tập".
// Duyệt trước dựng cho qua; duyệt sau render bắt được. Mỗi ca chạy 2 lần (LLM có ngẫu nhiên) — phải đúng cả 2.
//   node tools/studio-ci/checks/check-review-strict.mjs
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
  "Ban đầu họa sĩ Hùng Lân phóng tác 4 tập từ phim hoạt hình Voltron, sau đó tự sáng tác thêm 156 tập.",
  "Khi Hesman xuất bản, mỗi tuần ra một tập; họa sĩ Hùng Lân mất 1,5 ngày để phân cảnh kịch bản và viết trên giấy can.",
];
function fixture(scenes) {
  const dir = tmpDir("strict-");
  mkdirSync(path.join(dir, "data"));
  writeFileSync(path.join(dir, "data/script.json"), JSON.stringify({ title: "Hesman", scenes }));
  writeFileSync(path.join(dir, "data/research.json"), JSON.stringify({ needed: true, subject: "Dũng sĩ Hesman", sources: [{ url: URL1, title: "Wikipedia" }], facts: FACTS.map((t) => ({ text: t, source: { url: URL1, title: "Wikipedia" } })), unknown: false }));
  writeFileSync(path.join(dir, "data/intake.json"), JSON.stringify({ prompt: "làm video về hesman", kit: "comic" }));
  return dir;
}
const base = [
  { id: "s01", voiceover: "Hesman 160 tập, mỗi tuần ra một tập.", on_screen_text: "160 tập, nhịp tuần" },
  { id: "s02", voiceover: "Ông Hùng Lân phóng tác 4 tập Voltron trước.", on_screen_text: "4 tập phóng tác Voltron" },
  { id: "s03", voiceover: "Ông tự sáng tác thêm 156 tập, mỗi tập 72 trang.", on_screen_text: "156 tập tự sáng tác" },
];
const CASES = [
  { name: "gan sai so: '1,5 ngay moi tap' (nguon: 1,5 ngay de phan canh)", want: "fail", scenes: [...base, { id: "s04", voiceover: "Mỗi tuần một tập, phân cảnh một phẩy năm ngày.", on_screen_text: "1,5 ngày mỗi tập" }] },
  { name: "doi chu the cua so: '72 tap' (nguon: 72 trang moi tap)", want: "fail", scenes: [...base.slice(0, 2), { id: "s03", voiceover: "Ông viết tổng cộng 72 tập trong một năm.", on_screen_text: "72 tập một năm" }] },
  { name: "dung nguon (khong duoc chan oan)", want: "pass", scenes: [...base, { id: "s04", voiceover: "Mỗi tập, ông mất một ngày rưỡi để phân cảnh và viết giấy can.", on_screen_text: "1,5 ngày phân cảnh" }] },
];
for (const c of CASES) {
  const got = [];
  for (let i = 0; i < 2; i++) {
    const r = await reviewDraft({ dir: fixture(c.scenes), prompt: "làm video về hesman", kitId: "comic" });
    got.push(r);
  }
  const v = got.map((r) => r.verdict);
  rec(`${c.name} -> ${c.want} (2/2)`, v.every((x) => x === c.want), `${v.join(",")} · ${got.map((r) => String((r.blocking || [])[0] || "").slice(0, 70)).join(" | ")}`);
}
console.log(`check-review-strict: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);

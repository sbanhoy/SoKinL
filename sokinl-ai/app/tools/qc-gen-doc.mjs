// Sinh sokinl-ai/QC.md từ nguồn máy đọc (qc-criteria.mjs).
// §IV (biên bản nghiệm thu) nằm giữa hai marker và được sinh từ data/qc-signoff.json,
// nên chạy lại generator không bao giờ xoá biên bản.
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { allCriteria, CONTRACT, GROUPS, GROUP_NAMES, REPO_ROOT } from "./qc-criteria.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const QC_MD_PATH = path.resolve(HERE, "../../QC.md");
export const SIGNOFF_PATH = path.resolve(HERE, "../../data/qc-signoff.json");

export const MARK_BEGIN = "<!-- QC:SIGN-OFF:BEGIN -->";
export const MARK_END = "<!-- QC:SIGN-OFF:END -->";

export const EMPTY_SIGNOFF = { p0ApprovedNa: [], lastRun: null, history: [] };

export function readSignoff(file = SIGNOFF_PATH) {
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    return {
      p0ApprovedNa: Array.isArray(raw.p0ApprovedNa) ? raw.p0ApprovedNa : [],
      lastRun: raw.lastRun || null,
      history: Array.isArray(raw.history) ? raw.history : [],
    };
  } catch {
    return { ...EMPTY_SIGNOFF };
  }
}

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ");

function prioTable(groupCriteria) {
  const rows = [];
  for (const prio of ["P0", "P1", "P2"]) {
    const inPrio = groupCriteria.filter((c) => c.prio === prio);
    for (const c of inPrio) rows.push(`| ${c.id} | ${prio} | ${esc(c.title)} | ${esc(c.probe?.kind)} | \`${esc(c.ref)}\` |`);
  }
  return rows;
}

export function renderGroupTable() {
  const lines = [
    "| Nhóm | Tên | Tiêu chí | P0 | P1 | P2 |",
    "|---|---|---|---|---|---|",
  ];
  for (const g of GROUPS) {
    lines.push(
      `| ${g} | ${GROUP_NAMES[g]} | ${CONTRACT.perGroup[g]} | ${CONTRACT.p0PerGroup[g]} | ${CONTRACT.p1PerGroup[g]} | ${CONTRACT.p2PerGroup[g]} |`,
    );
  }
  lines.push(
    `| | **Tổng** | **${CONTRACT.total}** | **${CONTRACT.p0}** | **${GROUPS.reduce((a, g) => a + CONTRACT.p1PerGroup[g], 0)}** | **${GROUPS.reduce((a, g) => a + CONTRACT.p2PerGroup[g], 0)}** |`,
  );
  return lines.join("\n");
}

// Nhóm E có 410 tiêu chí: gộp thành bảng 41 dòng x 10 cột thay vì 410 dòng.
export function renderKitMatrix(criteria) {
  const e = criteria.filter((c) => c.group === "E");
  const byKit = new Map();
  for (const c of e) {
    const m = String(c.title).match(/^\[([a-z0-9-]+)\]/i);
    const kit = m ? m[1] : "khác";
    if (!byKit.has(kit)) byKit.set(kit, []);
    byKit.get(kit).push(c);
  }
  const kits = [...byKit.keys()].sort();
  const cols = Math.max(...kits.map((k) => byKit.get(k).length), 0);
  const lines = ["| Kit | " + Array.from({ length: cols }, (_, i) => `TC${i + 1}`).join(" | ") + " |"];
  lines.push("|" + "---|".repeat(cols + 1));
  for (const k of kits) {
    const ids = byKit.get(k).map((c) => c.id);
    lines.push(`| ${k} | ${ids.join(" | ")} |`);
  }
  return { table: lines.join("\n"), kitCount: kits.length, perKit: cols };
}

export function renderSignoff(signoff) {
  const run = signoff?.lastRun;
  const approved = Array.isArray(signoff?.p0ApprovedNa) ? signoff.p0ApprovedNa : [];
  const lines = [MARK_BEGIN, "", "## IV. Biên bản Nghiệm thu (Sign-off Scorecard)", ""];
  lines.push("Khối này do máy sinh từ `sokinl-ai/data/qc-signoff.json`. Sửa tay sẽ bị ghi đè.", "");

  if (!run) {
    lines.push("**Chưa có lần chạy nào.** Chạy `node app/tools/qc-runner-1000.mjs --signoff` để điền.", "");
  } else {
    lines.push("| Hạng mục | Giá trị |", "|---|---|");
    lines.push(`| Thời điểm chạy | ${esc(run.at)} |`);
    lines.push(`| Chế độ | ${run.slow ? "đo tươi (--slow)" : "mặc định (dùng cache có dấu thời điểm)"} |`);
    lines.push(`| Git HEAD | \`${esc(run.commit || "?")}\` |`);
    lines.push(`| Điểm | **${esc(run.score)} / 1000** |`);
    lines.push(`| PASS / FAIL / N/A | ${esc(run.pass)} / ${esc(run.fail)} / ${esc(run.na)} |`);
    lines.push(`| N/A đã duyệt | ${approved.length ? approved.map((id) => `\`${esc(id)}\``).join(", ") : "không có"} |`);
    lines.push(`| P0 fail | ${esc(run.p0Fail)} |`);
    lines.push(`| Ngưỡng | ≥ 985 điểm và 0 P0 fail |`);
    lines.push(`| **KẾT LUẬN** | **${esc(run.verdict)}** |`);
    lines.push("");
    if (Array.isArray(run.groups) && run.groups.length) {
      lines.push("| Nhóm | PASS | FAIL | N/A |", "|---|---|---|---|");
      for (const g of run.groups) lines.push(`| ${g.group} | ${g.pass} | ${g.fail} | ${g.na} |`);
      lines.push("");
    }
    const fails = Array.isArray(run.failIds) ? run.failIds : [];
    if (fails.length) {
      lines.push(`### Tiêu chí FAIL (${fails.length})`, "");
      for (const f of fails.slice(0, 200)) {
        lines.push(`- \`${esc(f.id)}\` ${f.prio ? `(${esc(f.prio)}) ` : ""}${esc(f.title)}${f.evidence ? ` — bằng chứng: ${esc(String(f.evidence).slice(0, 200))}` : ""}`);
      }
      if (fails.length > 200) lines.push(`- … và ${fails.length - 200} tiêu chí nữa, xem \`tmp/qc-1000/run.json\``);
      lines.push("");
    }
    if (fails.length === 0) lines.push("Không có tiêu chí FAIL.", "");
  }
  lines.push(MARK_END);
  return lines.join("\n");
}

export function renderDoc(criteria = allCriteria(), signoff = readSignoff()) {
  const total = criteria.length;
  const p0 = criteria.filter((c) => c.prio === "P0").length;
  const parts = [];

  parts.push(`# QC 1000 tiêu chí — sokinl-ai (chuẩn PRR)`);
  parts.push("");
  parts.push("> **TỆP NÀY DO MÁY SINH.** Nguồn chân lý là `sokinl-ai/app/tools/qc-criteria.mjs` cùng 8 tệp");
  parts.push("> `sokinl-ai/app/tools/qc-criteria/*.mjs`. Sửa tay vào thân bảng sẽ bị ghi đè ở lần sinh kế tiếp.");
  parts.push("> Biên bản Mục IV cũng do máy sinh, từ `sokinl-ai/data/qc-signoff.json`.");
  parts.push("");
  parts.push("## I. Tổng quan");
  parts.push("");
  parts.push(`- Số tiêu chí: **${total}** (hợp đồng: ${CONTRACT.total})`);
  parts.push(`- Số tiêu chí P0: **${p0}** (hợp đồng: ${CONTRACT.p0})`);
  parts.push("- Thang điểm: 1 điểm cho mỗi tiêu chí, tổng 1000.");
  parts.push("- P0 là veto: một tiêu chí P0 fail thì biên bản ghi KHÔNG ĐẠT, bất kể điểm.");
  parts.push("- Điểm chuẩn hoá: `điểm = 1000 × pass / (1000 − số N/A đã duyệt)`.");
  parts.push("- N/A chỉ được khai trong định nghĩa tiêu chí. P0 không được N/A nếu chưa có dòng duyệt tay.");
  parts.push("- Ngưỡng mở Cloudflare Tunnel: **≥ 985 / 1000 và 0 P0 fail**.");
  parts.push("- Lệnh chạy: `cd sokinl-ai && node app/tools/qc-runner-1000.mjs --signoff`");
  parts.push("");
  parts.push("## II. Phân bổ 8 nhóm");
  parts.push("");
  parts.push(renderGroupTable());
  parts.push("");

  parts.push("## III. Danh mục tiêu chí");
  parts.push("");
  for (const g of GROUPS) {
    const inGroup = criteria.filter((c) => c.group === g);
    parts.push(`### Nhóm ${g} — ${GROUP_NAMES[g]} (${inGroup.length} tiêu chí)`);
    parts.push("");
    if (g === "E") {
      const { table, kitCount, perKit } = renderKitMatrix(criteria);
      parts.push(`Ma trận ${kitCount} kit × ${perKit} tiêu chí, mỗi dòng là một kit:`, "");
      parts.push(table);
      parts.push("");
      parts.push("Cột TC1..TC10 theo đúng thứ tự khai báo trong `qc-criteria/e-kits.mjs`.", "");
      const sample = inGroup[0];
      if (sample) {
        parts.push("Mẫu 10 tiêu chí của một kit (chi tiết đầy đủ nằm trong tệp nguồn):", "");
        parts.push("| Mã | Mức | Nội dung | Kiểu | Tham chiếu |");
        parts.push("|---|---|---|---|---|");
        parts.push(...prioTable(inGroup.filter((c) => String(c.title).startsWith(String(sample.title).split("]")[0].slice(1) + "]") || true)).slice(0, 10));
        parts.push("");
      }
      continue;
    }
    parts.push("| Mã | Mức | Nội dung | Kiểu | Tham chiếu |");
    parts.push("|---|---|---|---|---|");
    parts.push(...prioTable(inGroup));
    parts.push("");
  }

  parts.push("## IV. Biên bản Nghiệm thu (do máy sinh)");
  parts.push("");
  parts.push(renderSignoff(signoff));
  parts.push("");
  return parts.join("\n");
}

export function writeDoc({ criteria = allCriteria(), signoff = readSignoff(), outPath = QC_MD_PATH } = {}) {
  const md = renderDoc(criteria, signoff);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, md, "utf8");
  return { outPath, bytes: Buffer.byteLength(md) };
}

export function writeSignoff(signoff, file = SIGNOFF_PATH) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(signoff, null, 2) + "\n", "utf8");
  return file;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const criteria = allCriteria();
  const signoff = readSignoff();
  const { outPath, bytes } = writeDoc({ criteria, signoff });
  const p0 = criteria.filter((c) => c.prio === "P0").length;
  console.log(`Đã sinh ${path.relative(REPO_ROOT, outPath)} — ${criteria.length} tiêu chí (${p0} P0), ${bytes} byte`);
  if (criteria.length !== CONTRACT.total || p0 !== CONTRACT.p0) {
    console.error(`CẢNH BÁO: lệch hợp đồng (${criteria.length}/${CONTRACT.total} tiêu chí, ${p0}/${CONTRACT.p0} P0)`);
    process.exit(1);
  }
}

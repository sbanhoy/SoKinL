// Nguồn chân lý cho 1000 tiêu chí QC. Sửa số lượng ở CONTRACT là phải sửa cả spec.
// Không gán id tay: id sinh tự động theo thứ tự nhóm A->H, trong nhóm theo thứ tự khai báo.
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { criteria as aRetention } from "./qc-criteria/a-retention.mjs";
import { criteria as bMcp } from "./qc-criteria/b-mcp.mjs";
import { criteria as cIntake } from "./qc-criteria/c-intake.mjs";
import { criteria as dFramejam } from "./qc-criteria/d-framejam.mjs";
import { criteria as eKits } from "./qc-criteria/e-kits.mjs";
import { criteria as fPipeline } from "./qc-criteria/f-pipeline.mjs";
import { criteria as gWeb } from "./qc-criteria/g-web.mjs";
import { criteria as hOps } from "./qc-criteria/h-ops.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// ref của tiêu chí tính từ gốc workspace (Content Creater), không phải từ thư mục app.
export const REPO_ROOT = path.resolve(HERE, "../../..");

export const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export const CONTRACT = {
  total: 1000,
  p0: 449,
  perGroup: { A: 90, B: 90, C: 70, D: 100, E: 410, F: 90, G: 80, H: 70 },
  p0PerGroup: { A: 48, B: 45, C: 38, D: 52, E: 205, F: 30, G: 16, H: 15 },
  p1PerGroup: { A: 30, B: 33, C: 24, D: 36, E: 164, F: 42, G: 44, H: 39 },
  p2PerGroup: { A: 12, B: 12, C: 8, D: 12, E: 41, F: 18, G: 20, H: 16 },
};

export const GROUP_NAMES = {
  A: "Retention & Vault (Zero Mac mini)",
  B: "MCP & Integration",
  C: "Cổng Bước 1 (intake)",
  D: "trình dựng SoKinL AI",
  E: "Ma trận kit",
  F: "Pipeline & Render",
  G: "Web / UI / A11y",
  H: "Ops / Live / Security",
};

const BY_GROUP = { A: aRetention, B: bMcp, C: cIntake, D: dFramejam, E: eKits, F: fPipeline, G: gWeb, H: hOps };

export function criterionGroups() {
  return GROUPS.slice();
}

let cache = null;

export function allCriteria() {
  if (cache) return cache;
  const out = [];
  let n = 0;
  for (const g of GROUPS) {
    for (const c of BY_GROUP[g] || []) {
      n += 1;
      out.push({ ...c, id: `TC-${String(n).padStart(4, "0")}`, group: g });
    }
  }
  cache = out;
  return out;
}

const VALID_KINDS = new Set(["http", "cli", "file", "node", "test", "compose"]);

export function validateContract(criteria) {
  const errors = [];
  if (criteria.length !== CONTRACT.total) {
    errors.push(`tổng tiêu chí ${criteria.length}, hợp đồng ${CONTRACT.total}`);
  }
  for (const g of GROUPS) {
    const inGroup = criteria.filter((c) => c.group === g);
    if (inGroup.length !== CONTRACT.perGroup[g]) {
      errors.push(`nhóm ${g}: ${inGroup.length}/${CONTRACT.perGroup[g]} tiêu chí`);
    }
    for (const prio of ["P0", "P1", "P2"]) {
      const want = (({ P0: "p0PerGroup", P1: "p1PerGroup", P2: "p2PerGroup" })[prio]);
      const got = inGroup.filter((c) => c.prio === prio).length;
      if (got !== CONTRACT[want][g]) {
        errors.push(`nhóm ${g}: ${got}/${CONTRACT[want][g]} ${prio}`);
      }
    }
  }
  const p0 = criteria.filter((c) => c.prio === "P0").length;
  if (p0 !== CONTRACT.p0) errors.push(`tổng P0 ${p0}, hợp đồng ${CONTRACT.p0}`);

  for (const c of criteria) {
    if (!c.title || String(c.title).trim().length < 8) errors.push(`${c.id}: title rỗng hoặc quá ngắn`);
    if (!VALID_KINDS.has(c.probe?.kind)) errors.push(`${c.id}: probe.kind không hợp lệ (${c.probe?.kind})`);
    if (!c.ref) errors.push(`${c.id}: thiếu ref`);
    else if (!existsSync(path.resolve(REPO_ROOT, c.ref))) errors.push(`${c.id}: ref không tồn tại (${c.ref})`);
    // Bẫy thật 2026-11-08: engine chỉ đọc path chọn JSON ở `probe.pick`, khoá lạ trong `expect`
    // bị bỏ qua im lặng nên probe so với nguyên body => 29 tiêu chí nhóm B fail oan.
    if (c.probe && typeof c.probe.expect === "object" && c.probe.expect !== null) {
      // engine đọc `probe.pick ?? expect.pick`, nên `pick` hợp lệ ở cả hai chỗ.
      for (const k of ["path", "select", "jsonPath"]) {
        if (Object.hasOwn(c.probe.expect, k)) {
          errors.push(`${c.id}: expect.${k} không được engine đọc, hãy dùng probe.pick`);
        }
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

export function assertContract() {
  const out = validateContract(allCriteria());
  if (!out.ok) {
    throw new Error(`Hợp đồng QC-1000 không đạt:\n${out.errors.slice(0, 20).join("\n")}`);
  }
  return true;
}

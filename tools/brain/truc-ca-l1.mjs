#!/usr/bin/env node
// truc-ca-l1.mjs — P3 plan sokinl-tu-chay: trực ca chạy thật (L1) cho việc R0–R1.
//
// tick gọi `buoc()` mỗi lượt (10 phút). Một lúc chỉ có MỘT ca:
//   1. Không có ca, hàng đợi thật rỗng, không task nào chạy, gậy trống/ở tick, cách ca trước ≥ KHOANG_PHUT
//      → `truc-ca.mjs tao --shadow` sinh task, rồi tách `run-task.sh <id> 2700` với BATON_AS=tick.
//      (Ca vẫn ghi vào thư mục shadow của ca: đó là chỗ nháp, DSH không bao giờ được ghi hàng đợi thật.)
//   2. Ca xong (`.agents/runs/<id>/finished`) → chạy lại verify-task độc lập (bộ kiểm có khoá
//      check-truc-ca-output). PASS → máy chép task R0–R1 vào `.agents/night-queue/`, phiếu vào
//      `.agents/decisions/pending/` (không ghi đè). FAIL → không chép gì, ghi sổ.
//   3. Ca quá HET_GIO_PHUT chưa xong → bỏ ca (ghi sổ), không chép gì.
//
// Công tắc: chỉ chạy khi có file `.agents/state/TRUC_CA_L1` (xoá file = về shadow như cũ).
// STOP/BRAIN_OFF do tick xử lý trước khi gọi. Sổ: `.agents/state/truc-ca-l1.jsonl`.
// Biến test: TRUC_CA_RUN_TASK, TRUC_CA_VERIFY (đường dẫn script thay run-task/verify-task).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TRUC_CA_JS = path.join(HERE, "truc-ca.mjs");
const BRIDGE = path.join(os.homedir(), "claude-bridge");

export const CONG_TAC = ".agents/state/TRUC_CA_L1";
const TRANG_THAI = ".agents/state/truc-ca-l1.json";
const SO = ".agents/state/truc-ca-l1.jsonl";
const SO_CA = ".agents/state/truc-ca.jsonl";
export const KHOANG_PHUT = 180; // ≥3 giờ giữa hai ca → tối đa ~6 ca/ngày, khớp trần truc-ca.mjs
export const HET_GIO_PHUT = 90; // run-task 2700 s + dư
const RUN_TIMEOUT_S = "2700";

function docJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function ghiSo(root, obj) {
  const f = path.join(root, SO);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.appendFileSync(f, `${JSON.stringify(obj)}\n`, "utf8");
}

function xoaTrangThai(root) {
  try {
    fs.unlinkSync(path.join(root, TRANG_THAI));
  } catch {
    /* đã mất */
  }
}

// Phút từ ca gần nhất trong sổ truc-ca.jsonl (Infinity nếu chưa có).
export function phutTuCaTruoc(root, now) {
  let raw = "";
  try {
    raw = fs.readFileSync(path.join(root, SO_CA), "utf8");
  } catch {
    return Infinity;
  }
  let moiNhat = -Infinity;
  for (const line of raw.split(/\r?\n/)) {
    try {
      const t = Date.parse(JSON.parse(line).at);
      if (Number.isFinite(t) && t > moiNhat) moiNhat = t;
    } catch {
      /* dòng hỏng */
    }
  }
  return moiNhat === -Infinity ? Infinity : (now.getTime() - moiNhat) / 60000;
}

// Chép *.md (task) và *.json (phiếu) ngay trong thư mục ca sang chỗ thật; không ghi đè file có sẵn.
export function nhan(root, id) {
  const ketQua = { task: [], phieu: [], trung: [] };
  const cap = [
    [path.join(root, ".agents/night-queue-shadow", id), path.join(root, ".agents/night-queue"), ".md", "task"],
    [path.join(root, ".agents/decisions/shadow-truc-ca", id), path.join(root, ".agents/decisions/pending"), ".json", "phieu"],
  ];
  for (const [tu, den, duoi, khoa] of cap) {
    let ten = [];
    try {
      ten = fs.readdirSync(tu, { withFileTypes: true }).filter((d) => d.isFile() && d.name.endsWith(duoi)).map((d) => d.name);
    } catch {
      continue; // ca không đề xuất gì
    }
    fs.mkdirSync(den, { recursive: true });
    for (const t of ten.sort()) {
      try {
        fs.copyFileSync(path.join(tu, t), path.join(den, t), fs.constants.COPYFILE_EXCL);
        ketQua[khoa].push(t);
      } catch (e) {
        if (e.code === "EEXIST") ketQua.trung.push(t);
        else throw e;
      }
    }
  }
  return ketQua;
}

function giao(root, env) {
  const r = spawnSync(process.execPath, [TRUC_CA_JS, "tao", "--shadow", "--root", root], { encoding: "utf8", timeout: 30000 });
  let j = null;
  try {
    j = JSON.parse(String(r.stdout || "").trim().split("\n").pop());
  } catch {
    /* in hỏng */
  }
  if (!j || !j.ok) return { pha: "khong-tao", ly_do: j?.ly_do || `rc=${r.status}` };
  const runTask = env.TRUC_CA_RUN_TASK || path.join(BRIDGE, "run-task.sh");
  const con = spawn("bash", [runTask, j.id, RUN_TIMEOUT_S], {
    cwd: root,
    detached: true,
    stdio: "ignore",
    env: { ...env, BATON_AS: "tick", SOKINL_WS: root },
  });
  con.unref();
  const tt = { id: j.id, at: new Date().toISOString() };
  fs.writeFileSync(path.join(root, TRANG_THAI), JSON.stringify(tt), "utf8");
  ghiSo(root, { ...tt, pha: "giao" });
  return { pha: "giao", id: j.id };
}

function ketThuc(root, tt, env) {
  const verify = env.TRUC_CA_VERIFY || path.join(BRIDGE, "verify-task.sh");
  const r = spawnSync("bash", [verify, tt.id], { cwd: root, encoding: "utf8", timeout: 300000, env: { ...env, SOKINL_WS: root } });
  const xanh = r.status === 0;
  const kq = xanh ? nhan(root, tt.id) : null;
  xoaTrangThai(root);
  const dong = { at: new Date().toISOString(), id: tt.id, pha: xanh ? "nhan" : "verify-fail" };
  if (kq) Object.assign(dong, { task: kq.task, phieu: kq.phieu, trung: kq.trung });
  ghiSo(root, dong);
  return kq ? { pha: "nhan", id: tt.id, task: kq.task.length, phieu: kq.phieu.length } : { pha: "verify-fail", id: tt.id };
}

/**
 * Một bước L1. Trả null khi công tắc tắt (tick giữ hành vi shadow cũ).
 * @param {string} root
 * @param {{goiTrucCa:boolean, gayHolder:string, now?:Date, env?:object}} o
 */
export function buoc(root, o) {
  if (!fs.existsSync(path.join(root, CONG_TAC))) return null;
  const now = o.now || new Date();
  const env = o.env || process.env;
  const tt = docJson(path.join(root, TRANG_THAI));
  if (tt && tt.id) {
    if (fs.existsSync(path.join(root, ".agents/runs", tt.id, "finished"))) return ketThuc(root, tt, env);
    const tuoi = (now.getTime() - Date.parse(tt.at)) / 60000;
    if (!(tuoi < HET_GIO_PHUT)) {
      xoaTrangThai(root);
      ghiSo(root, { at: now.toISOString(), id: tt.id, pha: "het-gio" });
      return { pha: "het-gio", id: tt.id };
    }
    return { pha: "cho", id: tt.id };
  }
  if (!o.goiTrucCa) return { pha: "nghi", ly_do: "co-viec" };
  if (o.gayHolder && o.gayHolder !== "tick") return { pha: "nghi", ly_do: "gay" };
  if (phutTuCaTruoc(root, now) < KHOANG_PHUT) return { pha: "nghi", ly_do: "chua-du-khoang" };
  return giao(root, env);
}

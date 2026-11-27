#!/usr/bin/env node
// plan-phieu.mjs — nguồn phiếu "don-plan": mỗi plan bỏ dở một phiếu (P3.4 plan sokinl-tu-chay).
//
// Máy tự tìm plan bỏ dở trong <root>/docs/superpowers/plans/ (chỉ file ngay trong thư mục,
// tên `YYYY-MM-DD-<slug>.md`, không phải *.progress.md), rồi tạo mỗi plan MỘT phiếu loại
// `don-plan` với options cố định lấy từ schema: dong / noi-<ID mốc> / hoan / chuyen-anh.
// KHÔNG đóng, KHÔNG sửa plan nào (shadow).
//
// "Bỏ dở" = còn ô `[ ]` trong plan hoặc `<plan>.progress.md` VÀ lần đổi cuối (max mtime của
// hai file) đã quá `ngay` ngày (mặc định 7).
//
// Schema là nguồn sự thật của options: options dựng từ bảng "Mốc" của map/kenh/lo-trinh.md
// phải khớp từng chữ với schema; lệch thì từ chối bơm, không tạo phiếu, không ghi sổ.
//
// CLI:
//   node tools/brain/plan-phieu.mjs list [--json] [--root R] [--now ISO]
//   node tools/brain/plan-phieu.mjs seed [--toi-da N] [--root R] [--now ISO]
// Mã thoát: 0 = xong, 1 = lỗi (seed in JSON lỗi), 2 = tham số/lệnh sai.
// Chỉ dùng module có sẵn của Node + ./decisions.mjs; không gọi LLM, không gọi mạng.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { create } from "./decisions.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_ROOT = path.resolve(HERE, "..", "..");

const PLAN_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,80}\.md$/;
const MOC_RE = /^\|\s*`(M[A-Z0-9-]+)`\s*\|/gm;
const O_MO = /^\s*[-*] \[ \]/;
const O_XONG = /^\s*[-*] \[[xX]\]/;
const NGAY_MS = 24 * 60 * 60 * 1000;

function resolveRoot(root) {
  return path.resolve(String(root || WS_ROOT));
}

function toMs(v) {
  if (v === undefined || v === null || v === "") return Date.now();
  if (typeof v === "number") return Number.isFinite(v) ? v : Date.now();
  const ms = v instanceof Date ? v.getTime() : Date.parse(String(v));
  return Number.isNaN(ms) ? Date.now() : ms;
}

function docFile(f) {
  try {
    return fs.readFileSync(f, "utf8");
  } catch {
    return null;
  }
}

/** ID các mốc trong bảng "Mốc" của map/kenh/lo-trinh.md, theo thứ tự bảng. */
export function docMoc(root) {
  const txt = docFile(path.join(resolveRoot(root), "map", "kenh", "lo-trinh.md"));
  if (!txt) return [];
  const out = [];
  for (const m of txt.matchAll(MOC_RE)) {
    if (!out.includes(m[1])) out.push(m[1]);
  }
  return out;
}

function demO(txt) {
  let mo = 0;
  let xong = 0;
  for (const l of String(txt).split("\n")) {
    if (O_MO.test(l)) mo += 1;
    else if (O_XONG.test(l)) xong += 1;
  }
  return { mo, xong };
}

function tieuDeCua(txt, plan) {
  const m = String(txt).match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : plan;
}

function mucTieuCua(txt) {
  const m = String(txt).match(/^\*\*Goal:\*\*\s*(.+)$/m);
  return m ? m[1].trim().slice(0, 200) : "";
}

/** Plan bỏ dở, sắp theo ngay_doi tăng dần rồi theo tên. */
export function timPlanBoDo({ root, now, ngay = 7 } = {}) {
  const r = resolveRoot(root);
  const nowMs = toMs(now);
  const soNgay = Number.isFinite(Number(ngay)) ? Number(ngay) : 7;
  const han = soNgay * NGAY_MS;
  const thuMuc = path.join(r, "docs", "superpowers", "plans");

  let ten = [];
  try {
    ten = fs.readdirSync(thuMuc);
  } catch {
    return [];
  }

  const out = [];
  for (const f of ten.sort()) {
    if (!PLAN_RE.test(f) || f.endsWith(".progress.md")) continue;
    const full = path.join(thuMuc, f);
    let st;
    try {
      st = fs.statSync(full);
    } catch {
      continue;
    }
    if (!st.isFile()) continue;

    const txt = docFile(full);
    if (txt === null) continue;

    const plan = f.slice(0, -3);
    const progressRel = `docs/superpowers/plans/${plan}.progress.md`;
    const progressFull = path.join(thuMuc, `${plan}.progress.md`);

    let mt = st.mtimeMs;
    let gop = txt;
    if (fs.existsSync(progressFull)) {
      try {
        const pst = fs.statSync(progressFull);
        mt = Math.max(mt, pst.mtimeMs);
        gop += `\n${docFile(progressFull) || ""}`;
      } catch {
        /* progress không đọc được thì bỏ qua, vẫn xét plan */
      }
    }

    const { mo, xong } = demO(gop);
    if (mo < 1) continue;
    if (!(nowMs - mt > han)) continue;

    out.push({
      plan,
      path: `docs/superpowers/plans/${f}`,
      mo,
      xong,
      ngay_doi: new Date(mt).toISOString(),
      tieu_de: tieuDeCua(txt, plan),
      muc_tieu: mucTieuCua(txt),
    });
  }

  out.sort((a, b) => (a.ngay_doi === b.ngay_doi ? a.plan.localeCompare(b.plan) : a.ngay_doi < b.ngay_doi ? -1 : 1));
  return out;
}

function docSchema(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, ".agents", "decisions", "schema.json"), "utf8"));
  } catch {
    return null;
  }
}

function daCoPhieu(root) {
  const base = path.join(root, ".agents", "decisions");
  const co = new Set();
  for (const thu of ["pending", "done", "shadow"]) {
    let files = [];
    try {
      files = fs.readdirSync(path.join(base, thu));
    } catch {
      continue;
    }
    for (const f of files) {
      if (!f.endsWith(".json")) continue;
      try {
        const j = JSON.parse(fs.readFileSync(path.join(base, thu, f), "utf8"));
        if (j && j.loai === "don-plan" && j.tham_so && typeof j.tham_so.plan === "string") co.add(j.tham_so.plan);
      } catch {
        continue;
      }
    }
  }
  return co;
}

/** Tạo tối đa `toiDa` phiếu don-plan (cũ nhất trước). */
export function bomPhieuPlan({ root, now, toiDa = 6 } = {}) {
  const r = resolveRoot(root);
  const nowMs = toMs(now);
  const toiDaN = Number.isFinite(Number(toiDa)) ? Math.max(0, Math.floor(Number(toiDa))) : 6;

  const schema = docSchema(r);
  if (!schema || !schema.loai || !schema.loai["don-plan"]) {
    return { ok: false, loi: "schema-thieu-don-plan" };
  }

  const ids = docMoc(r);
  const want = ["dong", ...ids.map((i) => `noi-${i}`), "hoan", "chuyen-anh"];
  const co = (schema.loai["don-plan"].options || []).slice();
  if (JSON.stringify(co) !== JSON.stringify(want)) {
    return { ok: false, loi: "schema-lech-lo-trinh" };
  }

  const daCo = daCoPhieu(r);
  const ung = timPlanBoDo({ root: r, now: nowMs }).filter((x) => !daCo.has(x.plan));
  const chon = ung.slice(0, toiDaN);

  const tao = [];
  for (const x of chon) {
    const ngayDoi = new Date(x.ngay_doi);
    const soNgay = Math.floor((nowMs - new Date(x.ngay_doi).getTime()) / NGAY_MS);
    const pathProgress = `docs/superpowers/plans/${x.plan}.progress.md`;
    const bangChung = [x.path];
    if (fs.existsSync(path.join(r, pathProgress))) bangChung.push(pathProgress);

    let boiCanh =
      `${x.path} · ${x.mo} ô chưa xong / ${x.xong} ô đã xong · ` +
      `đổi lần cuối ${ngayDoi.toISOString().slice(0, 10)} (${soNgay} ngày)`;
    if (x.muc_tieu) boiCanh += ` · mục tiêu: ${x.muc_tieu}`;
    boiCanh = boiCanh.slice(0, 800);

    const kq = create(
      {
        loai: "don-plan",
        tieu_de: `Plan bỏ dở: ${x.tieu_de}`,
        boi_canh: boiCanh,
        tham_so: { plan: x.plan },
        mac_dinh: "hoan",
        chon_dsh: null,
        nguoi_tao: "tick",
        bang_chung: bangChung,
      },
      { root: r, now: nowMs },
    );
    if (!kq.ok) return { ok: false, loi: "tao-loi", chi_tiet: kq.loi, ids: tao };
    tao.push(kq.id);
  }

  return { ok: true, tao: tao.length, ids: tao, con_lai: ung.length - tao.length };
}

// ---------- CLI ----------

function docThamSo(argv) {
  const cmd = argv[0];
  const fl = {};
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      fl._la = true;
      continue;
    }
    const k = a.slice(2);
    const sau = argv[i + 1];
    if (sau !== undefined && !sau.startsWith("--")) {
      fl[k] = sau;
      i += 1;
    } else {
      fl[k] = true;
    }
  }
  return { cmd, fl };
}

function inJson(o) {
  process.stdout.write(`${JSON.stringify(o)}\n`);
}

function main(argv) {
  const { cmd, fl } = docThamSo(argv);
  const root = fl.root && fl.root !== true ? String(fl.root) : WS_ROOT;
  const now = fl.now && fl.now !== true ? String(fl.now) : undefined;

  if (cmd === "list") {
    if (fl._la) return 2;
    const ds = timPlanBoDo({ root, now });
    if (fl.json) {
      inJson(ds);
      return 0;
    }
    for (const x of ds) {
      process.stdout.write(`${x.plan}\t${x.mo}/${x.xong}\t${x.ngay_doi.slice(0, 10)}\t${x.tieu_de}\n`);
    }
    process.stdout.write(`${ds.length} plan bỏ dở\n`);
    return 0;
  }

  if (cmd === "seed") {
    if (fl._la) return 2;
    let toiDa = 6;
    if (fl["toi-da"] !== undefined) {
      const n = Number(fl["toi-da"]);
      if (fl["toi-da"] === true || !Number.isFinite(n) || n < 0) {
        inJson({ ok: false, loi: "tham-so-sai" });
        return 1;
      }
      toiDa = Math.floor(n);
    }
    const kq = bomPhieuPlan({ root, now, toiDa });
    inJson(kq);
    return kq.ok ? 0 : 1;
  }

  return 2;
}

const isMain = (() => {
  try {
    return process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();

if (isMain) {
  let code = 1;
  try {
    code = main(process.argv.slice(2));
  } catch {
    inJson({ ok: false, loi: "loi-noi-bo" });
    code = 1;
  }
  process.exit(code);
}

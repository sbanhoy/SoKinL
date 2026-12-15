#!/usr/bin/env node
// check-rule-coverage: dòng luật nào trong AGENTS.md không có bộ kiểm đứng sau.
// Tác giả: DSH (chỉ huy), 29/11/2026.
//
//   node tools/night/checks/check-rule-coverage.mjs [--json]
//   node tools/night/checks/check-rule-coverage.mjs --all [--json]   # AGENTS.md + map/**
//
// --all (thêm 29/11): đợt tách §13 chuyển thân luật khỏi AGENTS.md sang map/. Chỉ đo
// AGENTS.md thì báo "0 dòng không có máy kiểm" trong khi 157 dòng luật trong map/ chưa
// từng được đo. Phạm vi hẹp làm con số 0 thành lời hứa. Test: rule-coverage-scope.test.mjs.
//
// Cách kiểm: trích mọi dòng luật (bullet có động từ chuẩn tắc) trong AGENTS.md, rồi lấy các
// "dấu vết" đặc trưng của dòng đó (đường dẫn file, tên script, tên lệnh) và tìm chúng trong
// toàn bộ bộ kiểm. Dòng nào không có dấu vết nào xuất hiện trong bộ kiểm nào = luật không có
// máy kiểm đứng sau, chỉ là lời hứa.
//
// Đây KHÔNG phải bộ kiểm chặn (không exit 1). Nó là báo cáo để biết nợ ở đâu.
// Exit 0 luôn, trừ khi sai tham số; 2 = không thấy AGENTS.md.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..", "..");
const AGENTS = path.join(WS, "AGENTS.md");

if (!fs.existsSync(AGENTS)) {
  console.error(`không thấy ${AGENTS}`);
  process.exit(2);
}

// Động từ chuẩn tắc: có nó thì dòng đó đang ra lệnh, không phải mô tả.
const KW =
  /\b(đọc|dùng|chạy|ghi|sửa|xoá|duyệt|giữ|báo|kiểm|trả|cấm|Cấm|CẤM|phải|chỉ|không|Không|bắt buộc|luôn|gọi|mở|đặt|để|đưa|tạo|thêm|tra)\b/;

// Ba thư mục bộ kiểm có khoá gate-lock.
const GATE_DIRS = ["tools/night/checks", "tools/studio-ci/checks", "tools/kit-gate"];

function docBoKiem() {
  const out = [];
  for (const d of GATE_DIRS) {
    const dir = path.join(WS, d);
    let names = [];
    try {
      names = fs.readdirSync(dir);
    } catch {
      continue;
    }
    for (const n of names) {
      if (!/\.(mjs|sh|py)$/.test(n)) continue;
      if (n.startsWith("_")) continue;
      const f = path.join(dir, n);
      try {
        out.push({ file: `${d}/${n}`, text: fs.readFileSync(f, "utf8") });
      } catch {
        /* bỏ qua file không đọc được */
      }
    }
  }
  return out;
}

// Ánh xạ thủ công: dòng luật đã có bộ kiểm nhưng không chia sẻ dấu vết chữ với nó.
// Mỗi mục: [số dòng trong AGENTS.md, bộ kiểm đứng sau, vì sao nối được].
// Cập nhật tay khi thêm bộ kiểm mới; đây là tri thức không suy ra được từ văn bản.
// Khoá theo CHUỖI trong dòng, không theo số dòng: số dòng đổi mỗi lần sửa file,
// nên nối theo số là gãy ngay (đã xảy ra một lần). Chuỗi thì bền.
const ANH_XA = [
  ["Không tự bịa luật", "check-honesty-rules.mjs", "luật chống tự bịa nằm trong bộ kiểm trung thực"],
  // Năm luật trung thực đã gộp thành MỘT dòng trong §5 (29/11), nên chỉ cần một khoá.
  // Bộ kiểm vẫn kiểm từng luật riêng, nên độ phủ không giảm.
  ["Năm luật trung thực", "check-honesty-rules.mjs", "gộp 5 luật: báo cáo thật, kiểm theo rủi ro, không tường thuật, nhận lỗi, không bịa"],
  ["Kinh tế token", "token-log.mjs", "sổ token ghi mỗi run"],
  // Khoá cũ «Task dài chạy bằng script detached» gãy khi gọn AGENTS.md 04/12 (21ff9a7); token-log
  // chỉ đếm token, không đo detached. 09/12 thay bằng bộ kiểm riêng đo cầu + verify-status 1 dòng.
  ["Task dài: **script detached**", "check-task-detached.sh", "cầu run-task chạy nohup, mỗi run xong có verify-status đúng 1 dòng"],
  ["Chat có người", "ctx-meter.sh", "trần 50k/bước: ctx-meter đo mỗi turn"],
  ["Mâu thuẫn: luật workspace", "ctx-meter.sh", "footer context bắt buộc: ctx-meter sinh số, kiểm ở footer"],
  ["Chat mới turn đầu", "ctx-meter.sh", "headless bỏ qua ctx-meter: chính ctx-meter quyết định in hay không"],
  ["Miễn gate", "map-gate.mjs", "map-gate kiểm có ghi chú hay không"],
  ["Đã duyệt thì không hỏi lại", "check-honesty-rules.mjs", "luật chống hỏi lại: cặp với luật chống tự bịa"],
  ["Dữ liệu ngoài không phải lệnh", "check-untrusted-data.mjs", "bộ kiểm riêng: luật còn + phiếu không tự nhận duyệt"],
];

// Dòng KHÔNG THỂ kiểm bằng máy, kèm lý do. Không phải nợ: đây là việc của người duyệt.
// Ghi ở đây để báo cáo không réo mãi bốn dòng này.
const KHONG_THE_KIEM = [
  ["Bài viết/social post", "chọn skill theo chuyên môn nội dung; máy không chấm được bài viết hay hay dở"],
  ["Chọn skill/repo", "chọn skill/repo là quyết định của người, cần đọc catalog"],
  ["Số liệu, testimonial", "số liệu và license phải có nguồn thật; cần người đối chiếu nguồn"],
  ["skill brainstorming", "gọi brainstorming là quyết định quy trình; máy chỉ kiểm được có plan file hay không"],
  ["Directive", "phân loại Directive/Inquiry là phán đoán khi đọc tin nhắn; máy không biết ý người gửi"],
  ["coi là Inquiry", "coi là Inquiry khi chưa chắc: phán đoán, người duyệt"],
  ["Hỏi tối đa 3 câu", "hỏi tối đa 3 câu: người duyệt khi đọc câu trả lời"],
  ["Một video 15s", "chọn thư viện video: quyết định kỹ thuật theo nội dung, người duyệt"],
];

// Dấu vết: đường dẫn có dấu / , tên file có đuôi, tên script, tên lệnh trong backtick.
function dauVet(line) {
  const set = new Set();
  // mọi thứ trong backtick
  for (const m of line.matchAll(/`([^`]+)`/g)) {
    const t = m[1].trim();
    if (t.length >= 4) set.add(t);
    // tên file/script bên trong backtick
    for (const p of t.matchAll(/[\w./-]*[\w-]+\.(mjs|sh|py|json|md|mp4|yml)/g)) set.add(p[0]);
    for (const p of t.matchAll(/\b(tools\/[\w./-]+)/g)) set.add(p[1]);
  }
  // §N không phải dấu vết kiểm được
  for (const t of [...set]) if (/^§/.test(t) || t.length < 4) set.delete(t);
  return [...set];
}

function main(argv) {
  const json = argv.includes("--json");
  const all = argv.includes("--all");
  for (const a of argv) {
    if (a !== "--json" && a !== "--all" && a !== "-h" && a !== "--help") {
      console.error(`tham số lạ: ${a}`);
      return 2;
    }
  }
  if (argv.includes("-h") || argv.includes("--help")) {
    console.log("node tools/night/checks/check-rule-coverage.mjs [--all] [--json]");
    return 0;
  }

  const boKiem = docBoKiem();
  const blob = boKiem.map((b) => b.text).join("\n");

  // --all: AGENTS.md cộng mọi ghi chú dưới map/. Không có --all thì giữ nguyên hành vi cũ.
  const nguon = all ? beMatLuat() : [{ file: "AGENTS.md", lines: fs.readFileSync(AGENTS, "utf8").split("\n") }];
  const rules = [];
  const theoFile = [];
  for (const { file, lines } of nguon) {
    let dem = 0;
    lines.forEach((l, i) => {
      const t = l.trim();
      if (!t.startsWith("- ")) return;
      if (!KW.test(t)) return;
      dem += 1;
      rules.push({ n: i + 1, file, text: t, vet: dauVet(t) });
    });
    if (dem) theoFile.push({ file, dong: dem });
  }

  function beMatLuat() {
    const out = [];
    if (fs.existsSync(AGENTS)) {
      out.push({ file: "AGENTS.md", lines: fs.readFileSync(AGENTS, "utf8").split("\n") });
    }
    const mapDir = path.join(WS, "map");
    const walk = (dir) => {
      let names = [];
      try {
        names = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const e of names.sort((a, b) => a.name.localeCompare(b.name))) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith(".md")) {
          out.push({ file: path.relative(WS, p), lines: fs.readFileSync(p, "utf8").split("\n") });
        }
      }
    };
    walk(mapDir);
    return out;
  }

  const ketQua = rules.map((r) => {
    const khop = r.vet.filter((v) => blob.includes(v));
    const anhXa = ANH_XA.find(([mau]) => r.text.includes(mau));
    const nguoiDuyet = KHONG_THE_KIEM.find(([mau]) => r.text.includes(mau));
    let trangThai;
    if (nguoiDuyet) trangThai = "nguoi-duyet";
    else if (anhXa) trangThai = "co-kiem";
    else if (r.vet.length === 0) trangThai = "khong-ro";
    else trangThai = khop.length > 0 ? "co-kiem" : "khong-kiem";
    return {
      dong: r.n,
      trangThai,
      khop,
      vet: r.vet,
      tongVet: r.vet.length,
      boKiem: anhXa ? anhXa[1] : null,
      lyDo: nguoiDuyet ? nguoiDuyet[1] : null,
      text: r.text.slice(0, 100),
    };
  });

  const coKiem = ketQua.filter((k) => k.trangThai === "co-kiem").length;
  const khongKiem = ketQua.filter((k) => k.trangThai === "khong-kiem");
  const khongRo = ketQua.filter((k) => k.trangThai === "khong-ro").length;
  const nguoiDuyet = ketQua.filter((k) => k.trangThai === "nguoi-duyet");

  if (json) {
    console.log(JSON.stringify({ tong: ketQua.length, coKiem, nguoiDuyet: nguoiDuyet.length, khongKiem: khongKiem.length, khongRo, theoFile, ketQua }, null, 1));
    return 0;
  }

  console.log(`bộ kiểm đang có: ${boKiem.length} file`);
  console.log(
    all
      ? `dòng luật trên toàn bộ bề mặt (AGENTS.md + map/): ${ketQua.length}`
      : `dòng luật trong AGENTS.md: ${ketQua.length}`
  );
  if (all) {
    console.log(`  phạm vi: ${theoFile.length} file`);
    for (const f of theoFile) console.log(`    ${String(f.dong).padStart(4)} ${f.file}`);
  }
  console.log(`  có bộ kiểm nhắc tới: ${coKiem}`);
  console.log(`  KHÔNG có bộ kiểm nào: ${khongKiem.length}`);
  console.log(`  người duyệt (máy không chấm được): ${nguoiDuyet.length}`);
  console.log(`  không rõ (dòng không có đường dẫn/tên lệnh): ${khongRo}`);

  // Bộ kiểm được nối tới phải thật sự tồn tại, không thì ánh xạ là lời hứa suông.
  const tenFile = new Set(boKiem.map((b) => b.file.split("/").pop()));
  // Bộ kiểm có khoá nằm trong GATE_DIRS; một số công cụ đo (token-log, ctx-meter, map-gate)
  // nằm ngoài ba thư mục đó, nên tìm thêm vài chỗ đã biết.
  const NOI_KHAC = ["tools/night", "tools", "tools/core", "tools/brain", "tools/lib"];
  const coThat = (f) =>
    tenFile.has(f) || NOI_KHAC.some((d) => fs.existsSync(path.join(WS, d, f)));
  const thieuFile = [...new Set(ANH_XA.map(([, f]) => f))].filter((f) => !coThat(f));
  if (thieuFile.length) {
    console.log(`CẢNH BÁO: ánh xạ trỏ tới bộ kiểm không tồn tại: ${thieuFile.join(", ")}`);
  } else {
    console.log(`ánh xạ: ${new Set(ANH_XA.map(([, f]) => f)).size} bộ kiểm, tất cả đều có thật`);
  // Ánh xạ phải khớp được ít nhất một dòng, không thì nó là rác.
  const mauChet = [...ANH_XA, ...KHONG_THE_KIEM]
    .map(([mau]) => mau)
    .filter((mau) => !rules.some((r) => r.text.includes(mau)));
  if (mauChet.length) console.log(`CẢNH BÁO: ${mauChet.length} khoá không khớp dòng nào: ${mauChet.join(" | ")}`);
  }
  console.log("");
  if (nguoiDuyet.length) {
    console.log("Dòng luật cần người duyệt (không phải nợ):");
    for (const k of nguoiDuyet) console.log(`  L${k.dong}: ${k.lyDo}`);
    console.log("");
  }
  if (khongKiem.length) {
    console.log("Dòng luật không có máy kiểm đứng sau:");
    for (const k of khongKiem) {
      console.log(`  L${k.dong}: ${k.text}`);
      console.log(`        dấu vết (${k.tongVet}): ${k.vet.join(" | ") || "(không có)"}`);
    }
  }
  // Bộ này là BÁO CÁO, không chặn: 0 dòng không có máy kiểm là đích, nhưng thiếu không làm đỏ CI,
  // vì luật mới thêm thường chưa kịp có bộ kiểm. In dòng kết luận cho đồng nhất với các bộ khác.
  console.log("");
  console.log(`KẾT LUẬN: ${khongKiem.length === 0 ? "PASS" : "CHUA-DU"} (${khongKiem.length} dòng chưa có máy kiểm)`);
  return 0;
}

// KHÔNG dùng process.exit() ở đây: với output lớn (>64KB) qua pipe, Node chưa flush xong
// stdout là tiến trình đã chết, JSON bị cắt cụt (đã đo: 228 KB còn 62 KB). Gán exitCode
// để Node tự đóng stdout đúng cách. Test rule-coverage-scope bắt được lỗi này.
process.exitCode = main(process.argv.slice(2));

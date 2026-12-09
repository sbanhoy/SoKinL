#!/usr/bin/env node
// Bộ kiểm: mọi dòng CẤM phải có cửa cho phép.
// Tác giả: DSH (chỉ huy), 29/11/2026. Worker KHÔNG được sửa file này (gate-lock).
//
//   node tools/night/checks/check-door-coverage.mjs                 # chỉ AGENTS.md
//   node tools/night/checks/check-door-coverage.mjs --all           # AGENTS.md + map/**
//   node tools/night/checks/check-door-coverage.mjs --file <path>
//   ... thêm --root <dir> để chạy trên workspace khác (dùng cho tự kiểm)
//
// Vì sao có bộ kiểm này: repo system_prompts_leaks (Anthropic, OpenAI, Google) cho thấy
// cấm luôn đi kèm cửa cho phép. Cấm trần trụi thì agent không biết khi nào được làm,
// nên nó hoặc đứng im, hoặc lách. Đợt 28/11 để lọt 2 dòng cấm không cửa.
//
// Vì sao có --all (thêm 29/11): đợt tách §13 và các mục khác đã chuyển thân luật ra map/.
// Bộ kiểm chỉ đọc AGENTS.md nên 157 dòng luật trong map/ không có máy canh, trong đó 24
// dòng cấm thiếu cửa. Luật rời always-on thì bộ kiểm phải đi theo. Test: door-coverage-scope.test.mjs.
//
// Định nghĩa "dòng cấm" (hẹp, cố ý): dòng bắt đầu bằng "- " VÀ 22 ký tự đầu sau "- "
// chứa CẤM|Cấm|Không|KHÔNG|Đừng. Định nghĩa rộng (mọi dòng chứa chữ "không") đếm cả
// câu khẳng định và thổi số lên 47; đừng dùng lại định nghĩa đó.
//
// In PASS/FAIL từng dòng, dòng cuối `KẾT LUẬN: PASS|FAIL`.
// Exit 0 = xanh, 1 = có dòng cấm thiếu cửa, 2 = sai tham số/thiếu file/hỏng định nghĩa.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..", "..");

// Bề mặt luật khi chạy --all: AGENTS.md cộng toàn bộ ghi chú trong map/.
// map/ là nơi thân luật sống sau khi rút khỏi always-on, nên nó phải được canh cùng.
const MAP_DIR = "map";

const DOOR = new RegExp(
  [
    "trừ khi",
    "chỉ khi",
    "chỉ dùng",
    "được phép",
    "ngoại lệ",
    "nếu không",
    "khi nào",
    "thay vì",
    "không áp",
    "chỉ đổi khi",
    "chỉ[^.;]{0,25}khi", // "chỉ chạy chồng khi...", "chỉ mở khi..."
    "miễn là",
    "vẫn được",
    "sau khi anh",
    "khi anh",
    "nếu anh",
    "tới khi", // "KHÔNG sửa ... tới khi bàn giao 15/12"
    "khi chưa", // "Cấm thêm kit ... khi chưa có slot và chưa research"
    "khi [^.;]{0,25}còn", // "Không dùng đường vòng ... khi tool còn chạy"
    "phải bọc", // "CẤM gọi gflow tiêu credit trực tiếp. Mọi lệnh phải bọc:"
    "giao \\[\\[", // "Không thi công việc lớn. Thi công giao [[dsh-tho]]"
    "chỉ ra lệnh", // "Không kéo dữ liệu xưởng về PC. PC chỉ ra lệnh và xem"
    "commit theo", // "Không git add -A. Commit theo write_scope"
    "ngoài cổng", // "Không gọi gflow ngoài cổng ngân sách"
    "muốn nới thì", // "Chat KHÔNG nới luật ... Muốn nới thì anh nói rõ"
    "thì lấy bậc cao hơn", // "Không chắc bậc nào thì lấy bậc cao hơn"
  ].join("|"),
  "i"
);

// Cả file là luật cứng: mọi dòng cấm trong đó cố ý tuyệt đối, thêm cửa là làm yếu chốt chặn.
// Khai báo theo FILE (không theo dòng) để không phải chép 40 dòng, nhưng vẫn bắt buộc có lý do.
// Ai muốn thêm file vào đây phải nêu lý do vì sao cửa không thể áp cho bất kỳ dòng nào trong file.
const TUYET_DOI_CA_FILE = [
  ["map/luat/bi-mat.md", "khoá và bí mật: mọi cửa đều là lỗ hổng, luật phải tuyệt đối"],
  ["map/luat/ngan-hang-ymyl.md", "YMYL ngân hàng: Nghị định 342/2025 và chính sách nền tảng, không thương lượng"],
  ["map/luat/vung-cam.md", "vùng cấm dữ liệu (RM, minimal-talking-head): đọc là hỏng, không có cửa"],
  ["map/luat/noi-dung-nen-tang.md", "chính sách nền tảng YouTube/TikTok: vi phạm là mất kênh"],
  ["map/phong-ban/gemini.md", "điều khoản dịch vụ bên thứ ba: đã có tài khoản bị khoá vì vi phạm"],
  ["map/phong-ban/subagent.md", "ranh giới subagent: quyền hạn là cố định theo thiết kế, không thương lượng"],
  ["map/phong-ban/tang-2-claude-mac.md", "sandbox macOS (TCC) và tầng đóng băng: rào kỹ thuật, không phải quy ước"],
  ["map/quy-trinh/trung-thuc-va-nghiem-thu.md", "năm luật trung thực: báo cáo sai là lỗi nghề, không có ngoại lệ"],
];

// Dòng cấm cứng lẻ, trong file không tuyệt đối toàn phần. Mỗi mục: [file, chuỗi khớp, lý do].
// Bắt buộc có lý do (test door-coverage-guardrail kiểm) để không ai miễn nhiễm tuỳ tiện.
const HARD_GUARDRAILS = [
  ["map/he-thong/cau-claude-bridge.md", "Không in file có khoá", "in khoá ra log là sự cố S2, đã xảy ra 26/11"],
  ["map/he-thong/su-co-thuong-gap.md", "KHÔNG `cat`/`sed`/`head`", "bài học đêm 13/11: lệnh che vẫn lọt token"],
  ["map/cong-cu/do-thi-code.md", "KHÔNG bật hook graphify", "hook ghi vào .claude/settings.json = tầng đóng băng"],
  ["map/cong-cu/do-thi-code.md", "KHÔNG chạy `graphify install` trên Mac", "ghi vào ~/.claude/skills = tầng đóng băng"],
  ["map/phong-ban/chi-huy.md", "KHÔNG duyệt thay anh việc R3b", "R3b là quyền của anh Long, không ai duyệt thay"],
  ["map/phong-ban/chi-huy.md", "Cấm: đặt effort toàn cục", "bài học 47.8% context: effort toàn cục đốt token"],
  ["map/phong-ban/chi-huy.md", "Không tin chữ \"xong\"", "luật trung thực: verify bằng máy, không tin lời worker"],
  ["map/phong-ban/dsh-tho.md", "Không tự mở rộng `write_scope`", "thợ tự nới phạm vi là mất kiểm soát; chỉ huy cấp lại"],
  ["map/phong-ban/dsh-tho.md", "Cấm: cào API nội bộ TikTok", "vi phạm ToS và vùng cấm dữ liệu"],
  ["map/du-lieu/o-dia-va-don-dep.md", "Không bao giờ tự xoá", "xoá master/footage/RM là không lùi được"],
  ["map/kenh/kiem-tien-nen-tang.md", "Không mua sub hay view", "chính sách nền tảng: mua view là mất kênh"],
  ["map/cong-cu/dang-bai-youtube.md", "Không tên ngân hàng", "bản tóm tắt luật YMYL trong ghi chú đăng bài; nguồn là map/luat/ngan-hang-ymyl.md"],
  ["map/kenh/dinh-vi.md", "Không đặt `kimminso.com`", "tách kênh nội dung khỏi hạ tầng sản phẩm"],
  ["map/kenh/nhan-dien.md", "Không làm ảnh mặt bằng AI", "kênh dùng mặt thật; ảnh AI mặt người là mất tin"],
  ["map/kenh/nhan-dien.md", "Link về YouTube. Không gắn", "tách kênh nội dung khỏi hạ tầng sản phẩm"],
  ["map/quy-trinh/chuan-harness.md", "Không lưu: khoá, token", "ký ức ECC là nơi dễ rò bí mật nhất"],
  ["map/quy-trinh/mo-phien-tang-2.md", "Không đụng [[vung-cam]]", "phiên tầng 2 không có quyền đọc vùng cấm"],
  ["map/quy-trinh/mo-phien-tang-2.md", "Không bật goal auto-continuation", "bài học 27/10: 30 vòng auto đốt gần hết tiền"],
  ["map/quy-trinh/giao-viec-dsh.md", "Cấm: goal auto-continuation", "luật chi phí 27/10; việc dưới 10 phút mới được"],
];

// Dòng bắt đầu bằng chữ phủ định nhưng KHÔNG phải lệnh cấm: câu mô tả hoặc luật có điều kiện
// tự thân. Khai báo để bộ dò không réo mãi; mỗi mục phải có lý do.
const KHONG_PHAI_LENH = [
  ["map/00-bat-dau.md", "**Không chắc**", "luật có điều kiện tự thân: không chắc thì dừng và hỏi, không phải lệnh cấm"],
  ["map/phong-ban/truc-ca.md", "Không có kế hoạch ngày", "luật có điều kiện: không có kế hoạch thì dùng kế hoạch cũ"],
  ["map/cong-cu/trend.md", "Không đăng nhập chỉ xem được", "mô tả giới hạn của công cụ, không phải lệnh"],
  ["map/phong-ban/dsh-tho.md", "Không hợp: quyết định chiến lược", "mô tả loại việc không hợp với thợ, không phải lệnh"],
];

const BAN = /\b(CẤM|Cấm|Không|KHÔNG|Đừng)\b/;

function docFile(file) {
  return fs.readFileSync(file, "utf8").split("\n");
}

// Trả về danh sách dòng cấm theo định nghĩa hẹp.
function timDongCam(lines) {
  const out = [];
  lines.forEach((l, i) => {
    const t = l.trim();
    if (!t.startsWith("- ")) return;
    if (!BAN.test(t.slice(2, 24))) return;
    out.push({ n: i + 1, text: t });
  });
  return out;
}

// Tự kiểm: định nghĩa phải bắt được dòng cấm thật và phải không khớp cửa trên dòng không có cửa.
function tuKiem() {
  const giaCam = "- Không được làm điều này vì nó hỏng hẳn mọi thứ trong hệ thống.";
  const giaCua = "- Không được làm điều này, trừ khi anh duyệt rõ trong tin nhắn.";
  const batCam = giaCam.trim().startsWith("- ") && BAN.test(giaCam.trim().slice(2, 24));
  const batCua = giaCua.trim().startsWith("- ") && BAN.test(giaCua.trim().slice(2, 24));
  if (!batCam) {
    console.error("LỖI: định nghĩa không bắt được dòng cấm giả, bộ kiểm vô dụng.");
    return "khong-bat-duoc-cam";
  }
  if (DOOR.test(giaCam)) {
    console.error("LỖI: cửa khớp sai trên dòng không có cửa, bộ kiểm vô dụng.");
    return "cua-khop-sai";
  }
  if (!batCua || !DOOR.test(giaCua)) {
    console.error("LỖI: không nhận ra cửa ở dòng có cửa, bộ kiểm vô dụng.");
    return "khong-nhan-ra-cua";
  }
  return null;
}

function main(argv) {
  let files = null; // null = AGENTS.md; mảng = danh sách chạy --all
  let motFile = path.join(WS, "AGENTS.md");
  let root = WS;
  let all = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--file") {
      motFile = path.resolve(argv[++i] || "");
      all = false;
    } else if (argv[i] === "--all") {
      all = true;
    } else if (argv[i] === "--root") {
      root = path.resolve(argv[++i] || "");
    } else if (argv[i] === "-h" || argv[i] === "--help") {
      console.log("node tools/night/checks/check-door-coverage.mjs [--all | --file <path>] [--root <dir>]");
      return 0;
    } else {
      console.error(`tham số lạ: ${argv[i]}`);
      return 2;
    }
  }

  const loiTuKiem = tuKiem();
  if (loiTuKiem) return 2;

  if (all) {
    files = beMatLuat(root);
    if (files.length === 0) {
      console.error(`không thấy file luật nào dưới ${root}`);
      return 2;
    }
  } else {
    if (!fs.existsSync(motFile)) {
      console.error(`không thấy file: ${motFile}`);
      return 2;
    }
    files = [motFile];
  }

  let tongCam = 0;
  let tongThieu = 0;
  const pham = [];
  const cua = []; // dòng cấm đã có cửa
  const mien = []; // dòng cấm được miễn có khai báo
  const daDung = new Set(); // khai báo nào đã khớp ít nhất một dòng

  for (const file of files) {
    const lines = docFile(file);
    const cam = timDongCam(lines);
    if (cam.length === 0) continue;
    const ten = path.relative(root, file) || path.basename(file);
    const caFile = TUYET_DOI_CA_FILE.find(([f]) => f === ten);
    if (caFile) daDung.add(`file:${ten}`);
    for (const c of cam) {
      tongCam += 1;
      if (DOOR.test(c.text)) {
        cua.push(c);
        continue;
      }
      // Miễn hợp lệ: cả file tuyệt đối, hoặc dòng khớp khai báo cứng, hoặc không phải lệnh cấm.
      if (caFile) {
        mien.push({ ...c, file: ten, lyDo: caFile[1] });
        continue;
      }
      const hard = HARD_GUARDRAILS.find(
        ([f, mau]) => f === ten && c.text.includes(mau)
      );
      if (hard) {
        daDung.add(`hard:${ten}:${hard[1]}`);
        mien.push({ ...c, file: ten, lyDo: hard[2] });
        continue;
      }
      const khong = KHONG_PHAI_LENH.find(
        ([f, mau]) => f === ten && c.text.includes(mau)
      );
      if (khong) {
        daDung.add(`khong:${ten}:${khong[1]}`);
        continue;
      }
      tongThieu += 1;
      pham.push(`${ten}:${c.n}  ${c.text.slice(2, 96)}`);
    }
    if (all) console.log(`${ten}: ${cam.length} dòng cấm, thiếu cửa ${cam.filter((c) => !DOOR.test(c.text)).length}`);
  }

  if (tongThieu === 0) {
    // Khai báo chết = miễn nhiễm tích tụ, bộ kiểm dần thành hình thức. Phải réo.
    const chet = [];
    for (const [f] of TUYET_DOI_CA_FILE) if (!daDung.has(`file:${f}`)) chet.push(`file ${f}`);
    for (const [f, mau] of HARD_GUARDRAILS) {
      if (!daDung.has(`hard:${f}:${mau}`)) chet.push(`hard ${f} :: ${mau}`);
    }
    for (const [f, mau] of KHONG_PHAI_LENH) {
      if (!daDung.has(`khong:${f}:${mau}`)) chet.push(`khong ${f} :: ${mau}`);
    }
    if (chet.length) {
      console.log("\nCẢNH BÁO khai báo cứng chết (không khớp dòng nào):");
      for (const c of chet) console.log(`  ${c}`);
    }
  }

  if (all) {
    if (mien.length) {
      console.log(`\nMiễn có khai báo (${mien.length} dòng):`);
      const theoFile = new Map();
      for (const m of mien) {
        if (!theoFile.has(m.file)) theoFile.set(m.file, []);
        theoFile.get(m.file).push(m);
      }
      for (const [f, ds] of theoFile) console.log(`  ${f}: ${ds.length}, ${ds[0].lyDo}`);
    }
    if (pham.length) {
      console.log(`\nDòng cấm thiếu cửa (${pham.length}):`);
      for (const p of pham) console.log(`  FAIL ${p}`);
    }
  } else {
    for (const c of camLines(files[0])) {
      const ok = DOOR.test(c.text);
      console.log(`${ok ? "PASS" : "FAIL"} L${c.n}: ${c.text.slice(0, 96)}`);
    }
  }

  console.log(
    `\ndòng cấm: ${tongCam} | có cửa: ${cua.length} | miễn có khai báo: ${mien.length} | thiếu cửa: ${tongThieu}`
  );
  const pass = tongCam > 0 && tongThieu === 0;
  console.log(`KẾT LUẬN: ${pass ? "PASS" : "FAIL"}`);
  return pass ? 0 : 1;
}

function camLines(file) {
  return timDongCam(docFile(file));
}

// Danh sách bề mặt luật: AGENTS.md (nếu có) + mọi .md dưới map/.
// Sắp xếp để kết quả ổn định giữa các lần chạy.
function beMatLuat(root) {
  const out = [];
  const agents = path.join(root, "AGENTS.md");
  if (fs.existsSync(agents)) out.push(agents);
  const mapDir = path.join(root, MAP_DIR);
  const walk = (dir) => {
    let names = [];
    try {
      names = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of names) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".md")) out.push(p);
    }
  };
  walk(mapDir);
  return out.sort();
}

// KHÔNG dùng process.exit(): output lớn qua pipe bị cắt cụt trước khi flush.
// Gán exitCode để Node tự đóng stdout. (Cùng lỗi đã gặp ở check-rule-coverage --json.)
process.exitCode = main(process.argv.slice(2));

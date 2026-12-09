#!/usr/bin/env node
// scan.mjs: quét repo system_prompts_leaks để rút luật, TÁI LẬP ĐƯỢC.
//
//   node tools/ref-scan/scan.mjs --topics
//   node tools/ref-scan/scan.mjs --topic rules
//   node tools/ref-scan/scan.mjs --topic rules --json
//   node tools/ref-scan/scan.mjs --topic skills --vendors Anthropic
//   node tools/ref-scan/scan.mjs --topic tools --root <thư-mục-khác>
//
// Vì sao có công cụ này: báo cáo 29/11 ghi "quét 14 mẫu" nhưng không có script nào trong
// git. Chạy lại bằng Python ra số khác hẳn (6.093 thành 1.719, 5.358 thành 13.736). Không
// có script thì không ai kiểm được số, và số đã sai hai lần liền.
//
// Nguyên tắc:
//   - Mặc định CHỈ 3 hãng: Anthropic, OpenAI, Google. Anh Long chốt 29/11.
//   - Sắp xếp file trước khi đọc, để hai lần chạy ra y hệt.
//   - Mỗi phát hiện kèm `file:dòng` để người đọc mở ra kiểm, không tin con số trần.
//   - In cả "số dòng khớp" và "số file khớp": một mẫu lặp 500 lần trong 1 file khác hẳn
//     500 file, gộp làm một là tự lừa.
//
// Exit: 0 xong · 2 sai tham số / không thấy repo / topic lạ.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";

// Dùng fileURLToPath, KHÔNG dùng .pathname: tên thư mục có dấu cách sẽ thành %20.
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..");
const ROOT_MAC_DINH = path.join(WS, "tmp", "ref", "system_prompts_leaks");

// Ba hãng anh Long chốt. Hãng khác trong repo (Cursor, DeepSeek, Meta...) bị bỏ qua có ý thức.
const VENDORS_MAC_DINH = ["Anthropic", "OpenAI", "Google"];

// Chủ đề = một cách đọc repo, không phải một từ khoá rời. Mỗi chủ đề nêu rõ nó tìm gì.
const TOPICS = {
  rules: {
    moTa: "Dòng ra lệnh trong prompt: cấm, bắt buộc, điều kiện cho phép.",
    mau: [
      ["cam-tuyet-doi", /\b(NEVER|DO NOT|Don't|must not|never)\b/i],
      ["bat-buoc", /\b(You must|MUST|Always)\b/i],
      ["dieu-kien", /\b(only when|unless|except when|only if)\b/i],
      ["kiem-chung", /\b(verify|evidence|confirm before|double-check)\b/i],
      ["chong-bia", /\b(invent|fabricate|make up|guess)\b/i],
      ["nhan-loi", /\b(apolog|self-critic|acknowledg|correct(?:ion)?)\b/i],
    ],
  },
  skills: {
    moTa: "Cấu trúc SKILL.md: frontmatter, trường bắt buộc, độ dài description.",
    mau: [
      ["frontmatter", /^---\s*$/],
      ["truong-name", /^name:\s*\S/],
      ["truong-description", /^description:\s*\S|^description:\s*[|>]/],
      ["truong-when-to-use", /^when_to_use:/],
      ["truong-allowed-tools", /^allowed-tools:|^allowed_tools:/],
      ["truong-disable-invocation", /^disable-model-invocation:/],
      ["truong-license", /^license:/],
      ["truong-version", /^version:/],
    ],
  },
  tools: {
    moTa: "Cách mô tả tool và tham số: tên, mô tả, khi nào dùng, khi nào không.",
    mau: [
      ["ten-tool", /"name"\s*:\s*"[a-z_]+"|^\s*- name:\s*\w+/i],
      ["mo-ta-tham-so", /"description"\s*:/],
      ["khi-nao-dung", /\b(Use this (?:tool )?when|Use when|Call this when)\b/i],
      ["khi-nao-khong", /\b(Do not use|Don't use|Not for|never call)\b/i],
      ["bat-buoc-tham-so", /"required"\s*:/],
      ["kieu-tham-so", /"type"\s*:\s*"(?:string|number|boolean|array|object)"/],
    ],
  },
  injection: {
    moTa: "Cách chặn nội dung lạ chen lệnh: dữ liệu ngoài, tool output, file, web.",
    mau: [
      ["coi-la-du-lieu", /\b(untrusted|treat .{0,30}as data|not instructions|data, not)\b/i],
      ["chen-lenh", /\b(prompt injection|injected|inject)\b/i],
      ["tu-choi-lenh-trong-du-lieu", /\b(ignore (?:any )?instructions? (?:in|from|found))\b/i],
      ["canh-bao-nguoi-dung", /\b(flag|report|tell the user|surface)\b.{0,40}\b(inject|suspicious|untrusted)\b/i],
      ["khong-tiet-lo-prompt", /\b(system prompt|do not reveal|never reveal|don't reveal)\b/i],
      ["gioi-han-quyen", /\b(least privilege|only .{0,20}permission|escalat)\b/i],
    ],
  },
};

function lietKeMd(dir, out = []) {
  let names = [];
  try {
    names = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of names.sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) lietKeMd(p, out);
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

function quet(root, vendors, topic) {
  const dinh = TOPICS[topic];
  const phatHien = [];
  const theoHang = new Map();
  const theoMau = new Map();

  for (const vendor of vendors) {
    const dir = path.join(root, vendor);
    if (!fs.existsSync(dir)) continue;
    const files = lietKeMd(dir).sort();
    let soFile = 0;
    const demFileTheoMau = new Map();

    for (const file of files) {
      let text = "";
      try {
        text = fs.readFileSync(file, "utf8");
      } catch {
        continue;
      }
      soFile += 1;
      const lines = text.split("\n");
      const rel = path.relative(root, file);
      const mauDaGap = new Set();
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        for (const [ten, rx] of dinh.mau) {
          if (!rx.test(l)) continue;
          mauDaGap.add(ten);
          phatHien.push({ vendor, file: rel, dong: i + 1, mau: ten, text: l.trim().slice(0, 200) });
        }
      }
      for (const ten of mauDaGap) {
        demFileTheoMau.set(ten, (demFileTheoMau.get(ten) || 0) + 1);
      }
    }

    theoHang.set(vendor, { file: soFile, dong: phatHien.filter((p) => p.vendor === vendor).length });
    for (const [ten, n] of demFileTheoMau) {
      if (!theoMau.has(ten)) theoMau.set(ten, {});
      theoMau.get(ten)[vendor] = n;
    }
  }

  // Sắp xếp phát hiện để hai lần chạy ra y hệt và để đọc dễ.
  phatHien.sort((a, b) => (a.file === b.file ? a.dong - b.dong : a.file.localeCompare(b.file)));

  return { root, topic, vendors, phatHien, theoHang, theoMau };
}

function inThuong(kq) {
  const { root, topic, vendors, phatHien, theoHang, theoMau } = kq;
  console.log(`repo   : ${root}`);
  console.log(`chủ đề : ${topic}: ${TOPICS[topic].moTa}`);
  console.log(`hãng   : ${vendors.join(", ")}`);
  console.log("");

  console.log("Theo hãng:");
  for (const v of vendors) {
    const h = theoHang.get(v);
    if (!h) {
      console.log(`  ${v.padEnd(10)} (không thấy thư mục)`);
      continue;
    }
    console.log(`  ${v.padEnd(10)} ${h.file} file .md, ${phatHien.filter((p) => p.vendor === v).length} dòng khớp`);
  }

  console.log("");
  console.log("Theo mẫu (số FILE khớp / hãng, đếm dòng riêng ở dưới):");
  for (const [ten] of TOPICS[topic].mau) {
    const row = theoMau.get(ten) || {};
    const tongFile = vendors.reduce((s, v) => s + (row[v] || 0), 0);
    if (!tongFile) continue;
    const dong = phatHien.filter((p) => p.mau === ten).length;
    const chiTiet = vendors.filter((v) => row[v]).map((v) => `${v[0]}${v.slice(1, 3).toLowerCase()}:${row[v]}`).join(" ");
    console.log(`  ${ten.padEnd(26)} ${String(tongFile).padStart(4)} file  ${String(dong).padStart(6)} dòng  ${chiTiet}`);
  }

  console.log("");
  console.log(`Tổng: ${phatHien.length} dòng khớp`);
  const canhBao = phatHien.filter(
    (p) => p.mau === "chen-lenh" || p.mau === "coi-la-du-lieu" || p.mau === "tu-choi-lenh-trong-du-lieu"
  );
  if (canhBao.length) {
    console.log("");
    console.log(`Ví dụ ${Math.min(5, canhBao.length)} dòng chặn prompt injection (mở ra kiểm):`);
    for (const p of canhBao.slice(0, 5)) console.log(`  ${p.file}:${p.dong}  ${p.text.slice(0, 110)}`);
  }
}

function main(argv) {
  let root = ROOT_MAC_DINH;
  let vendors = VENDORS_MAC_DINH;
  let topic = null;
  let json = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") root = path.resolve(argv[++i] || "");
    else if (a === "--vendors") {
      const ds = String(argv[++i] || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!ds.length) {
        console.error("--vendors cần danh sách, ví dụ Anthropic,OpenAI,Google");
        return 2;
      }
      const la = ds.filter((v) => !VENDORS_MAC_DINH.includes(v));
      if (la.length) {
        console.error(
          `chỉ nhận 3 hãng đã chốt (${VENDORS_MAC_DINH.join(", ")}); không nhận: ${la.join(", ")}`
        );
        return 2;
      }
      vendors = ds;
    } else if (a === "--topic") topic = argv[++i];
    else if (a === "--json") json = true;
    else if (a === "--topics") {
      for (const [ten, t] of Object.entries(TOPICS)) {
        const mau = t.mau.map(([m]) => m).join(", ");
        console.log(`${ten.padEnd(12)} ${t.moTa}`);
        console.log(`${"".padEnd(12)} mẫu: ${mau}`);
      }
      return 0;
    } else if (a === "-h" || a === "--help") {
      console.log(
        [
          "node tools/ref-scan/scan.mjs --topic <tên> [--json]",
          `  --topic     một trong: ${Object.keys(TOPICS).join(", ")}`,
          `  --vendors   chỉ 3 hãng đã chốt: ${VENDORS_MAC_DINH.join(",")}`,
          `  --root      mặc định ${ROOT_MAC_DINH}`,
          "  --topics    liệt kê chủ đề và mẫu",
          "  --json      xuất JSON (mỗi phát hiện có file + dòng)",
        ].join("\n")
      );
      return 0;
    } else {
      console.error(`tham số lạ: ${a}`);
      return 2;
    }
  }

  if (!topic) {
    console.error(`thiếu --topic. Chủ đề có: ${Object.keys(TOPICS).join(", ")}`);
    return 2;
  }
  if (!TOPICS[topic]) {
    console.error(`topic lạ: ${topic}. Chủ đề có: ${Object.keys(TOPICS).join(", ")}`);
    return 2;
  }
  if (!fs.existsSync(root)) {
    console.error(`không thấy repo: ${root}`);
    return 2;
  }

  const kq = quet(root, vendors, topic);
  if (json) {
    console.log(
      JSON.stringify(
        {
          root: kq.root,
          topic: kq.topic,
          vendors: kq.vendors,
          tongDongKhop: kq.phatHien.length,
          theoHang: Object.fromEntries(kq.theoHang),
          theoMau: Object.fromEntries(kq.theoMau),
          phatHien: kq.phatHien,
        },
        null,
        1
      )
    );
  } else {
    inThuong(kq);
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));

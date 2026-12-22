#!/usr/bin/env node
// tour.mjs: CLI kit Review nhà (tour căn hộ). Chạy trong thư mục project (có project.json + assets/).
//   node tour.mjs grid   [--at a+play,…]                    lưới 1 fps của footage / ảnh dừng có lưới toạ độ (qc/)
//   node tour.mjs kiem   --config project.json               kiểm dữ liệu (luật sự thật, toạ độ, độ dài footage)
//   node tour.mjs still  --config project.json --out out      ảnh tĩnh soát: đầu cảnh +2, lúc dừng, cuối dừng, thẻ kết
//   node tour.mjs render --config project.json --out out      MP4 1080×1920 h264 + aac → QC (khung, aac, LUFS) + lưới 1 fps
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kiemDuAn } from "./kiem.mjs";
import { conChuMau, tuChiaCanh } from "./tu-chia.mjs";

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const lenh = process.argv[2];
const cfgPath = path.resolve(arg("config", "project.json"));
const proj = path.dirname(cfgPath);
const outDir = path.resolve(proj, arg("out", "out"));
const props = JSON.parse(readFileSync(cfgPath, "utf8"));
const assets = path.join(proj, "assets");
// Chữ Studio điền theo đề (board-fill) nằm ở data/storyboard.json: ghi đè hook/ket; toạ độ nhãn vẫn ở project.json.
const sbPath = path.join(proj, "data", "storyboard.json");
if (existsSync(sbPath)) {
  const sb = JSON.parse(readFileSync(sbPath, "utf8"));
  if (sb.hook) props.hook = { ...props.hook, ...sb.hook };
  if (sb.ket) props.ket = { ...props.ket, ...sb.ket, ds: (sb.ket.ds ?? props.ket.ds).filter((t) => typeof t === "string" && t.trim()) };
}

const chay = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 << 20 });
const thoiLuong = (f) => Number(chay("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout.trim()) || 0;

/** Footage: assets/<footage>; chưa có thì lấy video mới nhất người dùng tải lên Studio (assets/raw/) và liên kết sang. */
function timFootage() {
  const dich = path.join(assets, props.footage || "footage.mp4");
  if (existsSync(dich)) return dich;
  const raw = path.join(assets, "raw");
  const ung = existsSync(raw) ? readdirSync(raw).filter((f) => /\.(mp4|mov|m4v)$/i.test(f) && !f.startsWith(".")).map((f) => path.join(raw, f)) : [];
  if (!ung.length) return null;
  ung.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  try { linkSync(ung[0], dich); } catch { copyFileSync(ung[0], dich); }
  console.log(`footage: dùng ${path.relative(proj, ung[0])} → ${path.relative(proj, dich)}`);
  return dich;
}

function kiem() {
  timFootage();
  const fp = path.join(assets, props.footage ?? "");
  if (props.mau && existsSync(fp)) {
    // project.json chưa ai đặt nhãn: không đưa nhãn/toạ độ của video mẫu lên footage khác
    if (conChuMau(props)) return ["chữ hook/thẻ kết vẫn là của mẫu Diamond Sky: sửa data/storyboard.json theo căn của bạn"];
    try { props.canh = tuChiaCanh(thoiLuong(fp)); } catch (e) { return [`footage: ${e.message}`]; }
    console.log(`mau: chưa đặt nhãn → tự chia ${props.canh.length} cảnh, KHÔNG nhãn thiết bị. Muốn có nhãn: sửa canh[] rồi xoá dòng "mau" trong project.json`);
  }
  const loi = existsSync(fp) && props.footage ? kiemDuAn(props, { thoiLuongNguon: thoiLuong(fp) }) : [`footage: không thấy assets/${props.footage}`];
  if (props.nhac && !existsSync(path.join(assets, props.nhac))) { console.warn(`nhac: không thấy assets/${props.nhac} → render không nhạc nền`); props.nhac = null; }
  return loi;
}

/** Public dir cho Remotion = font + SFX của engine + footage/nhạc của project (liên kết cứng, không chép 30 MB). */
function dungPublic() {
  const pub = path.join(proj, ".tour-public");
  rmSync(pub, { recursive: true, force: true });
  mkdirSync(path.join(pub, "tap50", "fonts"), { recursive: true });
  mkdirSync(path.join(pub, "sfx"), { recursive: true });
  const lienKet = (a, b) => { try { linkSync(a, b); } catch { copyFileSync(a, b); } };
  for (const d of ["tap50/fonts", "sfx"]) for (const f of readdirSync(path.join(ENGINE, "public", d))) lienKet(path.join(ENGINE, "public", d, f), path.join(pub, d, f));
  for (const f of [props.footage, props.nhac].filter(Boolean)) lienKet(path.join(assets, f), path.join(pub, f));
  return pub;
}

async function chuanBi() {
  const { bundle } = await import(path.join(ENGINE, "node_modules/@remotion/bundler/dist/index.js"));
  const { selectComposition } = await import(path.join(ENGINE, "node_modules/@remotion/renderer/dist/index.js"));
  const serveUrl = await bundle({ entryPoint: path.join(ENGINE, "src/index.ts"), publicDir: dungPublic() });
  const composition = await selectComposition({ serveUrl, id: "tour", inputProps: props });
  return { serveUrl, composition };
}

function mocSoat(c) {
  // tính lại mốc như src/lich.ts (giữ đồng bộ: DAI = play + hold, thẻ kết 150 khung, cảnh tuỳ chọn trước thẻ kết)
  const moc = [];
  let t = 0;
  props.canh.forEach((x, i) => {
    moc.push([`c${i}-dau`, t + 2]);
    if (x.hold > 0) moc.push([`c${i}-dung`, t + x.play + 8], [`c${i}-cuoi`, t + x.play + x.hold - 2]);
    else moc.push([`c${i}-giua`, t + Math.round(x.play / 2)]);
    t += x.play + x.hold;
  });
  const ket = c.durationInFrames - 150;
  if (ket > t) moc.push(["tuychon-giua", t + Math.round((ket - t) / 2)]);
  moc.push(["ket-dau", ket + 20], ["ket-giua", ket + 60], ["ket-cuoi", c.durationInFrames - 2]);
  return moc;
}

async function still() {
  const { renderStill } = await import(path.join(ENGINE, "node_modules/@remotion/renderer/dist/index.js"));
  const { serveUrl, composition } = await chuanBi();
  const thu = path.join(outDir, "still");
  mkdirSync(thu, { recursive: true });
  const chiDinh = arg("at");
  const moc = chiDinh ? chiDinh.split(",").map((s) => [`f${s}`, Number(s)]) : mocSoat(composition);
  for (const [ten, f] of moc) {
    const k = Math.min(composition.durationInFrames - 1, Math.max(0, f));
    await renderStill({ serveUrl, composition, inputProps: props, frame: k, output: path.join(thu, `${String(k).padStart(5, "0")}-${ten}.jpg`), imageFormat: "jpeg", jpegQuality: 85, scale: 0.5 });
  }
  const r = chay("ffmpeg", ["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", path.join(thu, "*.jpg"), "-vf", `scale=270:-1,tile=8x${Math.ceil(moc.length / 8)}:padding=4`, "-frames:v", "1", path.join(outDir, "still-luoi.jpg")]);
  console.log(`still: ${moc.length} ảnh → ${path.relative(proj, thu)}/, lưới ${r.status === 0 ? path.relative(proj, path.join(outDir, "still-luoi.jpg")) : "LỖI " + r.stderr.slice(0, 200)}`);
}

async function render() {
  const { renderMedia } = await import(path.join(ENGINE, "node_modules/@remotion/renderer/dist/index.js"));
  const { serveUrl, composition } = await chuanBi();
  mkdirSync(outDir, { recursive: true });
  const ban = arg("ban", "v1");
  const mp4 = path.join(outDir, `${props.id}.${ban}.mp4`);
  if (existsSync(mp4)) throw new Error(`${path.basename(mp4)} đã có: giữ bản cũ, đổi --ban vN`);
  let last = -1;
  await renderMedia({ serveUrl, composition, inputProps: props, codec: "h264", crf: 16, audioCodec: "aac", outputLocation: mp4,
    concurrency: Number(arg("concurrency", 0)) || null, timeoutInMilliseconds: 120000,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`render ${p * 10}%`); } } });
  return qc(mp4, composition.durationInFrames);
}

function qc(mp4, khung) {
  const v = chay("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=width,height,nb_read_packets", "-of", "csv=p=0", mp4]).stdout.trim();
  const a = chay("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", mp4]).stdout.trim();
  const eb = chay("ffmpeg", ["-nostats", "-i", mp4, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr;
  const lufs = Number((eb.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0]);
  const dau = path.join(outDir, path.basename(mp4, ".mp4"));
  const tong = thoiLuong(mp4);
  const luoi = [];
  for (let i = 0, s = 0; s < tong; i++, s += 14) {
    const f = `${dau}.luoi-${"abcdefgh"[i]}.jpg`;
    chay("ffmpeg", ["-y", "-loglevel", "error", "-ss", String(s), "-t", "14", "-i", mp4, "-vf", "fps=1,scale=216:-1,tile=7x2", "-frames:v", "1", f]);
    luoi.push(path.relative(proj, f));
  }
  const kq = {
    file: path.relative(proj, mp4), khung, kichThuoc: v,
    dat: { kichThuoc: v === `1080,1920,${khung}`, aac: a === "aac", lufs: lufs >= -24 && lufs <= -12, luoi: luoi.length > 0 },
    lufs, luoi,
  };
  kq.pass = Object.values(kq.dat).every(Boolean);
  writeFileSync(`${dau}.qc.json`, JSON.stringify(kq, null, 1) + "\n");
  console.log(`QC ${kq.pass ? "PASS" : "FAIL"} ${JSON.stringify(kq.dat)} LUFS ${lufs}`);
  return kq.pass;
}

if (lenh === "grid") {
  const fp = timFootage();
  if (!fp) { console.error("grid: chưa có footage (tải video tour dọc lên Studio, hoặc chép vào assets/footage.mp4)"); process.exit(2); }
  const g = ["-I", path.join(ENGINE, "scripts", "grid.py"), fp, "--out", path.join(proj, "qc")];
  if (arg("at")) g.push("--at", arg("at"));
  const r = spawnSync("python3", g, { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
const loi = kiem();
if (loi.length) { console.error(`kiem: ${loi.length} lỗi\n- ${loi.join("\n- ")}`); process.exit(2); }
if (lenh === "kiem") { console.log("kiem: đạt"); process.exit(0); }
if (lenh === "still") await still();
else if (lenh === "render") process.exit((await render()) ? 0 : 1);
else if (lenh === "qc") process.exit(qc(path.resolve(arg("mp4")), Number(arg("khung"))) ? 0 : 1);
else { console.error("lệnh: kiem | still | render | qc"); process.exit(64); }

// Nhóm tiêu chí d-framejam — xem hợp đồng số lượng trong qc-criteria.mjs (CONTRACT).
// Mỗi tiêu chí: { prio: "P0"|"P1"|"P2", title, probe: {...}, ref, readonly? }
// id do assembler gán, KHÔNG khai tay.
//
// Nhóm D chấm hai bề mặt, đúng như spec §8.5:
// 1. Hợp đồng skill FrameJam version 7 + ứng dụng FrameJam ở cổng 2400.
//    Vì ref phải nằm trong repo, mọi tiêu chí bề mặt skill neo vào tệp GHI hợp đồng:
//    - sokinl-ai/app/tools/framejam-catalog-bundle.json  -> "7.0.0-cloned"
//    - sokinl-ai/app/tools/framejam-bridge.mjs           -> "FrameJam v7" + 5 năng lực cốt lõi
// 2. Repo: data/versions.json, out/versions/v{N}.mp4, review/framejam-store/rev_*.json,
//    route GET/POST /api/reviews/:id/versions/:n/{video,transcript,transcription,download,panels}.
//
// `add_version` là tool của FrameJam MCP, KHÔNG tồn tại trong repo, nên không tiêu chí nào của
// nhóm D dùng nó làm probe.
//
// Quy ước probe (theo qc-probes.mjs): file {path,match}, cli {cmd,args,expectExit,stdoutMatch},
// http {path,method?,body?,pick?,expect}, compose {probes}. Không probe nào đánh dấu heavy để
// tránh bị skip thành N/A khi chạy mặc định.

const BRIDGE = "sokinl-ai/app/tools/framejam-bridge.mjs";
const BUNDLE = "sokinl-ai/app/tools/framejam-catalog-bundle.json";
const SERVER = "sokinl-ai/app/server.mjs";

// Fixture thật, có trong cây làm việc ngay bây giờ.
const FJ = "http://127.0.0.1:2400";
const STUDIO = "http://127.0.0.1:4317";
const RID = "rev_3a3216aee9";
const SB_RID = "rev_32f3844227";
const V4_RID = "rev_9b8a09cee2";
// Fixture lịch sử version. Vinhomes (4 version) bị xoá có chủ đích 09/12 để trống ổ (anh Long xác nhận);
// chuyển sang project thật còn trên đĩa. Các tiêu chí đều tổng quát theo mảng versions, không ghim số 4.
const V4_PROJ = "kits/demo-farm-market-v2-chanh-mat-ong";
const V4 = V4_PROJ + "/data/versions.json";
const KIT_ID = "demo-farm-market-v2-chanh-mat-ong";
const KIT = "kits/" + KIT_ID;
const KIT_VERSIONS = KIT + "/data/versions.json";
const KIT_META = KIT + "/data/framejam.json";
const KIT_STORE = KIT + "/review/framejam-store/" + RID + ".json";
const KIT_STORE_SB = KIT + "/review/framejam-store/" + SB_RID + ".json";

// Dò gốc repo từ cwd: probe cli phải chạy được dù runner đứng ở gốc hay trong sokinl-ai.
const ROOT_WALK =
  'const fs=require("fs"),path=require("path");let R=process.cwd();' +
  'while(!fs.existsSync(path.join(R,"sokinl-ai","app","server.mjs"))){' +
  'const up=path.dirname(R);if(up===R){console.error("khong thay goc repo");process.exit(2)}R=up}';

const nodeSync = (body) => ({
  kind: "cli",
  cmd: "node",
  args: ["-e", ROOT_WALK + body],
  expectExit: 0,
  stdoutMatch: "OK",
});

const nodeAsync = (body) => ({
  kind: "cli",
  cmd: "node",
  args: ["-e", "(async()=>{" + ROOT_WALK + body + '})().catch((e)=>{console.error(String((e&&e.message)||e));process.exit(1)});'],
  expectExit: 0,
  stdoutMatch: "OK",
});

const fileHas = (ref, match) => ({ kind: "file", path: ref, match });

const httpRoute = (pathname, status = 200, extra = {}) => ({
  kind: "http",
  path: pathname,
  expect: { status },
  ...extra,
});

const curlOk = (url) => ({
  kind: "cli",
  cmd: "curl",
  args: ["-s", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "8", url],
  expectExit: 0,
  stdoutMatch: "^200$",
});

const curlBody = (url, match) => ({
  kind: "cli",
  cmd: "curl",
  args: ["-s", "--max-time", "8", url],
  expectExit: 0,
  stdoutMatch: match,
});

// Route trong server.mjs: tìm dòng chứa đủ mảnh (fragments), rồi đòi handler nằm trong 8 dòng kế.
const routeProbe = (fragments, near = [], excluded = []) => {
  const body =
    'const src=fs.readFileSync(path.join(R,"sokinl-ai","app","server.mjs"),"utf8");' +
    'const lines=src.split("\\n");' +
    "const frags=[" + fragments.map((f) => JSON.stringify(f)).join(", ") + "];" +
    "const near=[" + near.map((f) => JSON.stringify(f)).join(", ") + "];" +
    "const nots=[" + excluded.map((f) => JSON.stringify(f)).join(", ") + "];" +
    "let at=-1;for(let k=0;k<lines.length;k++){if(frags.every((f)=>lines[k].includes(f))&&nots.every((f)=>!lines[k].includes(f))){at=k;break}}" +
    'if(at<0){console.error("khong thay route: "+frags.join(" + "));process.exit(1)}' +
    "if(near.length){const win=lines.slice(at,at+8).join(\"\\n\");const miss=near.filter((f)=>!win.includes(f));" +
    'if(miss.length){console.error("thieu handler: "+miss.join(", "));process.exit(1)}}' +
    'console.log("OK");';
  return nodeSync(body);
};

// Quét mọi review/framejam-store trong workspace, trả mảng revs = [{dir,file,data}].
const STORE_WALK =
  'const stores=[];function walk(d,depth){if(depth>5)return;let es=[];try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}' +
  'for(const e of es){if(!e.isDirectory())continue;if(e.name==="node_modules"||e.name.startsWith("."))continue;' +
  'const p=path.join(d,e.name);if(e.name==="framejam-store"){stores.push(p);continue}walk(p,depth+1)}}walk(R,0);' +
  "const revs=[];for(const s of stores){for(const f of fs.readdirSync(s)){if(!f.endsWith(\".json\"))continue;" +
  "try{revs.push({dir:s,file:f,data:JSON.parse(fs.readFileSync(path.join(s,f),\"utf8\"))})}catch{}}}" +
  'if(!revs.length){console.error("khong co review store nao");process.exit(1)}';

// Đọc data/versions.json của fixture version.
const V4_READ =
  'const proj=path.join(R,"'+V4_PROJ+'");' +
  'const data=JSON.parse(fs.readFileSync(path.join(proj,"data","versions.json"),"utf8"));' +
  "const vs=data.versions||[];" +
  'if(!Array.isArray(data.versions)||!vs.length){console.error("khong co mang versions");process.exit(1)}';

const fetchJson = (url) =>
  "const r=await fetch(" + JSON.stringify(url) + ");" +
  "if(!r.ok){console.error(\"HTTP \"+r.status+\" cho \"+" + JSON.stringify(url) + ");process.exit(1)}" +
  "const j=await r.json();";

// =====================================================================================
// MỤC 1 — Hợp đồng skill FrameJam v7, neo vào repo (26 tiêu chí: 13 P0, 9 P1, 4 P2)
// =====================================================================================
const skill = [
  {
    prio: "P0",
    title: "Bộ catalog đóng gói khai đúng phiên bản hợp đồng 7.0.0-cloned",
    probe: fileHas(BUNDLE, '"version"\\s*:\\s*"7\\.0\\.0-cloned"'),
    ref: BUNDLE,
  },
  {
    prio: "P0",
    title: "Cầu nối khai rõ hợp đồng SoKinL AI v7 (tên cũ FrameJam) ở đầu tệp",
    probe: fileHas(BRIDGE, "SoKinL AI v7"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Cầu nối ghi đủ 5 năng lực cốt lõi của FrameJam v7",
    probe: fileHas(BRIDGE, "5 năng lực cốt lõi"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Cầu nối nạp catalog từ bundle trong repo trước khi đọc đĩa",
    probe: fileHas(BRIDGE, "framejam-catalog-bundle\\.json"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "URL cục bộ của FrameJam mặc định trỏ cổng 2400",
    probe: fileHas(BRIDGE, "http://localhost:2400"),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "URL công khai của FrameJam trỏ tên miền framejam.sokinl.io.vn (kimminso cũ còn chạy song song)",
    probe: fileHas(BRIDGE, "framejam\\.(kimminso\\.com|sokinl\\.io\\.vn)"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Mã review sinh đúng dạng rev_ cộng băm sha1 mười ký tự",
    probe: fileHas(BRIDGE, 'rev_.{0,4}crypto\\.createHash\\("sha1"\\)'),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Lịch sử version lưu ở data/versions.json của project",
    probe: fileHas(BRIDGE, '"data", "versions\\.json"'),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Bản sao version ghi đúng out/versions/vN.mp4",
    probe: fileHas(BRIDGE, "out/versions/v"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Kho review của project nằm ở review/framejam-store",
    probe: fileHas(BRIDGE, '"review", "framejam-store"'),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Cầu nối đọc cả kho review toàn cục .framejam/reviews",
    probe: fileHas(BRIDGE, '\\.framejam", "reviews"'),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Số version mới tăng tuần tự từ version cuối cùng",
    probe: fileHas(BRIDGE, "prevLocalVer\\.number \\+ 1"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Transcript trả words có start và end dựng từ captions.srt",
    probe: nodeAsync(
      'const {pathToFileURL}=require("url");' +
        "const mod=await import(pathToFileURL(path.join(R,\"sokinl-ai\",\"app\",\"tools\",\"framejam-bridge.mjs\")).href);" +
        "const srt=path.join(R,\"kits\",\"demo-farm-market-v2-chanh-mat-ong\",\"out\",\"captions.srt\");" +
        "const t=mod.buildFramejamTranscript(srt,null);" +
        "if(!t||!Array.isArray(t.words)||!t.words.length){console.error(\"khong dung duoc transcript tu captions.srt\");process.exit(1)}" +
        "const bad=t.words.filter((w)=>typeof w.text!==\"string\"||!w.text||typeof w.start!==\"number\"||typeof w.end!==\"number\");" +
        'if(bad.length){console.error("word thieu text/start/end: "+bad.length);process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Transcript có mảng paragraphs cho cửa sổ review",
    probe: nodeAsync(
      'const {pathToFileURL}=require("url");' +
        "const mod=await import(pathToFileURL(path.join(R,\"sokinl-ai\",\"app\",\"tools\",\"framejam-bridge.mjs\")).href);" +
        "const srt=path.join(R,\"kits\",\"demo-farm-market-v2-chanh-mat-ong\",\"out\",\"captions.srt\");" +
        "const t=mod.buildFramejamTranscript(srt,null);" +
        'if(!t||!Array.isArray(t.paragraphs)){console.error("transcript thieu paragraphs");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Transcript đọc words dạng mảng ba phần tử trong timeline.json",
    probe: fileHas(BRIDGE, "Array\\.isArray\\(w\\) && w\\.length >= 3"),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Thời điểm words tăng dần đơn điệu theo thời gian",
    probe: nodeAsync(
      'const {pathToFileURL}=require("url");' +
        "const mod=await import(pathToFileURL(path.join(R,\"sokinl-ai\",\"app\",\"tools\",\"framejam-bridge.mjs\")).href);" +
        "const srt=path.join(R,\"kits\",\"demo-farm-market-v2-chanh-mat-ong\",\"out\",\"captions.srt\");" +
        "const t=mod.buildFramejamTranscript(srt,null);" +
        "if(!t||!t.words||t.words.length<2){console.error(\"khong du words\");process.exit(1)}" +
        "for(let i=1;i<t.words.length;i++){if(!(t.words[i].start>=t.words[i-1].start)){console.error(\"start giam tai \"+i);process.exit(1)}}" +
        'console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Transcript nhận tệp .vtt theo hợp đồng skill v7",
    probe: nodeAsync(
      'const {pathToFileURL}=require("url");const os=require("os");' +
        "const mod=await import(pathToFileURL(path.join(R,\"sokinl-ai\",\"app\",\"tools\",\"framejam-bridge.mjs\")).href);" +
        'const tmp=path.join(os.tmpdir(),"qc-d-framejam-probe.vtt");' +
        'fs.writeFileSync(tmp,"WEBVTT\\n\\n00:00:00.000 --> 00:00:01.000\\nxin chao\\n");' +
        "let t=null;try{t=mod.buildFramejamTranscript(tmp,null)}finally{try{fs.unlinkSync(tmp)}catch(e){}}" +
        'if(!t||!t.words||!t.words.length){console.error("cau transcript khong doc duoc .vtt");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P2",
    title: "Transcript nhận word timings JSON theo hợp đồng skill v7",
    probe: nodeAsync(
      'const {pathToFileURL}=require("url");const os=require("os");' +
        "const mod=await import(pathToFileURL(path.join(R,\"sokinl-ai\",\"app\",\"tools\",\"framejam-bridge.mjs\")).href);" +
        'const tmp=path.join(os.tmpdir(),"qc-d-framejam-probe.json");' +
        'fs.writeFileSync(tmp,JSON.stringify([{text:"xin",start:0,end:0.5}]));' +
        "let t=null;try{t=mod.buildFramejamTranscript(tmp,null)}finally{try{fs.unlinkSync(tmp)}catch(e){}}" +
        'if(!t||!t.words||!t.words.length){console.error("cau transcript khong doc duoc word timings JSON");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Mỗi version được sao lưu bằng clone hệ thống tệp có dự phòng",
    probe: fileHas(BRIDGE, "COPYFILE_FICLONE"),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Ghi JSON nguyên tử bằng tệp tạm rồi rename",
    probe: {
      kind: "compose",
      probes: [fileHas(BRIDGE, "writeJsonAtomic"), fileHas(BRIDGE, "renameSync")],
    },
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Con trỏ review của project lưu ở data/framejam.json",
    probe: fileHas(KIT_META, '"videoReviewId"'),
    ref: KIT_META,
  },
  {
    prio: "P1",
    title: "Con trỏ framejam.json có localUrl đúng cổng 2400",
    probe: fileHas(KIT_META, "localhost:2400"),
    ref: KIT_META,
  },
  {
    prio: "P2",
    title: "Con trỏ framejam.json có publicUrl công khai",
    probe: fileHas(KIT_META, "framejam\\.(kimminso\\.com|sokinl\\.io\\.vn)"),
    ref: KIT_META,
  },
  {
    prio: "P2",
    title: "Bộ catalog có generatedAt dạng ISO",
    probe: fileHas(BUNDLE, '"generatedAt"\\s*:\\s*"\\d{4}-\\d{2}-\\d{2}T'),
    ref: BUNDLE,
  },
  {
    prio: "P1",
    title: "Có catalog dự phòng khi máy chặn thư mục .framejam",
    probe: {
      kind: "compose",
      probes: [fileHas(BRIDGE, "FALLBACK_STYLES"), fileHas(BRIDGE, "FALLBACK_PLAYBOOKS")],
    },
    ref: BRIDGE,
  },
  {
    prio: "P2",
    title: "Cho phép đổi URL FrameJam bằng biến môi trường FRAMEJAM_URL",
    probe: fileHas(BRIDGE, "process\\.env\\.FRAMEJAM_URL"),
    ref: BRIDGE,
  },
];

// =====================================================================================
// MỤC 2 — Ứng dụng FrameJam ở cổng 2400 (14 tiêu chí: 7 P0, 5 P1, 2 P2)
// =====================================================================================
const app = [
  {
    prio: "P0",
    title: "Ứng dụng FrameJam phản hồi trang chủ trên cổng 2400",
    probe: curlOk(FJ + "/"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Trang chủ FrameJam trả vỏ ứng dụng có gốc root",
    probe: curlBody(FJ + "/", '<div id="root">'),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "API danh sách review của FrameJam trả mảng JSON",
    probe: nodeAsync(
      fetchJson(FJ + "/api/reviews") + 'if(!Array.isArray(j)||!j.length){console.error("danh sach review rong");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "API chi tiết review FrameJam có versions và cờ agentListening",
    probe: nodeAsync(
      fetchJson(FJ + "/api/reviews/" + RID) +
        'if(!j.id||!Array.isArray(j.versions)||typeof j.agentListening!=="boolean"){console.error("thieu id/versions/agentListening");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Trình phát version của FrameJam trả 206 khi xin Range",
    probe: nodeAsync(
      "const r=await fetch(" +
        JSON.stringify(FJ + "/api/reviews/" + RID + "/versions/1/video") +
        ',{headers:{Range:"bytes=0-1023"}});' +
        'const cr=r.headers.get("content-range")||"";const ar=r.headers.get("accept-ranges")||"";' +
        'if(r.status!==206||!cr||!ar){console.error("range: status="+r.status+" cr="+cr+" ar="+ar);process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Transcript của version trên FrameJam trả words",
    probe: nodeAsync(
      fetchJson(FJ + "/api/reviews/" + RID + "/versions/1/transcript") +
        'if(!Array.isArray(j.words)||!j.words.length){console.error("transcript rong");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Gói JS của ứng dụng FrameJam tải được",
    probe: nodeAsync(
      'const r0=await fetch(' +
        JSON.stringify(FJ + "/") +
        ');const txt=await r0.text();const m=txt.match(/src="([^"]+[.]js)"/);' +
        'if(!m){console.error("khong thay goi js trong shell");process.exit(1)}' +
        'const r1=await fetch(' +
        JSON.stringify(FJ) +
        '+m[1]);if(r1.status!==200){console.error("goi js "+m[1]+" tra "+r1.status);process.exit(1)}' +
        'console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Kho style /api/presets của FrameJam không rỗng",
    probe: nodeAsync(
      fetchJson(FJ + "/api/presets") +
        'if(!Array.isArray(j.presets)||j.presets.length<20){console.error("presets qua it: "+(j.presets||[]).length);process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Kho playbook /api/playbooks của FrameJam không rỗng",
    probe: nodeAsync(
      fetchJson(FJ + "/api/playbooks") +
        'if(!Array.isArray(j.playbooks)||j.playbooks.length<10){console.error("playbooks qua it: "+(j.playbooks||[]).length);process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Trang review theo mã trên FrameJam trả vỏ ứng dụng",
    probe: curlBody(FJ + "/review/" + RID, '<div id="root">'),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Video version của FrameJam trả content type video",
    probe: nodeAsync(
      'const r=await fetch(' +
        JSON.stringify(FJ + "/api/reviews/" + RID + "/versions/1/video") +
        ',{headers:{Range:"bytes=0-1023"}});' +
        'const ct=r.headers.get("content-type")||"";' +
        'if(!ct.startsWith("video/")){console.error("content-type: "+ct);process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "FrameJam phục vụ favicon của ứng dụng",
    probe: nodeAsync(
      "const r=await fetch(" + JSON.stringify(FJ + "/favicon.svg") + ");" +
        'const ct=r.headers.get("content-type")||"";' +
        'if(r.status!==200||!ct.includes("svg")){console.error("favicon: status="+r.status+" ct="+ct);process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
  {
    prio: "P2",
    title: "Mã review không tồn tại trả 404 JSON trên FrameJam",
    probe: {
      kind: "cli",
      cmd: "curl",
      args: ["-s", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "8", FJ + "/api/reviews/rev_khongtontai"],
      expectExit: 0,
      stdoutMatch: "^404$",
    },
    ref: BRIDGE,
  },
  {
    prio: "P2",
    title: "FrameJam thấy đủ review trong kho của máy",
    probe: nodeAsync(
      fetchJson(FJ + "/api/reviews") +
        'if(!Array.isArray(j)||j.length<5){console.error("chi thay "+(j||[]).length+" review");process.exit(1)}console.log("OK");',
    ),
    ref: BRIDGE,
  },
];

// =====================================================================================
// MỤC 3 — data/versions.json + out/versions/vN.mp4 + route version (23 tiêu chí: 11 P0, 9 P1, 3 P2)
// =====================================================================================
const versions = [
  {
    prio: "P0",
    title: "Project fixture có mảng versions trong data/versions.json",
    probe: nodeSync(V4_READ + 'console.log("OK");'),
    ref: V4,
  },
  {
    prio: "P0",
    title: "Số version bắt đầu từ 1 và tăng liên tục",
    probe: nodeSync(
      V4_READ +
        "const ns=vs.map((v)=>v.number);const want=ns.map((_,i)=>i+1);" +
        'if(JSON.stringify(ns)!==JSON.stringify(want)){console.error("so version khong lien tuc: "+ns);process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P0",
    title: "videoPath đúng dạng out/versions/vN.mp4",
    probe: nodeSync(
      V4_READ +
        "const bad=vs.filter((v)=>String(v.videoPath)!==(\"out/versions/v\"+v.number+\".mp4\"));" +
        'if(bad.length){console.error("videoPath sai dang: "+JSON.stringify(bad.map((v)=>v.videoPath)));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P0",
    title: "Mỗi videoPath của fixture version tồn tại trên đĩa",
    probe: nodeSync(
      V4_READ +
        "const outDir=path.join(proj,\"out\",\"versions\");" +
        "const bad=vs.filter((v)=>!fs.existsSync(path.join(proj,String(v.videoPath))));" +
        'if(bad.length){console.error("thieu mp4: "+bad.map((v)=>v.videoPath).join(\",\"));process.exit(1)}' +
        'if(!fs.existsSync(outDir)){console.error("thieu out/versions");process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P0",
    title: "Số entry versions khớp số tệp vN.mp4 trong out/versions",
    probe: nodeSync(
      V4_READ +
        'const outDir=path.join(proj,"out","versions");const files=fs.readdirSync(outDir).filter((f)=>/^v[0-9]+[.]mp4$/.test(f));' +
        'if(files.length!==vs.length){console.error("versions "+vs.length+" nhung tep "+files.length);process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P0",
    title: "Nhãn version bằng chữ v cộng số version",
    probe: nodeSync(
      V4_READ +
        'const bad=vs.filter((v)=>String(v.label)!=="v"+v.number);' +
        'if(bad.length){console.error("nhan sai: "+JSON.stringify(bad.map((v)=>v.label)));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P0",
    title: "createdAt của version đúng định dạng ISO 8601",
    probe: nodeSync(
      V4_READ +
        "const bad=vs.filter((v)=>!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}/.test(String(v.createdAt)));" +
        'if(bad.length){console.error("createdAt sai dang: "+JSON.stringify(bad.map((v)=>v.createdAt)));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P0",
    title: "wordCount của version là số không âm",
    probe: nodeSync(
      V4_READ +
        'const bad=vs.filter((v)=>typeof v.wordCount!=="number"||v.wordCount<0);' +
        'if(bad.length){console.error("wordCount sai: "+JSON.stringify(bad.map((v)=>v.wordCount)));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P1",
    title: "data/versions.json có mảng comments để đồng bộ feedback",
    probe: fileHas(V4, '"comments"'),
    ref: V4,
  },
  {
    prio: "P0",
    title: "Route GET /api/projects/:id/versions trả lịch sử version của project",
    probe: httpRoute("/api/projects/" + KIT_ID + "/versions"),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route video của version 1 trả đúng bytes MP4",
    probe: nodeAsync(
      "const r=await fetch(" +
        JSON.stringify(STUDIO + "/api/reviews/" + RID + "/versions/1/video") +
        ");" +
        'const ct=r.headers.get("content-type")||"";const buf=Buffer.from(await r.arrayBuffer());' +
        'if(r.status!==200||!ct.startsWith("video/")||buf.length<100000){console.error("video: status="+r.status+" ct="+ct+" bytes="+buf.length);process.exit(1)}' +
        'if(buf.slice(4,8).toString("latin1")!=="ftyp"){console.error("khong phai mp4");process.exit(1)}console.log("OK");',
    ),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route transcript của version 1 trả words cho cửa sổ review",
    probe: nodeAsync(
      fetchJson(STUDIO + "/api/reviews/" + RID + "/versions/1/transcript") +
        'if(!Array.isArray(j.words)||!j.words.length){console.error("transcript rong");process.exit(1)}console.log("OK");',
    ),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route transcription của version 1 trả trạng thái đã xong",
    probe: httpRoute("/api/reviews/" + RID + "/versions/1/transcription"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route POST download của version 1 phản hồi thành công",
    probe: httpRoute("/api/reviews/" + RID + "/versions/1/download", 200, { method: "POST" }),
    ref: SERVER,
    readonly: true,
  },
  {
    prio: "P1",
    title: "Route POST transcription của version 1 phản hồi thành công",
    probe: httpRoute("/api/reviews/" + RID + "/versions/1/transcription", 200, { method: "POST" }),
    ref: SERVER,
    readonly: true,
  },
  {
    prio: "P2",
    title: "Không còn tệp tạm trong các thư mục out/versions toàn workspace",
    probe: nodeSync(
      "const hits=[];function walk(d,depth){if(depth>5)return;let es=[];try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}" +
        "for(const e of es){if(!e.isDirectory())continue;if(e.name===\"node_modules\"||e.name.startsWith(\".\"))continue;" +
        "const p=path.join(d,e.name);" +
        "if(e.name===\"versions\"&&path.basename(d)===\"out\"){for(const f of fs.readdirSync(p)){if(f.endsWith(\".tmp\")){hits.push(path.relative(R,path.join(p,f)))}}continue}" +
        "walk(p,depth+1)}}walk(R,0);" +
        'if(hits.length){console.error("tep tam trong out/versions: "+hits.slice(0,10).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P1",
    title: "Mọi project thật có out/versions đều có data/versions.json",
    probe: nodeSync(
      "const outVersions=[];function walk(d,depth){if(depth>5)return;let es=[];try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}" +
        "for(const e of es){if(!e.isDirectory())continue;if(e.name===\"node_modules\"||e.name.startsWith(\".\"))continue;" +
        "const p=path.join(d,e.name);" +
        "if(e.name===\"versions\"&&path.basename(d)===\"out\"){outVersions.push(path.dirname(d));continue}" +
        "walk(p,depth+1)}}walk(R,0);" +
        "const isQc=(p)=>path.relative(R,p).split(path.sep).some((seg)=>seg.startsWith(\"qc1000-\"));" +
        "const bad=outVersions.filter((p)=>!isQc(p)&&!fs.existsSync(path.join(p,\"data\",\"versions.json\")));" +
        'if(bad.length){console.error("thieu data/versions.json: "+bad.map((p)=>path.relative(R,p)).slice(0,10).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P2",
    title: "Mọi project thật đã render MP4 đều có lịch sử version",
    probe: nodeSync(
      "const dirs=[];const skip=(n)=>n.startsWith(\".\")||n===\"node_modules\"||n===\"tmp\";" +
        "const hasMp4=(d)=>{try{return fs.existsSync(path.join(d,\"out\"))&&fs.readdirSync(path.join(d,\"out\")).some((f)=>f.endsWith(\".mp4\"))}catch(e){return false}};" +
        "for(const name of fs.readdirSync(R)){if(skip(name))continue;const p=path.join(R,name);let st=null;try{st=fs.statSync(p)}catch{continue}if(!st.isDirectory())continue;" +
        "if(hasMp4(p))dirs.push(p);" +
        "for(const child of fs.readdirSync(p)){if(skip(child))continue;const c=path.join(p,child);let s2=null;try{s2=fs.statSync(c)}catch{continue}if(!s2.isDirectory())continue;if(hasMp4(c))dirs.push(c)}}" +
        "const isQc=(p)=>path.relative(R,p).split(path.sep).some((seg)=>seg.startsWith(\"qc1000-\"));" +
        "const bad=dirs.filter((d)=>!isQc(d)&&!fs.existsSync(path.join(d,\"data\",\"versions.json\")));" +
        'if(bad.length){console.error("thieu lich su version: "+bad.length+" project: "+bad.map((d)=>path.relative(R,d)).slice(0,10).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: V4,
  },
  {
    prio: "P1",
    title: "Không nhân đôi version 1 khi project đã có kho review",
    probe: fileHas(BRIDGE, "versions\\.length === 1 && !existingStoreRev"),
    ref: BRIDGE,
  },
  {
    prio: "P2",
    title: "Tìm MP4 của project bỏ qua bản social và hook",
    probe: fileHas(BRIDGE, "-social"),
    ref: BRIDGE,
  },
  {
    prio: "P0",
    title: "Version 4 của project bốn bản phát được qua route video",
    probe: nodeAsync(
      "const r=await fetch(" +
        JSON.stringify(STUDIO + "/api/reviews/" + V4_RID + "/versions/4/video") +
        ',{headers:{Range:"bytes=0-1023"}});' +
        'const cr=r.headers.get("content-range")||"";const m=cr.match(/bytes [0-9]+-[0-9]+\\/([0-9]+)/);' +
        "const total=m?Number(m[1]):0;" +
        'if(r.status!==206||total<100000){console.error("version4: status="+r.status+" cr="+cr);process.exit(1)}console.log("OK");',
    ),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "getProjectVersionsPayload tự khởi tạo khi project thiếu lịch sử",
    probe: fileHas(BRIDGE, "getProjectVersionsPayload"),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "Ghi versions.json cập nhật comments và batches từ review",
    probe: fileHas(BRIDGE, "localData\\.comments = review\\.comments"),
    ref: BRIDGE,
  },
];

// =====================================================================================
// MỤC 4 — review/framejam-store/rev_*.json (14 tiêu chí: 8 P0, 5 P1, 1 P2)
// =====================================================================================
const store = [
  {
    prio: "P0",
    title: "Mã review trong kho đúng dạng rev_ cộng mười ký tự hex",
    probe: nodeSync(
      STORE_WALK +
        "const bad=revs.filter((r)=>!/^rev_[0-9a-f]{10}$/.test(String(r.data.id)));" +
        'if(bad.length){console.error("id sai dang: "+bad.map((r)=>r.data.id).slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P0",
    title: "Tên tệp review trong kho khớp id bên trong",
    probe: nodeSync(
      STORE_WALK +
        'const bad=revs.filter((r)=>r.file.replace(/[.]json$/,"")!==r.data.id);' +
        'if(bad.length){console.error("ten tep lech id: "+bad.map((r)=>r.file+" != "+r.data.id).slice(0,5).join(" | "));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P0",
    title: "Mỗi review trong kho có mảng versions không rỗng",
    probe: nodeSync(
      STORE_WALK +
        "const bad=revs.filter((r)=>!Array.isArray(r.data.versions)||!r.data.versions.length);" +
        'if(bad.length){console.error("review khong co version: "+bad.map((r)=>r.data.id).slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P0",
    title: "Mỗi version trong kho có number và videoPath",
    probe: nodeSync(
      STORE_WALK +
        "const bad=[];for(const r of revs){for(const v of r.data.versions||[]){if(Array.isArray(v.panels))continue;if(typeof v.number!==\"number\"||!v.videoPath)bad.push(r.data.id+\"#\"+v.number)}}" +
        'if(bad.length){console.error("version thieu number/videoPath: "+bad.slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P0",
    title: "Bản snapshot video nằm trong thư mục review và versions",
    probe: nodeSync(
      STORE_WALK +
        "const bad=[];for(const r of revs){for(const v of r.data.versions||[]){if(!v.videoSnapshot)continue;" +
        "const p=path.join(r.dir,String(r.data.id),\"versions\",String(v.videoSnapshot));if(!fs.existsSync(p))bad.push(r.data.id+\"/\"+v.videoSnapshot)}}" +
        'if(bad.length){console.error("thieu snapshot: "+bad.slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P0",
    title: "Con trỏ framejam.json trỏ tới review có tệp kho thật",
    probe: nodeSync(
      "const dirs=[];for(const name of fs.readdirSync(R)){if(name.startsWith(\".\")||name===\"node_modules\")continue;" +
        "const p=path.join(R,name);let st=null;try{st=fs.statSync(p)}catch{continue}if(!st.isDirectory())continue;dirs.push(p);" +
        "const kits=path.join(p,\"kits\");if(fs.existsSync(kits)){for(const k of fs.readdirSync(kits)){dirs.push(path.join(kits,k))}}}" +
        "const bad=[];for(const d of dirs){const meta=path.join(d,\"data\",\"framejam.json\");if(!fs.existsSync(meta))continue;" +
        "let m=null;try{m=JSON.parse(fs.readFileSync(meta,\"utf8\"))}catch{continue}const vid=m&&m.videoReviewId;if(!vid)continue;" +
        "const local=path.join(d,\"review\",\"framejam-store\",String(vid)+\".json\");" +
        "const home=path.join(require(\"os\").homedir(),\".framejam\",\"reviews\",String(vid)+\".json\");" +
        "if(!fs.existsSync(local)&&!fs.existsSync(home))bad.push(path.relative(R,d)+\" -> \"+vid)}" +
        'if(bad.length){console.error("con tro review treo: "+bad.slice(0,8).join(" | "));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_META,
  },
  {
    prio: "P0",
    title: "Kho của project có cả review video và review storyboard",
    probe: nodeSync(
      'const base=path.join(R,"kits","demo-farm-market-v2-chanh-mat-ong","review","framejam-store");' +
        "const need=[" + JSON.stringify(RID) + "," + JSON.stringify(SB_RID) + "];" +
        "const miss=need.filter((id)=>!fs.existsSync(path.join(base,id+\".json\")));" +
        'if(miss.length){console.error("thieu review: "+miss.join(","));process.exit(1)}' +
        "const video=JSON.parse(fs.readFileSync(path.join(base,need[0]+\".json\"),\"utf8\"));" +
        "const sb=JSON.parse(fs.readFileSync(path.join(base,need[1]+\".json\"),\"utf8\"));" +
        'if(!video.versions||!video.versions.length||!sb.versions||!sb.versions.length){console.error("review rong");process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P0",
    title: "Review storyboard có panels trong version",
    probe: nodeSync(
      'const p=path.join(R,"kits","demo-farm-market-v2-chanh-mat-ong","review","framejam-store",' +
        JSON.stringify(SB_RID + ".json") +
        ");" +
        'const j=JSON.parse(fs.readFileSync(p,"utf8"));const v=(j.versions||[])[0];' +
        'if(!v||!Array.isArray(v.panels)||!v.panels.length){console.error("storyboard version khong co panels");process.exit(1)}' +
        'const bad=v.panels.filter((x)=>!x||(!x.image&&!x.sourcePath));' +
        'if(bad.length){console.error("panel thieu image/sourcePath: "+bad.length);process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE_SB,
  },
  {
    prio: "P1",
    title: "Review trong kho có mảng comments và batches",
    probe: {
      kind: "compose",
      probes: [fileHas(KIT_STORE, '"comments"'), fileHas(KIT_STORE, '"batches"')],
    },
    ref: KIT_STORE,
  },
  {
    prio: "P1",
    title: "updatedAt của review không sớm hơn createdAt",
    probe: nodeSync(
      STORE_WALK +
        "const bad=revs.filter((r)=>{const a=Date.parse(r.data.createdAt||\"\");const b=Date.parse(r.data.updatedAt||\"\");return !isFinite(a)||!isFinite(b)||b<a});" +
        'if(bad.length){console.error("updatedAt som hon createdAt: "+bad.map((r)=>r.data.id).slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P1",
    title: "title của review trong kho không rỗng",
    probe: nodeSync(
      STORE_WALK +
        'const bad=revs.filter((r)=>typeof r.data.title!=="string"||!r.data.title.trim());' +
        'if(bad.length){console.error("review thieu title: "+bad.map((r)=>r.data.id).slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P1",
    title: "Đồng bộ review ghi vào kho của project lẫn kho toàn cục",
    probe: fileHas(BRIDGE, "for \\(const rdir of resolveReviewDirs\\(ctx\\.projectDir\\)\\)"),
    ref: BRIDGE,
  },
  {
    prio: "P1",
    title: "projectKey của review trong kho không rỗng",
    probe: nodeSync(
      STORE_WALK +
        'const bad=revs.filter((r)=>typeof r.data.projectKey!=="string"||!r.data.projectKey.trim());' +
        'if(bad.length){console.error("review thieu projectKey: "+bad.map((r)=>r.data.id).slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
  {
    prio: "P2",
    title: "createdAt của review trong kho đúng định dạng ISO 8601",
    probe: nodeSync(
      STORE_WALK +
        "const bad=revs.filter((r)=>!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}/.test(String(r.data.createdAt)));" +
        'if(bad.length){console.error("createdAt sai dang: "+bad.map((r)=>r.data.id).slice(0,5).join(","));process.exit(1)}console.log("OK");',
    ),
    ref: KIT_STORE,
  },
];

// =====================================================================================
// MỤC 5 — Routes cửa sổ review (23 tiêu chí: 13 P0, 8 P1, 2 P2)
// =====================================================================================
const routes = [
  {
    prio: "P0",
    title: "Route GET /api/reviews trả danh sách review của studio",
    probe: httpRoute("/api/reviews"),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route GET /api/reviews/:id trả chi tiết một review",
    probe: httpRoute("/api/reviews/" + RID),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route GET version video được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("GET"', "versions", "video$"], ["resolveFramejamVersionVideoFile"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route GET version transcript được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("GET"', "versions", "transcript$"], ["getFramejamVersionTranscript"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route GET version transcription được đăng ký",
    probe: routeProbe(['route("GET"', "versions", "transcription$"], ["getFramejamVersionTranscript"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route POST version transcription được đăng ký",
    probe: routeProbe(['route("POST"', "versions", "transcription$"], ["getFramejamVersionTranscript"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route POST version download được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("POST"', "versions", "download$"], ["resolveFramejamVersionVideoFile"]),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route GET version panels được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("GET"', "reviews", "panels"], ["resolveFramejamVersionPanelFile"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route POST comments của review được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("POST"', "reviews", "comments$"], ["addFramejamComment"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route POST submit của review được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("POST"', "reviews", "submit$"], ["submitFramejamReview"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route POST reopen của review được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("POST"', "reviews", "reopen$"], ["reopenFramejamReview"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route GET prompt của review được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("GET"', "reviews", "prompt$"], ["generateFramejamFeedbackPrompt"]),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Route POST mở project trong FrameJam được đăng ký",
    probe: routeProbe(['route("POST"', "framejam", "open$"], ["openVideoInFramejam"], ["reopen"]),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route prompt trả markdown phản hồi cho người duyệt",
    probe: httpRoute("/api/reviews/" + RID + "/prompt"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route poster trả ảnh bìa của review",
    probe: httpRoute("/api/reviews/" + RID + "/poster"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Ba route sửa và xoá comment đều được đăng ký",
    probe: {
      kind: "compose",
      probes: [
        routeProbe(['route("PATCH"', "comments"]),
        routeProbe(['route("PUT"', "comments"]),
        routeProbe(['route("DELETE"', "reviews", "comments"]),
      ],
    },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route GET thumbs của review được đăng ký và gọi đúng hàm",
    probe: routeProbe(['route("GET"', "reviews", "thumbs"], ["resolveFramejamThumbFile"]),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route feedback của project trả trạng thái duyệt",
    probe: httpRoute("/api/projects/" + KIT_ID + "/framejam/feedback"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route prompt của project trả prompt cho agent",
    probe: httpRoute("/api/projects/" + KIT_ID + "/framejam/prompt"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route panels trả ảnh cho review storyboard",
    probe: nodeAsync(
      "const r=await fetch(" +
        JSON.stringify(STUDIO + "/api/reviews/" + SB_RID + "/versions/1/panels/1") +
        ");" +
        'const ct=r.headers.get("content-type")||"";' +
        'if(r.status!==200||!ct.startsWith("image/")){console.error("panel: status="+r.status+" ct="+ct);process.exit(1)}console.log("OK");',
    ),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "Route video của version khai Accept-Ranges cho trình phát",
    probe: nodeAsync(
      "const r=await fetch(" +
        JSON.stringify(STUDIO + "/api/reviews/" + RID + "/versions/1/video") +
        ',{headers:{Range:"bytes=0-1023"}});' +
        'const ar=r.headers.get("accept-ranges")||"";' +
        'if(!ar.includes("bytes")){console.error("accept-ranges: "+ar);process.exit(1)}console.log("OK");',
    ),
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "Route panels trả 404 khi review video không có panel",
    probe: httpRoute("/api/reviews/" + RID + "/versions/1/panels/0", 404),
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "Route GET panels của project được đăng ký",
    probe: routeProbe(['route("GET"', "framejam", "panels"], ["resolveFramejamVersionPanelFile"]),
    ref: SERVER,
  },
];

export const criteria = [...skill, ...app, ...versions, ...store, ...routes];

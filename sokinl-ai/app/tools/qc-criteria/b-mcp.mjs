// Nhóm tiêu chí b-mcp — MCP & Integration.
// Số lượng khoá bởi CONTRACT trong ../qc-criteria.mjs: 90 tiêu chí, 45 P0, 33 P1, 12 P2.
// Mỗi tiêu chí: { prio: "P0"|"P1"|"P2", title, probe: {...}, ref, readonly? }
// id do assembler gán, KHÔNG khai tay.
//
// Các con số dưới đây đã đo thật trên studio đang chạy (127.0.0.1:4317) ngày 2026-11-08:
//   tools/list qua HTTP và qua STDIO đều trả đúng 10 tool cùng tên, cùng thứ tự;
//   GET /api/framejam/catalog trả 157 style và 141 playbook;
//   -32700 chỉ có ở STDIO, -32600 KHÔNG có trong code (xem tiêu chí P2 ghi nhận lỗ hổng);
//   GET /api/mcp, catalog, get_feedback, export_vault, import_vault, open_framejam có rò rỉ
//   đường dẫn tuyệt đối (các tiêu chí tương ứng sẽ FAIL trung thực, không phải pass giả).

import { KIT_LIST, HIDDEN_KITS } from "../../kits.mjs";

// Ma trận 41 kit; MCP chỉ công bố kit đang mở. 6 kit tạm ẩn từ bfbd671 (25/11, "ẩn 6 kit lộ ảnh mẫu").
// Kỳ vọng tính từ ma trận trừ danh sách ẩn, để ẩn/mở kit không làm tiêu chí lỗi thời.
const MATRIX_KITS = 41;
const OPEN_KITS = KIT_LIST.filter((k) => !HIDDEN_KITS.has(k.id)).length;
if (KIT_LIST.length !== MATRIX_KITS) throw new Error(`b-mcp: ma trận ${KIT_LIST.length} kit, hợp đồng ${MATRIX_KITS}`);

const MCP_PATH = "/api/mcp";
const CATALOG_PATH = "/api/framejam/catalog";
const JSON_HEADERS = { "content-type": "application/json" };

const TOOL_NAMES = [
  "studio_list_kits",
  "studio_ideate",
  "studio_get_playbook",
  "studio_get_style",
  "studio_open_picker",
  "studio_create_project",
  "studio_open_framejam",
  "studio_get_feedback",
  "studio_export_user_vault",
  "studio_import_user_vault",
];

const REF = {
  mcp: "sokinl-ai/app/mcp-server.mjs",
  server: "sokinl-ai/app/server.mjs",
  bundle: "sokinl-ai/app/tools/framejam-catalog-bundle.json",
  bridge: "sokinl-ai/app/tools/framejam-bridge.mjs",
  vault: "sokinl-ai/app/tools/ephemeral-vault.mjs",
  projects: "sokinl-ai/app/projects.mjs",
  kits: "sokinl-ai/app/kits.mjs",
  test: "sokinl-ai/app/tools/qc-criteria/b-mcp.test.mjs",
};

/* ---------------------------------------------------------------- builder */

// Probe engine thật (qc-probes.mjs) đọc JSON path ở `probe.pick`, còn `expect` chỉ chứa
// ràng buộc giá trị (len/equals/includes/gte/status). Nhận `path` trong expect rồi tách ra
// để chỗ khai báo tiêu chí vẫn đọc được "chọn chỗ nào, so cái gì".
function splitSelector(expect) {
  const { path: selector, ...rest } = expect || {};
  return { selector, expect: rest };
}

function httpProbe(method, pathname, extra, expect) {
  const { selector, expect: rest } = splitSelector(expect);
  const probe = { kind: "http", method, path: pathname, ...extra, expect: rest };
  if (selector) probe.pick = selector;
  return probe;
}

function rpcPost(method, params, expect) {
  const body = { jsonrpc: "2.0", id: 1, method };
  if (params) body.params = params;
  return httpProbe("POST", MCP_PATH, { headers: JSON_HEADERS, body }, expect);
}

function toolProbe(name, args, expect) {
  return rpcPost("tools/call", { name, arguments: args }, expect);
}

function getProbe(pathname, expect) {
  return httpProbe("GET", pathname, {}, expect);
}

function cli(script) {
  return { kind: "cli", cmd: "node", args: ["-e", script], expectExit: 0, stdoutMatch: "PASS" };
}

// Tiền tố dùng chung: gọi JSON-RPC qua HTTP, tạo project mẫu bằng tiền tố qc1000-.
const BASE = [
  'const B=process.env.QC_BASE_URL||"http://127.0.0.1:4317";',
  'const post=async(b)=>(await (await fetch(B+"/api/mcp",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)})).json());',
  'const rpc=(m,p)=>post({jsonrpc:"2.0",id:1,method:m,params:p});',
  'const call=(n,a)=>rpc("tools/call",{name:n,arguments:a||{}});',
  'const die=(m)=>{console.log("FAIL: "+m);process.exit(1)};',
  'const win=(m)=>{console.log("PASS: "+m);process.exit(0)};',
  'const ABS=/\\/(Users|home|private|Applications|Volumes|opt|srv)\\//;',
  'const fixture=(id)=>call("studio_import_user_vault",{snapshot:{schema:"sokinl-project/1",projectId:id,kitId:"farm",title:"qc1000 fixture",intake:{prompt:"qc1000 kiem tra mcp",kit:"farm"},comments:[]}});',
].join("");

const RUN = (body) => `${BASE}(async()=>{${body}})().catch((e)=>die(e&&e.message?e.message:String(e)));`;

// Tiền tố thêm cho các probe STDIO: tự tìm app/mcp-server.mjs từ cwd, bơm JSON-RPC qua stdin.
const STDIO = BASE + [
  'const {execFileSync}=require("node:child_process");',
  'const fs=require("node:fs"),path=require("node:path");',
  'const findServer=()=>{let d=process.cwd();for(let i=0;i<5;i++){for(const rel of ["sokinl-ai/app/mcp-server.mjs","app/mcp-server.mjs"]){const f=path.join(d,rel);if(fs.existsSync(f))return f;}d=path.dirname(d);}return null;};',
  'const srv=findServer();if(!srv)die("khong thay app/mcp-server.mjs");',
  'const sokinl=path.dirname(path.dirname(srv));',
  'const ws=path.dirname(sokinl);',
  'const stdio=(lines)=>{const out=execFileSync(process.execPath,[srv],{input:lines.map(l=>typeof l==="string"?l:JSON.stringify(l)).join("\\n")+"\\n",encoding:"utf8",timeout:90000,cwd:sokinl});return out.trim().split("\\n").filter(Boolean).map(l=>JSON.parse(l));};',
  'const byId=(rows,id)=>rows.find((r)=>r.id===id);',
].join("");

const RUN_STDIO = (body) => `${STDIO}(async()=>{${body}})().catch((e)=>die(e&&e.message?e.message:String(e)));`;

const WANT = JSON.stringify(TOOL_NAMES);

/* --------------------------------------------------------------- criteria */

export const criteria = [
  /* ---------------------------------------------- nhóm B1: endpoint HTTP */
  {
    prio: "P0",
    title: "GET /api/mcp trả ok true cho client khám phá server",
    probe: getProbe(MCP_PATH, { path: "ok", equals: true }),
    ref: REF.server,
  },
  {
    prio: "P0",
    title: "GET /api/mcp liệt kê đúng 10 tool MCP",
    probe: getProbe(MCP_PATH, { path: "tools", len: 10 }),
    ref: REF.server,
  },
  {
    prio: "P0",
    title: "POST /api/mcp tools/list trả đúng 10 tool",
    probe: rpcPost("tools/list", undefined, { path: "result.tools", len: 10 }),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "Tập tên 10 tool qua HTTP khớp đúng hợp đồng",
    probe: cli(RUN(`
      const rows=(await rpc("tools/list")).result.tools.map((t)=>t.name);
      const want=${WANT};
      if(rows.length!==10)die("so tool "+rows.length);
      const miss=want.filter((n)=>!rows.includes(n));
      const extra=rows.filter((n)=>!want.includes(n));
      if(miss.length||extra.length)die("thieu:"+miss.join(",")+" thua:"+extra.join(","));
      win("10 ten tool dung hop dong");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "Thứ tự 10 tool qua HTTP giữ đúng thứ tự khai báo",
    probe: cli(RUN(`
      const rows=(await rpc("tools/list")).result.tools.map((t)=>t.name).join(",");
      if(rows!==${WANT}.join(","))die("sai thu tu: "+rows);
      win("dung thu tu khai bao");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "Mỗi tool MCP khai inputSchema kiểu object hợp lệ",
    probe: cli(RUN(`
      const tools=(await rpc("tools/list")).result.tools;
      const bad=tools.filter((t)=>!t.inputSchema||t.inputSchema.type!=="object");
      if(bad.length)die("tool thieu inputSchema: "+bad.map((t)=>t.name).join(","));
      win("moi tool co inputSchema object");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "Mỗi tool MCP có description tối thiểu 20 ký tự",
    probe: cli(RUN(`
      const tools=(await rpc("tools/list")).result.tools;
      const bad=tools.filter((t)=>!t.description||String(t.description).trim().length<20);
      if(bad.length)die("tool thieu mo ta: "+bad.map((t)=>t.name).join(","));
      win("moi tool co mo ta >= 20 ky tu");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "GET /api/mcp khai serverInfo.name đúng tên server MCP",
    probe: getProbe(MCP_PATH, { path: "serverInfo.name", equals: "sokinl-studio-mcp" }),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "GET /api/mcp khai serverInfo.version đúng 2.0.0",
    probe: getProbe(MCP_PATH, { path: "serverInfo.version", equals: "2.0.0" }),
    ref: REF.mcp,
  },
  {
    prio: "P2",
    title: "POST /mcp không tiền tố api cũng trả đúng 10 tool",
    probe: httpProbe(
      "POST",
      "/mcp",
      { headers: JSON_HEADERS, body: { jsonrpc: "2.0", id: 1, method: "tools/list" } },
      { path: "result.tools", len: 10 },
    ),
    ref: REF.server,
  },
  {
    prio: "P2",
    title: "GET /api/mcp công bố httpEndpoint chính thức của studio",
    probe: getProbe(MCP_PATH, { path: "httpEndpoint", equals: "https://studio.sokinl.io.vn/mcp" }),
    ref: REF.server,
  },
  {
    prio: "P2",
    title: "GET /api/mcp không rò rỉ đường dẫn tuyệt đối của máy chủ",
    probe: cli(RUN(`
      const raw=await (await fetch(B+"/api/mcp")).text();
      if(ABS.test(raw))die("lo duong dan tuyet doi: "+raw.match(ABS)[0]);
      win("khong lo duong dan tuyet doi");`)),
    ref: REF.server,
  },

  /* --------------------------------------------------------- nhóm B2: STDIO */
  {
    prio: "P0",
    title: "tools/list qua STDIO trả đúng 10 tool",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"initialize"},{jsonrpc:"2.0",id:2,method:"tools/list"}]);
      const list=byId(rows,2);
      if(!list||!list.result||!Array.isArray(list.result.tools))die("khong co result.tools");
      if(list.result.tools.length!==10)die("so tool "+list.result.tools.length);
      win("stdio tra 10 tool");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "STDIO và HTTP trả cùng một danh sách 10 tool",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"tools/list"}]);
      const viaStdio=byId(rows,1).result.tools.map((t)=>t.name).join(",");
      const viaHttp=(await rpc("tools/list")).result.tools.map((t)=>t.name).join(",");
      if(viaStdio!==viaHttp)die("stdio:"+viaStdio+" | http:"+viaHttp);
      win("hai transport cung 10 tool");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "STDIO initialize trả protocolVersion 2024-11-05",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"initialize"}]);
      const init=byId(rows,1);
      if(!init||!init.result)die("khong co ket qua initialize");
      if(init.result.protocolVersion!=="2024-11-05")die("protocolVersion "+init.result.protocolVersion);
      win("protocolVersion 2024-11-05");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "STDIO tools/call trả cả content text và structuredContent",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"studio_list_kits",arguments:{}}}]);
      const r=byId(rows,1);
      if(!r||!r.result)die("khong co result");
      if(!Array.isArray(r.result.content)||r.result.content[0].type!=="text")die("content khong phai text");
      const data=JSON.parse(r.result.content[0].text);
      if(data.totalKits!==${OPEN_KITS})die("totalKits "+data.totalKits);
      if(r.result.structuredContent.totalKits!==${OPEN_KITS})die("structuredContent sai");
      win("stdio tools/call tra dung 2 kenh");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "STDIO không rò rỉ đường dẫn tuyệt đối trong câu trả lời",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"initialize"},{jsonrpc:"2.0",id:2,method:"tools/list"}]);
      const raw=JSON.stringify(rows);
      if(ABS.test(raw))die("lo duong dan tuyet doi: "+raw.match(ABS)[0]);
      win("stdio sach duong dan tuyet doi");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "Thứ tự tool qua STDIO trùng thứ tự qua HTTP",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:9,method:"tools/list"}]);
      const stdioOrder=byId(rows,9).result.tools.map((t)=>t.name);
      const httpOrder=(await rpc("tools/list")).result.tools.map((t)=>t.name);
      if(JSON.stringify(stdioOrder)!==JSON.stringify(httpOrder))die("thu tu lech giua stdio va http");
      win("thu tu tool dong nhat");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "STDIO khai serverInfo.name là sokinl-studio-mcp",
    probe: cli(RUN_STDIO(`
      const init=byId(stdio([{jsonrpc:"2.0",id:1,method:"initialize"}]),1);
      if(init.result.serverInfo.name!=="sokinl-studio-mcp")die("serverInfo.name "+init.result.serverInfo.name);
      win("serverInfo.name dung");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "STDIO ping trả result rỗng không lỗi",
    probe: cli(RUN_STDIO(`
      const r=byId(stdio([{jsonrpc:"2.0",id:1,method:"ping"}]),1);
      if(r.error)die("ping tra loi: "+JSON.stringify(r.error));
      if(!r.result||typeof r.result!=="object")die("ping khong co result");
      win("ping tra result rong");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "Notification notifications/initialized không sinh dòng trả lời",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"initialize"},{jsonrpc:"2.0",method:"notifications/initialized"},{jsonrpc:"2.0",id:2,method:"tools/list"}]);
      if(rows.length!==2)die("so dong tra loi "+rows.length+" thay vi 2");
      if(rows.some((r)=>r.id===null||r.id===undefined))die("notification bi tra loi");
      win("notification khong sinh dong tra loi");`)),
    ref: REF.mcp,
  },
  {
    prio: "P2",
    title: "Mỗi dòng stdin hợp lệ sinh đúng một dòng JSON trả lời",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:1,method:"ping"},{jsonrpc:"2.0",id:2,method:"ping"},{jsonrpc:"2.0",id:3,method:"ping"}]);
      if(rows.length!==3)die("so dong tra loi "+rows.length);
      const ids=rows.map((r)=>r.id).sort().join(",");
      if(ids!=="1,2,3")die("id tra loi: "+ids);
      if(rows.some((r)=>r.jsonrpc!=="2.0"))die("thieu jsonrpc 2.0");
      win("moi dong sinh dung mot tra loi");`)),
    ref: REF.mcp,
  },

  /* ------------------------------------- nhóm B3: tools/call nhóm chỉ đọc */
  {
    prio: "P0",
    title: "studio_list_kits trả đủ mọi kit đang mở (ma trận 41 trừ kit tạm ẩn)",
    probe: toolProbe("studio_list_kits", {}, { path: "result.structuredContent.totalKits", equals: OPEN_KITS }),
    ref: REF.kits,
  },
  {
    prio: "P0",
    title: "studio_list_kits trả mảng kits đúng số kit đang mở",
    probe: toolProbe("studio_list_kits", {}, { path: "result.structuredContent.kits", len: OPEN_KITS }),
    ref: REF.kits,
  },
  {
    prio: "P0",
    title: "studio_list_kits gắn playbook và style riêng cho kit farm",
    probe: cli(RUN(`
      const data=(await call("studio_list_kits",{})).result.structuredContent;
      const farm=data.kits.find((k)=>k.id==="farm");
      if(!farm)die("khong co kit farm");
      if(!Array.isArray(farm.playbooks)||farm.playbooks.length<1)die("farm thieu playbook");
      if(!Array.isArray(farm.styles)||farm.styles.length<1)die("farm thieu style");
      win("farm co playbook va style rieng");`)),
    ref: REF.kits,
  },
  {
    prio: "P0",
    title: "studio_list_kits công bố chính sách lưu trữ zero macmini",
    probe: cli(RUN(`
      const data=(await call("studio_list_kits",{})).result.structuredContent;
      if(data.storagePolicy!=="client-owned-zero-macmini-retention")die("storagePolicy "+data.storagePolicy);
      if(!data.mandatoryStep1||String(data.mandatoryStep1).length<20)die("thieu mandatoryStep1");
      win("chinh sach luu tru va buoc 1 bat buoc");`)),
    ref: REF.vault,
  },
  {
    prio: "P2",
    title: "studio_list_kits dựng webUrl bằng tên miền studio",
    probe: cli(RUN(`
      const data=(await call("studio_list_kits",{})).result.structuredContent;
      const bad=data.kits.filter((k)=>!String(k.webUrl||"").startsWith("https://studio.sokinl.io.vn/"));
      if(bad.length)die("webUrl sai: "+bad.slice(0,3).map((k)=>k.webUrl).join(","));
      win("webUrl dung ten mien studio");`)),
    ref: REF.kits,
  },
  {
    prio: "P0",
    title: "studio_ideate trả đúng 3 thẻ ý tưởng",
    probe: toolProbe("studio_ideate", { kitId: "farm" }, { path: "result.structuredContent.ideationCards", len: 3 }),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "studio_ideate trả đúng 3 playbook và 3 style của kit farm",
    probe: cli(RUN(`
      const data=(await call("studio_ideate",{kitId:"farm",topic:"ca chua"})).result.structuredContent;
      if(data.availablePlaybooks.length!==3)die("playbook "+data.availablePlaybooks.length);
      if(data.availableStyles.length!==3)die("style "+data.availableStyles.length);
      win("3 playbook va 3 style cho farm");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "studio_ideate chỉ đúng bước tiếp theo là studio_create_project",
    probe: cli(RUN(`
      const data=(await call("studio_ideate",{kitId:"farm"})).result.structuredContent;
      if(!String(data.nextStepHint||"").includes("studio_create_project"))die("nextStepHint khong chi sang buoc 1");
      win("nextStepHint chi sang studio_create_project");`)),
    ref: REF.mcp,
  },
  {
    prio: "P2",
    title: "studio_ideate không truyền kitId thì mặc định về farm",
    probe: cli(RUN(`
      const data=(await call("studio_ideate",{})).result.structuredContent;
      if(data.kitId!=="farm")die("kitId mac dinh "+data.kitId);
      if(data.ideationCards.length!==3)die("so the "+data.ideationCards.length);
      win("mac dinh farm");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "studio_get_playbook trả playbook mặc định farm pb instant social",
    probe: toolProbe("studio_get_playbook", { id: "farm" }, { path: "result.structuredContent.playbook.id", equals: "farm--pb-instant-social" }),
    ref: REF.bridge,
  },
  {
    prio: "P0",
    title: "studio_get_playbook trả skillMarkdown đủ dài cho agent đọc",
    probe: cli(RUN(`
      const data=(await call("studio_get_playbook",{id:"farm"})).result.structuredContent;
      const text=String(data.skillMarkdown||"");
      if(text.length<100)die("skillMarkdown dai "+text.length);
      win("skillMarkdown du dai");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_get_playbook trả mảng steps không rỗng",
    probe: cli(RUN(`
      const data=(await call("studio_get_playbook",{id:"farm"})).result.structuredContent;
      if(!Array.isArray(data.playbook.steps)||data.playbook.steps.length<2)die("steps khong hop le");
      win("playbook co steps");`)),
    ref: REF.bridge,
  },
  {
    prio: "P0",
    title: "studio_get_playbook đọc được playbook phẳng của kho FrameJam",
    probe: toolProbe("studio_get_playbook", { id: "anchor-overlay" }, { path: "result.structuredContent.playbook.id", equals: "anchor-overlay" }),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "studio_get_style trả đúng style kraft của kit farm",
    probe: toolProbe("studio_get_style", { id: "farm--style-kraft" }, { path: "result.structuredContent.style.id", equals: "farm--style-kraft" }),
    ref: REF.bridge,
  },
  {
    prio: "P0",
    title: "studio_get_style trả guideMarkdown đủ dài để dựng hình",
    probe: cli(RUN(`
      const data=(await call("studio_get_style",{id:"farm--style-kraft"})).result.structuredContent;
      const text=String(data.guideMarkdown||"");
      if(text.length<100)die("guideMarkdown dai "+text.length);
      win("guideMarkdown du dai");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_get_style có palette và fonts để render đúng màu chữ",
    probe: cli(RUN(`
      const data=(await call("studio_get_style",{id:"farm--style-kraft"})).result.structuredContent;
      const st=data.style;
      if(!st.palette||typeof st.palette!=="object"||Object.keys(st.palette).length<2)die("palette khong hop le");
      if(!st.fonts)die("thieu fonts");
      win("style co palette va fonts");`)),
    ref: REF.bridge,
  },
  {
    prio: "P0",
    title: "studio_get_style đọc được style phẳng của kho FrameJam",
    probe: toolProbe("studio_get_style", { id: "acid-chrome" }, { path: "result.structuredContent.style.id", equals: "acid-chrome" }),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "studio_open_picker báo đúng 3 style cho kit farm",
    probe: toolProbe("studio_open_picker", { kitId: "farm" }, { path: "result.structuredContent.kitStylesCount", equals: 3 }),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "studio_open_picker báo đúng 3 playbook cho kit farm",
    probe: toolProbe("studio_open_picker", { kitId: "farm" }, { path: "result.structuredContent.kitPlaybooksCount", equals: 3 }),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "studio_open_picker dựng pickerUrl trên tên miền studio",
    probe: cli(RUN(`
      const data=(await call("studio_open_picker",{kitId:"farm"})).result.structuredContent;
      if(!String(data.pickerUrl||"").startsWith("https://studio.sokinl.io.vn/"))die("pickerUrl "+data.pickerUrl);
      win("pickerUrl dung ten mien");`)),
    ref: REF.server,
  },
  {
    prio: "P0",
    title: "studio_open_picker đếm đủ 127 style toàn kho",
    probe: toolProbe("studio_open_picker", {}, { path: "result.structuredContent.kitStylesCount", equals: 127 }),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "studio_open_picker đếm đủ 123 playbook toàn kho",
    probe: toolProbe("studio_open_picker", {}, { path: "result.structuredContent.kitPlaybooksCount", equals: 123 }),
    ref: REF.bundle,
  },
  {
    prio: "P2",
    title: "studio_open_picker không có kit thì mở trang playbooks",
    probe: cli(RUN(`
      const data=(await call("studio_open_picker",{})).result.structuredContent;
      if(!String(data.pickerUrl||"").endsWith("/playbooks"))die("pickerUrl "+data.pickerUrl);
      win("khong co kit thi mo /playbooks");`)),
    ref: REF.server,
  },

  /* ------------------------------------- nhóm B4: tools/call nhóm ghi dữ liệu */
  {
    prio: "P0",
    title: "studio_create_project từ chối prompt rỗng bằng mã 32000",
    readonly: false,
    probe: toolProbe("studio_create_project", { kitId: "farm" }, { path: "error.code", equals: -32000 }),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "studio_create_project đóng gói project qc1000 và trả reviewId",
    readonly: false,
    probe: cli(RUN(`
      const res=await call("studio_create_project",{kitId:"farm",prompt:"qc1000 kiem tra tao project mcp",personaMode:"casual"});
      if(res.error)die("loi handler: "+JSON.stringify(res.error).slice(0,180));
      const sc=res.result&&res.result.structuredContent;
      if(!sc)die("khong co structuredContent");
      if(!String(sc.projectId||"").startsWith("qc1000-"))die("projectId "+sc.projectId);
      if(!String(sc.reviewId||"").startsWith("rev_"))die("reviewId "+sc.reviewId);
      win("dong goi project qc1000 thanh cong");`)),
    ref: REF.mcp,
  },
  {
    prio: "P2",
    title: "studio_create_project prompt rỗng không tạo thư mục project rác",
    readonly: false,
    probe: cli(RUN_STDIO(`
      const res=await call("studio_create_project",{kitId:"farm"});
      if(!res.error)die("prompt rong khong bi tu choi");
      const junk=fs.readdirSync(ws).filter((n)=>n.startsWith("proj-farm-"));
      if(junk.length)die("tao thu muc rac: "+junk.join(","));
      win("prompt rong khong tao thu muc");`)),
    ref: REF.projects,
  },
  {
    prio: "P1",
    title: "studio_open_framejam tạo review storyboard từ thư mục snapshots",
    readonly: false,
    probe: cli(RUN_STDIO(`
      const dir=path.join(ws,"qc1000-bp-sb");
      fs.mkdirSync(path.join(dir,"snapshots"),{recursive:true});
      fs.mkdirSync(path.join(dir,"data"),{recursive:true});
      fs.writeFileSync(path.join(dir,"snapshots","01.png"),Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==","base64"));
      fs.writeFileSync(path.join(dir,"data","script.json"),JSON.stringify({title:"qc1000 fixture",scenes:[{id:"sc1",voiceover:"kiem tra"}]}));
      const res=await call("studio_open_framejam",{projectId:"qc1000-bp-sb",mode:"storyboard"});
      if(res.error)die("loi "+JSON.stringify(res.error));
      const sc=res.result.structuredContent;
      if(!String(sc.reviewId||"").startsWith("rev_"))die("reviewId "+sc.reviewId);
      win("tao review storyboard "+sc.reviewId);`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_open_framejam báo không thấy project lạ bằng mã 32000",
    readonly: false,
    probe: toolProbe("studio_open_framejam", { projectId: "qc1000-khong-ton-tai" }, { path: "error.code", equals: -32000 }),
    ref: REF.projects,
  },
  {
    prio: "P2",
    title: "studio_open_framejam storyboard trả hướng dẫn Finish Review",
    readonly: false,
    probe: cli(RUN_STDIO(`
      const dir=path.join(ws,"qc1000-bp-sb2");
      fs.mkdirSync(path.join(dir,"snapshots"),{recursive:true});
      fs.mkdirSync(path.join(dir,"data"),{recursive:true});
      fs.writeFileSync(path.join(dir,"snapshots","01.png"),Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==","base64"));
      fs.writeFileSync(path.join(dir,"data","script.json"),JSON.stringify({title:"qc1000 fixture 2",scenes:[{id:"sc1",voiceover:"kiem tra"}]}));
      const res=await call("studio_open_framejam",{projectId:"qc1000-bp-sb2",mode:"storyboard"});
      if(res.error)die("loi "+JSON.stringify(res.error));
      const text=String(res.result.structuredContent.instructions||"");
      if(!text.includes("Finish Review"))die("huong dan thieu Finish Review");
      win("huong dan co Finish Review");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_get_feedback trả 0 bình luận cho project mới tạo",
    readonly: false,
    probe: cli(RUN(`
      const imp=await fixture("qc1000-bp-gf");
      if(imp.error)die("khong tao duoc project mau");
      const res=await call("studio_get_feedback",{projectId:"qc1000-bp-gf"});
      if(res.error)die("loi "+JSON.stringify(res.error));
      const sc=res.result.structuredContent;
      if(sc.feedbackCount!==0)die("feedbackCount "+sc.feedbackCount);
      if(!Array.isArray(sc.comments))die("comments khong phai mang");
      win("project moi co 0 binh luan");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_get_feedback báo không thấy project lạ bằng mã 32000",
    probe: toolProbe("studio_get_feedback", { projectId: "qc1000-khong-ton-tai" }, { path: "error.code", equals: -32000 }),
    ref: REF.projects,
  },
  {
    prio: "P1",
    title: "studio_export_user_vault tạo gói zip có dung lượng dương",
    readonly: false,
    probe: cli(RUN(`
      const imp=await fixture("qc1000-bp-ex");
      if(imp.error)die("khong tao duoc project mau");
      const res=await call("studio_export_user_vault",{projectId:"qc1000-bp-ex"});
      if(res.error)die("loi "+JSON.stringify(res.error));
      const sc=res.result.structuredContent;
      if(!String(sc.zipFilename||"").endsWith(".sokinl-project.zip"))die("zipFilename "+sc.zipFilename);
      if(!(sc.zipSizeBytes>0))die("zipSizeBytes "+sc.zipSizeBytes);
      win("goi zip "+sc.zipFilename+" "+sc.zipSizeBytes+" bytes");`)),
    ref: REF.vault,
  },
  {
    prio: "P1",
    title: "studio_export_user_vault purge được project qc1000 khỏi máy chủ",
    readonly: false,
    probe: cli(RUN(`
      const imp=await fixture("qc1000-bp-expurge");
      if(imp.error)die("khong tao duoc project mau");
      const res=await call("studio_export_user_vault",{projectId:"qc1000-bp-expurge",purgeServerAfterExport:true});
      if(res.error)die("loi "+JSON.stringify(res.error));
      if(res.result.structuredContent.purgedFromMacMini!==true)die("khong purge duoc");
      win("purge sau export thanh cong");`)),
    ref: REF.vault,
  },
  {
    prio: "P2",
    title: "studio_export_user_vault trả snapshot đúng project vừa đóng gói",
    readonly: false,
    probe: cli(RUN(`
      const imp=await fixture("qc1000-bp-snap");
      if(imp.error)die("khong tao duoc project mau");
      const res=await call("studio_export_user_vault",{projectId:"qc1000-bp-snap"});
      if(res.error)die("loi "+JSON.stringify(res.error));
      const snap=res.result.structuredContent.snapshot;
      if(!snap||snap.projectId!=="qc1000-bp-snap")die("snapshot projectId "+JSON.stringify(snap&&snap.projectId));
      win("snapshot dung project");`)),
    ref: REF.vault,
  },
  {
    prio: "P1",
    title: "studio_import_user_vault khôi phục đúng project qc1000 từ snapshot",
    readonly: false,
    probe: cli(RUN(`
      const res=await fixture("qc1000-bp-import");
      if(res.error)die("loi "+JSON.stringify(res.error));
      const sc=res.result.structuredContent;
      if(sc.ok!==true)die("ok "+sc.ok);
      if(sc.projectId!=="qc1000-bp-import")die("projectId "+sc.projectId);
      win("khoi phuc project tu snapshot");`)),
    ref: REF.vault,
  },
  {
    prio: "P1",
    title: "studio_import_user_vault từ chối snapshot null bằng mã 32000",
    readonly: false,
    probe: toolProbe("studio_import_user_vault", { snapshot: null }, { path: "error.code", equals: -32000 }),
    ref: REF.vault,
  },
  {
    prio: "P2",
    title: "studio_import_user_vault trả framejamWindowUrl cho cửa sổ review",
    readonly: false,
    probe: cli(RUN(`
      const res=await fixture("qc1000-bp-import-url");
      if(res.error)die("loi "+JSON.stringify(res.error));
      const url=String(res.result.structuredContent.framejamWindowUrl||"");
      if(!url.includes("/review/rev_"))die("framejamWindowUrl "+url);
      win("co framejamWindowUrl");`)),
    ref: REF.vault,
  },

  /* ------------------------------------------------------- nhóm B5: catalog */
  {
    prio: "P0",
    title: "Catalog FrameJam trả đúng 157 visual style",
    probe: getProbe(CATALOG_PATH, { path: "styles", len: 157 }),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "Catalog FrameJam trả đúng 141 playbook",
    probe: getProbe(CATALOG_PATH, { path: "playbooks", len: 141 }),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "Catalog FrameJam bật cờ ok true",
    probe: getProbe(CATALOG_PATH, { path: "ok", equals: true }),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "157 style có id duy nhất không trùng lặp",
    probe: cli(RUN(`
      const d=await (await fetch(B+"/api/framejam/catalog")).json();
      const ids=new Set(d.styles.map((s)=>s.id));
      if(d.styles.length!==157)die("so style "+d.styles.length);
      if(ids.size!==157)die("id duy nhat "+ids.size);
      win("157 style id duy nhat");`)),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "141 playbook có id duy nhất không trùng lặp",
    probe: cli(RUN(`
      const d=await (await fetch(B+"/api/framejam/catalog")).json();
      const ids=new Set(d.playbooks.map((p)=>p.id));
      if(d.playbooks.length!==141)die("so playbook "+d.playbooks.length);
      if(ids.size!==141)die("id duy nhat "+ids.size);
      win("141 playbook id duy nhat");`)),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "Mọi style trong catalog có id tên và guide",
    probe: cli(RUN(`
      const d=await (await fetch(B+"/api/framejam/catalog")).json();
      const bad=d.styles.filter((s)=>!s.id||!s.name||typeof s.guide!=="string"||s.guide.trim().length<50);
      if(bad.length)die("style thieu truong: "+bad.slice(0,3).map((s)=>s.id).join(","));
      win("moi style du id ten guide");`)),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "Mọi playbook trong catalog có id tên và steps",
    probe: cli(RUN(`
      const d=await (await fetch(B+"/api/framejam/catalog")).json();
      const bad=d.playbooks.filter((p)=>!p.id||!p.name||!Array.isArray(p.steps)||p.steps.length<2);
      if(bad.length)die("playbook thieu truong: "+bad.slice(0,3).map((p)=>p.id).join(","));
      win("moi playbook du id ten steps");`)),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "Mọi style khai format thuộc 9:16 16:9 hoặc 1:1",
    probe: cli(RUN(`
      const d=await (await fetch(B+"/api/framejam/catalog")).json();
      const ok=["9:16","16:9","1:1"];
      const bad=d.styles.filter((s)=>!ok.includes(s.format));
      if(bad.length)die("format la: "+bad.slice(0,3).map((s)=>s.format).join(","));
      win("format style hop le");`)),
    ref: REF.bundle,
  },
  {
    prio: "P0",
    title: "GET /api/presets trả đúng 157 style cho picker",
    probe: getProbe("/api/presets", { path: "presets", len: 157 }),
    ref: REF.server,
  },
  {
    prio: "P0",
    title: "GET /api/playbooks trả đúng 141 playbook cho picker",
    probe: getProbe("/api/playbooks", { path: "playbooks", len: 141 }),
    ref: REF.server,
  },
  {
    prio: "P1",
    title: "Bundle catalog cục bộ khai đúng version 7.0.0-cloned",
    probe: {
      kind: "file",
      path: "sokinl-ai/app/tools/framejam-catalog-bundle.json",
      match: "\"version\"\\s*:\\s*\"7\\.0\\.0-cloned\"",
      count: 1,
    },
    ref: REF.bundle,
  },
  {
    prio: "P1",
    title: "Bundle catalog cục bộ vẫn giữ 30 style và 18 playbook",
    probe: cli(RUN_STDIO(`
      const file=path.join(sokinl,"app","tools","framejam-catalog-bundle.json");
      if(!fs.existsSync(file))die("khong thay framejam-catalog-bundle.json");
      const b=JSON.parse(fs.readFileSync(file,"utf8"));
      if(b.styles.length!==30)die("style "+b.styles.length);
      if(b.playbooks.length!==18)die("playbook "+b.playbooks.length);
      win("bundle 30 style 18 playbook");`)),
    ref: REF.bundle,
  },

  /* -------------------------------------------------- nhóm B6: mã lỗi JSON-RPC */
  {
    prio: "P0",
    title: "STDIO trả mã -32700 khi dòng vào không phải JSON",
    probe: cli(RUN_STDIO(`
      const rows=stdio(["{khong-phai-json"]);
      if(rows.length!==1)die("so dong tra loi "+rows.length);
      if(!rows[0].error||rows[0].error.code!==-32700)die("ma loi "+JSON.stringify(rows[0].error));
      win("parse error -32700");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "HTTP trả mã -32601 khi gọi method không tồn tại",
    probe: rpcPost("khong/ton-tai", undefined, { path: "error.code", equals: -32601 }),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "HTTP trả mã -32000 khi gọi tool không tồn tại",
    probe: toolProbe("studio_khong_ton_tai", {}, { path: "error.code", equals: -32000 }),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "STDIO trả mã -32000 khi gọi tool không tồn tại",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:5,method:"tools/call",params:{name:"studio_khong_ton_tai",arguments:{}}}]);
      const r=byId(rows,5);
      if(!r.error||r.error.code!==-32000)die("ma loi "+JSON.stringify(r.error));
      win("handler error -32000");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "STDIO trả mã -32601 khi gọi method không tồn tại",
    probe: cli(RUN_STDIO(`
      const rows=stdio([{jsonrpc:"2.0",id:4,method:"khong/ton-tai"}]);
      const r=byId(rows,4);
      if(!r.error||r.error.code!==-32601)die("ma loi "+JSON.stringify(r.error));
      win("method not found -32601");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "HTTP từ chối thân JSON hỏng bằng status 400 kèm thông điệp",
    probe: cli(RUN(`
      const res=await fetch(B+"/api/mcp",{method:"POST",headers:{"content-type":"application/json"},body:"{khong-phai-json"});
      const text=await res.text();
      if(res.status!==400)die("status "+res.status);
      if(!text.includes("error"))die("thieu thong diep loi");
      win("HTTP 400 voi thong diep loi");`)),
    ref: REF.server,
  },
  {
    prio: "P1",
    title: "STDIO trả mã lỗi parse với id null đúng chuẩn",
    probe: cli(RUN_STDIO(`
      const rows=stdio(["{khong-phai-json"]);
      if(rows[0].id!==null)die("id "+JSON.stringify(rows[0].id));
      if(rows[0].jsonrpc!=="2.0")die("thieu jsonrpc 2.0");
      win("parse error co id null");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "HTTP request thiếu method trả lỗi JSON-RPC chứ không trả result",
    probe: cli(RUN(`
      const res=await post({jsonrpc:"2.0",id:7});
      if(res.result!==undefined)die("tra result thay vi loi");
      if(!res.error||typeof res.error.code!=="number"||res.error.code>=0)die("ma loi "+JSON.stringify(res.error));
      win("request thieu method bi tu choi");`)),
    ref: REF.mcp,
  },
  {
    prio: "P1",
    title: "STDIO vẫn phục vụ bình thường sau một dòng parse lỗi",
    probe: cli(RUN_STDIO(`
      const rows=stdio(["{khong-phai-json",{jsonrpc:"2.0",id:2,method:"tools/list"}]);
      const err=rows.find((r)=>r.error&&r.error.code===-32700);
      if(!err)die("khong thay loi parse");
      const list=byId(rows,2);
      if(!list||!list.result||list.result.tools.length!==10)die("sau parse loi khong con phuc vu");
      win("van phuc vu sau parse loi");`)),
    ref: REF.mcp,
  },
  {
    prio: "P2",
    title: "Request thiếu method trả đúng mã -32600 theo chuẩn JSON-RPC",
    probe: cli(RUN(`
      const res=await post({jsonrpc:"2.0",id:8});
      if(!res.error||res.error.code!==-32600)die("ma loi "+JSON.stringify(res.error));
      win("invalid request -32600");`)),
    ref: REF.mcp,
  },

  /* ------------------------------------- nhóm B7: chống rò rỉ và hồ sơ code */
  {
    prio: "P0",
    title: "tools/list qua HTTP không rò rỉ đường dẫn tuyệt đối",
    probe: cli(RUN(`
      const raw=JSON.stringify(await rpc("tools/list"));
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("tools/list sach duong dan");`)),
    ref: REF.mcp,
  },
  {
    prio: "P0",
    title: "studio_list_kits không rò rỉ đường dẫn tuyệt đối",
    probe: cli(RUN(`
      const raw=JSON.stringify(await call("studio_list_kits",{}));
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("list_kits sach duong dan");`)),
    ref: REF.kits,
  },
  {
    prio: "P0",
    title: "studio_get_style không rò rỉ đường dẫn tuyệt đối",
    probe: cli(RUN(`
      const raw=JSON.stringify(await call("studio_get_style",{id:"farm--style-kraft"}));
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("get_style sach duong dan");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_get_feedback không rò rỉ đường dẫn tuyệt đối",
    readonly: false,
    probe: cli(RUN(`
      const imp=await fixture("qc1000-bp-leakgf");
      if(imp.error)die("khong tao duoc project mau");
      const raw=JSON.stringify(await call("studio_get_feedback",{projectId:"qc1000-bp-leakgf"}));
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("get_feedback sach duong dan");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "studio_export_user_vault không rò rỉ đường dẫn tuyệt đối",
    readonly: false,
    probe: cli(RUN_STDIO(`
      const dir=path.join(ws,"qc1000-bp-leakex");
      fs.mkdirSync(path.join(dir,"snapshots"),{recursive:true});
      fs.mkdirSync(path.join(dir,"data"),{recursive:true});
      fs.writeFileSync(path.join(dir,"snapshots","01.png"),Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==","base64"));
      fs.writeFileSync(path.join(dir,"data","script.json"),JSON.stringify({title:"qc1000 leak",scenes:[{id:"sc1",voiceover:"kiem tra"}]}));
      await call("studio_open_framejam",{projectId:"qc1000-bp-leakex",mode:"storyboard"});
      const raw=JSON.stringify(await call("studio_export_user_vault",{projectId:"qc1000-bp-leakex"}));
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("export sach duong dan");`)),
    ref: REF.vault,
  },
  {
    prio: "P1",
    title: "studio_import_user_vault không trả đường dẫn thư mục máy chủ",
    readonly: false,
    probe: cli(RUN(`
      const res=await fixture("qc1000-bp-leakim");
      if(res.error)die("loi "+JSON.stringify(res.error));
      const raw=JSON.stringify(res);
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("import khong lo duong dan");`)),
    ref: REF.vault,
  },
  {
    prio: "P1",
    title: "Lỗi open_framejam không kèm đường dẫn tuyệt đối của project",
    readonly: false,
    probe: cli(RUN(`
      const imp=await fixture("qc1000-bp-leakof");
      if(imp.error)die("khong tao duoc project mau");
      const res=await call("studio_open_framejam",{projectId:"qc1000-bp-leakof"});
      if(!res.error||res.error.code!==-32000)die("khong co loi handler: "+JSON.stringify(res.error));
      const msg=JSON.stringify(res.error);
      if(ABS.test(msg))die("lo duong dan: "+msg.match(ABS)[0]);
      win("thong diep loi sach duong dan");`)),
    ref: REF.bridge,
  },
  {
    prio: "P1",
    title: "Catalog FrameJam không rò rỉ thư mục catalog tuyệt đối",
    probe: cli(RUN(`
      const raw=await (await fetch(B+"/api/framejam/catalog")).text();
      if(ABS.test(raw))die("lo duong dan: "+raw.match(ABS)[0]);
      win("catalog sach duong dan");`)),
    ref: REF.bundle,
  },
  {
    prio: "P1",
    title: "Bộ test nhóm B chạy xanh độc lập",
    probe: cli(RUN_STDIO(`
      const testFile=path.join(sokinl,"app","tools","qc-criteria","b-mcp.test.mjs");
      if(!fs.existsSync(testFile))die("khong thay file test");
      const out=execFileSync(process.execPath,["--test",testFile],{cwd:sokinl,encoding:"utf8",timeout:120000});
      if(!/pass \\d+/.test(out))die("khong thay dong pass");
      win("bo test nhom B xanh");`)),
    ref: REF.test,
  },
];

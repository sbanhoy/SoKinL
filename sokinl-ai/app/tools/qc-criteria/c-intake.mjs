// Nhóm tiêu chí c-intake — xem hợp đồng số lượng trong qc-criteria.mjs (CONTRACT).
// Mỗi tiêu chí: { prio: "P0"|"P1"|"P2", title, probe: {...}, ref, readonly? }
// id do assembler gán, KHÔNG khai tay.
//
// Nhóm C = Cổng Bước 1. Hai bề mặt intake:
//   (1) sokinl-ai/web/index.html + simple.js: form #start-form, #prompt, #file-input, #drive-link, #start-btn.
//   (2) sokinl-ai/web/studio-3d-live.html + studio-3d-live.js: ô một câu #say / nút #go và trang dựng #wsBuild.
// Hai FAIL trung thực cố ý giữ nguyên (không được làm mềm):
//   - body.kit không có trong KITS đang được route ngầm và trả 200 (server.mjs L1045-1048).
//   - product chưa bắt buộc cho kit bán hàng, UI còn ghi "(không bắt buộc)" (studio-3d-live.js L1385).

const INDEX = "sokinl-ai/web/index.html";
const SIMPLE = "sokinl-ai/web/simple.js";
const STUDIO_HTML = "sokinl-ai/web/studio-3d-live.html";
const STUDIO_JS = "sokinl-ai/web/studio-3d-live.js";
const SERVER = "sokinl-ai/app/server.mjs";
const KPS = "sokinl-ai/app/tools/kit-playbooks-styles.mjs";

export const criteria = [
  // ---------------------------------------------------------------- bề mặt index.html (18)
  {
    prio: "P0",
    title: "index.html: form intake #start-form có novalidate",
    probe: { kind: "file", path: INDEX, match: '<form id="start-form" class="start" novalidate>', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "index.html: textarea #prompt nhận nội dung video",
    probe: { kind: "file", path: INDEX, match: '<textarea id="prompt" rows="6"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "index.html: 9 kit chọn bằng radio name=kit",
    probe: { kind: "file", path: INDEX, match: 'input type="radio" name="kit"', count: 9 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "index.html: #file-input nhận nhiều ảnh và clip",
    probe: { kind: "file", path: INDEX, match: '<input id="file-input"[^>]*multiple', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "index.html: #drive-link nhận liên kết Google Drive",
    probe: { kind: "file", path: INDEX, match: 'id="drive-link"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "index.html: nút #start-btn là submit của form",
    probe: { kind: "file", path: INDEX, match: '<button type="submit" id="start-btn"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "index.html: vùng #start-note hiện lý do chặn",
    probe: { kind: "file", path: INDEX, match: 'id="start-note"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P0",
    title: "simple.js: chặn gửi khi prompt, tệp và link đều rỗng",
    probe: { kind: "file", path: SIMPLE, match: "if \\(!prompt && !state\\.files\\.length && !state\\.drives\\.length\\)", count: 1 },
    ref: SIMPLE,
  },
  {
    prio: "P0",
    title: "simple.js: chặn gửi khi chưa chọn kit ở bước 01",
    probe: { kind: "file", path: SIMPLE, match: "Chọn bộ dựng ở bước 01 trước", count: 1 },
    ref: SIMPLE,
  },
  {
    prio: "P0",
    title: "simple.js: POST /api/quickstart gửi kèm kit, style, length, tone",
    probe: { kind: "file", path: SIMPLE, match: "body: JSON\\.stringify\\(\\{ prompt, files, driveLinks: state\\.drives, kit: selectedKit", count: 1 },
    ref: SIMPLE,
  },
  {
    prio: "P0",
    title: "index.html: máy chủ trả 200 và form intake có mặt",
    probe: { kind: "http", path: "/index.html", method: "GET", expect: { status: 200, includes: 'id="start-form"' } },
    ref: INDEX,
  },
  {
    prio: "P1",
    title: "simple.js: chặn tổng dung lượng vượt 150 MB",
    probe: { kind: "file", path: SIMPLE, match: "total > 150 \\* 1024 \\* 1024", count: 1 },
    ref: SIMPLE,
  },
  {
    prio: "P1",
    title: "simple.js: chặn liên kết Drive thứ sáu",
    probe: { kind: "file", path: SIMPLE, match: "state\\.drives\\.length >= 5", count: 1 },
    ref: SIMPLE,
  },
  {
    prio: "P1",
    title: "index.html: ghi rõ tối đa 5 liên kết Drive mỗi lần",
    probe: { kind: "file", path: INDEX, match: "Tối đa 5 liên kết mỗi lần", count: 1 },
    ref: INDEX,
  },
  {
    prio: "P1",
    title: "index.html: chọn thời lượng dự kiến qua #length",
    probe: { kind: "file", path: INDEX, match: 'id="length"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P1",
    title: "index.html: chọn sắc thái giọng qua #tone",
    probe: { kind: "file", path: INDEX, match: 'id="tone"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P2",
    title: "index.html: vùng kéo thả tệp #dropzone",
    probe: { kind: "file", path: INDEX, match: 'id="dropzone"', count: 1 },
    ref: INDEX,
  },
  {
    prio: "P2",
    title: "simple.js: gọi /api/crawl-product khi phân tích link",
    probe: { kind: "file", path: SIMPLE, match: "/api/crawl-product", count: 1 },
    ref: SIMPLE,
  },

  // ---------------------------------------------------------------- bề mặt studio-3d-live (24)
  {
    prio: "P0",
    title: "studio-3d-live.html: nạp studio-3d-live.js có version cache",
    probe: { kind: "file", path: STUDIO_HTML, match: '<script src="studio-3d-live\\.js\\?v=[A-Za-z0-9._-]+"></script>', count: 1 },
    ref: STUDIO_HTML,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: ô một câu #say với nút #go cho intake nhanh",
    probe: { kind: "file", path: STUDIO_JS, match: 'id="say"', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: nút #go gắn hàm sayVideo",
    probe: { kind: "file", path: STUDIO_JS, match: 'id="go"', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: #say rỗng thì báo + focus và không gửi request",
    // Từ FIX 2026-11-08: ô trống gọi showHomeInputWarning() (viền cảnh báo + inp.focus()) rồi return.
    probe: { kind: "file", path: STUDIO_JS, match: "if \\(!v\\) \\{\\s*showHomeInputWarning\\(\\);\\s*return;\\s*\\}", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: nút #wsBuild trong trang dựng",
    probe: { kind: "file", path: STUDIO_JS, match: 'id="wsBuild"', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: guard lúc bấm #wsBuild khi chưa có ý tưởng",
    probe: {
      kind: "file",
      path: STUDIO_JS,
      match: "if \\(!rawInput && \\(!pendingItems \\|\\| pendingItems\\.length === 0\\) && !prod\\)",
      count: 1,
    },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: cảnh báo bước 1 bắt buộc hiện trong #wsReply",
    probe: { kind: "file", path: STUDIO_JS, match: "Bước 1 bắt buộc: Hãy nhập ý tưởng hoặc bấm chọn 1 Thẻ Ý Tưởng", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: nhãn #wsPrompt ghi rõ bắt buộc nhập",
    probe: { kind: "file", path: STUDIO_JS, match: "Bắt buộc nhập hoặc chọn gợi ý ở trên", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: POST /api/quickstart kèm prompt, kit, files, product",
    probe: { kind: "file", path: STUDIO_JS, match: "prompt: v,\\s*kit: id,\\s*files: pendingFiles,\\s*product: prod", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: gửi playbookId và personaMode khi dựng",
    probe: { kind: "file", path: STUDIO_JS, match: "playbookId: selectedPlaybookId,[\\s\\S]{0,40}personaMode", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: chặn tệp thứ bảy, tối đa 6 tệp",
    probe: { kind: "file", path: STUDIO_JS, match: "pendingItems\\.length >= 6", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: bỏ qua tệp lớn hơn 25 MB",
    probe: { kind: "file", path: STUDIO_JS, match: "f\\.size > 25 \\* 1024 \\* 1024", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js: bấm thẻ ý tưởng điền vào #wsPrompt",
    probe: { kind: "file", path: STUDIO_JS, match: "wsInp\\.value = btn\\.dataset\\.ideaPrompt", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.html: máy chủ trả 200 và khung #view có mặt",
    probe: { kind: "http", path: "/studio-3d-live.html", method: "GET", expect: { status: 200, includes: 'id="view"' } },
    ref: STUDIO_HTML,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: nạp bundle playbooks-styles của kit",
    probe: { kind: "file", path: STUDIO_JS, match: "api/kits/\\$\\{encodeURIComponent\\(id\\)\\}/playbooks-styles", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: #wsSelectedPlaybook mặc định instant-social",
    probe: { kind: "file", path: STUDIO_JS, match: 'id="wsSelectedPlaybook" value="\\$\\{esc\\(t\\.id\\)\\}--pb-instant-social"', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: tab persona casual cho người làm nhanh",
    probe: { kind: "file", path: STUDIO_JS, match: 'data-persona-mode="casual"', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: lỗi máy chủ hiện trong #wsReply",
    probe: { kind: "file", path: STUDIO_JS, match: 'Máy chủ báo lỗi " \\+ qs\\.status', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: đổi chữ nút khi đang đóng gói",
    probe: { kind: "file", path: STUDIO_JS, match: "Đang đóng gói Project & dựng v1", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: placeholder tự gõ mẫu bằng SAMPLE_ASK",
    probe: { kind: "file", path: STUDIO_JS, match: "SAMPLE_ASK", count: 3 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: chuông báo khi tệp vượt 25 MB",
    probe: { kind: "file", path: STUDIO_JS, match: "Tệp lớn hơn 25 MB đã được bỏ qua", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P2",
    title: "studio-3d-live.js: khung góp ý kit #kfbForm",
    probe: { kind: "file", path: STUDIO_JS, match: 'id="kfbForm"', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P2",
    title: "studio-3d-live.js: mở project từ file .json qua wsImportVaultFile",
    probe: { kind: "file", path: STUDIO_JS, match: "wsImportVaultFile", count: 2 },
    ref: STUDIO_JS,
  },
  {
    prio: "P2",
    title: "studio-3d-live.js: gắn thư mục máy qua wsBtnBindLocalFolder",
    probe: { kind: "file", path: STUDIO_JS, match: "wsBtnBindLocalFolder", count: 2 },
    ref: STUDIO_JS,
  },

  // ---------------------------------------------------------------- API 400 khi rỗng (8)
  {
    prio: "P0",
    title: "server.mjs: POST /api/quickstart trả 400 khi body rỗng",
    probe: { kind: "http", path: "/api/quickstart", method: "POST", body: {}, expect: { status: 400 } },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: quickstart trả 400 khi prompt toàn khoảng trắng",
    probe: { kind: "http", path: "/api/quickstart", method: "POST", body: { prompt: "   " }, expect: { status: 400 } },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: quickstart trả 400 khi files và driveLinks rỗng",
    probe: { kind: "http", path: "/api/quickstart", method: "POST", body: { files: [], driveLinks: [] }, expect: { status: 400 } },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: quickstart bỏ link ngoài http(s) nên trả 400",
    probe: { kind: "http", path: "/api/quickstart", method: "POST", body: { driveLinks: ["ftp://x"] }, expect: { status: 400 } },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: chặn 400 khi prompt, files, driveLinks đều rỗng",
    probe: { kind: "file", path: SERVER, match: "if \\(!prompt && !files\\.length && !driveLinks\\.length\\)", count: 1 },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: trim prompt trước khi kiểm rỗng",
    probe: { kind: "file", path: SERVER, match: 'String\\(body\\.prompt \\|\\| ""\\)\\.trim\\(\\)', count: 2 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs: trần body quickstart theo SOKINL_QUICKSTART_MAX_MB",
    probe: { kind: "file", path: SERVER, match: "const QUICKSTART_MAX_MB = Number\\(process\\.env\\.SOKINL_QUICKSTART_MAX_MB", count: 1 },
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "server.mjs: chỉ giữ driveLinks khớp http hoặc https",
    // Chỉ đếm hai chỗ lọc driveLinks (meta + body); chỗ lọc body.urls của import-url không tính.
    probe: { kind: "file", path: SERVER, match: "driveLinks[^\\n]*\\.map\\(String\\)\\.filter\\(\\(u\\) => /\\^https\\?", count: 2 },
    ref: SERVER,
  },

  // ---------------------------------------------------------------- kit lạ: FAIL trung thực 1 (3)
  {
    prio: "P0",
    title: "server.mjs: phải từ chối body.kit không có trong KITS",
    probe: { kind: "file", path: SERVER, match: "if \\(body\\.kit && !KITS\\[String\\(body\\.kit\\)\\]\\)", count: 1 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs: bỏ route ngầm khi kit lạ thay vì trả 200",
    probe: { kind: "file", path: SERVER, match: "const pickedKit = KITS\\[String\\(body\\.kit\\)\\] \\? String\\(body\\.kit\\) : null;", count: 0 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs: thiếu kit thì router nội dung tự chọn kiểu",
    probe: { kind: "file", path: SERVER, match: "routeRequest\\(productLine, \\{ hasFiles: files\\.length > 0 \\|\\| driveLinks\\.length > 0 \\}\\)", count: 1 },
    ref: SERVER,
  },

  // ---------------------------------------------------------------- product: FAIL trung thực 2 (3)
  {
    prio: "P0",
    title: "studio-3d-live.js: bỏ nhãn không bắt buộc của khối bán hàng",
    probe: { kind: "file", path: STUDIO_JS, match: "không bắt buộc\\)</span>", count: 0 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: #wsName phải required cho kit bán hàng",
    probe: { kind: "file", path: STUDIO_JS, match: '<input id="wsName"[^>]*\\brequired\\b', count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: intakeProduct gom tên, giá, đơn vị, kênh",
    probe: {
      kind: "file",
      path: STUDIO_JS,
      match: 'const p = \\{ name: val\\("wsName"\\), price: val\\("wsPrice"\\), currency: "đ", per: val\\("wsUnit"\\), channel: val\\("wsChannel"\\) \\}',
      count: 1,
    },
    ref: STUDIO_JS,
  },

  // ---------------------------------------------------------------- ideate đúng 3 thẻ (8)
  {
    prio: "P0",
    title: "kit-playbooks-styles.mjs: buildIdeationCards trả đúng 3 thẻ cho farm",
    probe: { kind: "node", module: KPS, fn: "buildIdeationCards", args: ["farm"], expect: { len: 3 } },
    ref: KPS,
  },
  {
    prio: "P0",
    title: "server.mjs: POST /api/ideate kit farm trả đúng 3 thẻ",
    probe: { kind: "http", path: "/api/ideate", method: "POST", body: { kitId: "farm" }, pick: "ideationCards", expect: { status: 200, len: 3 } },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: POST /api/ideate kit tech trả đúng 3 thẻ",
    probe: { kind: "http", path: "/api/ideate", method: "POST", body: { kitId: "tech" }, pick: "ideationCards", expect: { status: 200, len: 3 } },
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "server.mjs: POST /api/ideate không truyền kit vẫn trả 3 thẻ",
    probe: { kind: "http", path: "/api/ideate", method: "POST", body: {}, pick: "ideationCards", expect: { status: 200, len: 3 } },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "kit-playbooks-styles.mjs: buildIdeationCards trả đúng 3 thẻ cho english-learning",
    probe: { kind: "node", module: KPS, fn: "buildIdeationCards", args: ["english-learning"], expect: { len: 3 } },
    ref: KPS,
  },
  {
    prio: "P1",
    title: "kit-playbooks-styles.mjs: đủ ba id thẻ idea-1, idea-2, idea-3",
    probe: {
      kind: "compose",
      probes: [
        { kind: "file", path: KPS, match: "\\$\\{kit\\.id\\}-idea-1", count: 1 },
        { kind: "file", path: KPS, match: "\\$\\{kit\\.id\\}-idea-2", count: 1 },
        { kind: "file", path: KPS, match: "\\$\\{kit\\.id\\}-idea-3", count: 1 },
      ],
    },
    ref: KPS,
  },
  {
    prio: "P1",
    title: "studio-3d-live.js: render ideationCards vào lưới thẻ ý tưởng",
    probe: { kind: "file", path: STUDIO_JS, match: "ideationCards\\.map", count: 1 },
    ref: STUDIO_JS,
  },
  {
    prio: "P2",
    title: "server.mjs: GET /api/kits/farm/playbooks-styles trả 3 thẻ",
    probe: {
      kind: "http",
      path: "/api/kits/farm/playbooks-styles",
      method: "GET",
      pick: "ideationCards",
      expect: { status: 200, len: 3 },
    },
    ref: SERVER,
  },

  // ---------------------------------------------------------------- hợp đồng chung hai bề mặt (6)
  {
    prio: "P0",
    title: "server.mjs: đường dẫn gốc đọc trang chủ lúc chạy (env → site.json → studio-3d-live.html)",
    // Từ 7927c83 (13/11) trang chủ đổi lúc chạy qua createHomeResolver; anh Long duyệt giữ studio-next 09/12.
    probe: { kind: "file", path: SERVER, match: 'if \\(rel === "/" \\|\\| rel === ""\\) rel = homePageResolver\\(\\)', count: 1 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs: chặn đọc file ngoài thư mục web",
    probe: { kind: "file", path: SERVER, match: "file\\.startsWith\\(WEB_DIR \\+ path\\.sep\\)", count: 1 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "kit-playbooks-styles.mjs: mandatoryIntakeGate bật bắt buộc",
    probe: { kind: "file", path: KPS, match: "requiredAtLeastOnce: true", count: 1 },
    ref: KPS,
  },
  {
    prio: "P1",
    title: "kit-playbooks-styles.mjs: trường prompt của gate required true",
    probe: { kind: "file", path: KPS, match: 'key: "prompt", label: "Nội dung / Ý tưởng video muốn làm", required: true', count: 1 },
    ref: KPS,
  },
  {
    prio: "P1",
    title: "test-quickstart-rollback.mjs: intake lỗi không để project mồ côi",
    probe: { kind: "test", file: "sokinl-ai/app/tools/test-quickstart-rollback.mjs" },
    ref: "sokinl-ai/app/tools/test-quickstart-rollback.mjs",
  },
  {
    prio: "P2",
    title: "server.mjs: route /api/ideate khai báo POST",
    probe: { kind: "file", path: SERVER, match: 'route\\("POST", /\\^\\\\/api\\\\/ideate\\$/', count: 1 },
    ref: SERVER,
  },
];

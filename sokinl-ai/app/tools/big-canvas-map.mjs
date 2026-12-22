/**
 * big-canvas-map.mjs — bộ điền bản đồ tư duy cho kit big-canvas (22/12/2026).
 *
 * Trước đây Studio chỉ viết lại lời đọc, còn bản đồ vẽ giữ nguyên sơ đồ mẫu «Cửa hàng online» và 6 đoạn lời bị lặp cho
 * đủ 10 cảnh. Ở đây dàn ý (preset hoặc LLM) sinh ra CẢ lời đọc lẫn bản đồ; mốc vẽ neo vào đúng từ được đọc trong cảnh.
 * Không đụng skill `sokinl-motion-big-canvas-mindmap-9x16` (tầng đóng băng): chỉ viết data/script.json + storyboard.json.
 *
 * outline = { title, topic, root, audience?, source?, hook: { lines[], rootAt?, sticky: [{text, at?}] },
 *   branches: [{ label, icon, sub?, note, noteAt?, lines[], parts: [{ kind: "list"|"cards"|"tree"|"chips", root?, items: [{text, icon?, at?}] }] }],
 *   recap: { lines[], closing: [dòng, dòng], closingAt? }, facts?: [] }
 */
import fs from "node:fs";
import path from "node:path";

export const MAP_ICONS = ["message-square", "search", "globe", "image", "mic", "book-open", "folder", "file-text", "table", "mail", "monitor", "refresh-cw", "brain", "plug", "users", "shield", "shopping-cart", "truck", "package", "credit-card", "megaphone", "chart-column", "store", "tag", "heart", "star", "clock", "repeat", "send", "wallet", "receipt", "layers", "box", "link", "settings", "zap", "check", "sparkles", "calendar", "bell", "percent", "smartphone", "laptop", "target", "user", "map-pin", "phone", "lightbulb", "wrench", "list-checks", "boxes", "factory"];
const TONES = ["blue", "teal", "purple", "orange", "green", "magenta", "brown", "ink"];
const PART_KINDS = new Set(["list", "cards", "tree", "chips"]);
export const MIN_BRANCHES = 4;
export const MAX_BRANCHES = 8;

// Cùng cách chuẩn hoá từ với scripts/lib/project-io.mjs của skill, để mốc neo luôn khớp bộ kiểm build-timeline.
const normWord = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, "");
const tokens = (text) => String(text || "").normalize("NFC").split(/\s+/).map(normWord).filter(Boolean);
const clean = (text) => String(text ?? "").normalize("NFC").replace(/\s+/g, " ").trim();

const anchorIndex = (want, spoken) => (want.length ? spoken.findIndex((_, i) => want.every((w, k) => spoken[i + k] === w)) : -1);

// Bút vẽ xong mà giọng còn đọc thì hình đứng; qc-kit chặn khi đứng quá 2 giây (giọng đọc khoảng 3,5 từ/giây).
export const MAX_IDLE_WORDS = 12;

/** Số từ mở đầu còn đọc sau nét vẽ cuối cùng của cảnh hook. */
function hookIdleWords(hook) {
  const spoken = hook.lines.flatMap(tokens);
  const marks = [hook.rootAt, ...(Array.isArray(hook.sticky) ? hook.sticky : []).map((l) => l?.at || l?.text)];
  return spoken.length - 1 - Math.max(0, ...marks.map((m) => anchorIndex(tokens(m), spoken)));
}

/** Mốc neo của cụm `phrase` trong các câu của cảnh: từ đầu cụm, kèm #n khi từ đó đọc nhiều lần. Không đọc tới → undefined. */
export function anchorOf(phrase, lines) {
  const spoken = lines.flatMap(tokens);
  const want = tokens(phrase);
  const start = anchorIndex(want, spoken);
  if (start < 0) return undefined;
  const nth = spoken.slice(0, start + 1).filter((w) => w === want[0]).length;
  return nth > 1 ? `${want[0]}#${nth}` : want[0];
}

const withAnchor = (obj, key, phrase, lines) => {
  const at = anchorOf(phrase, lines);
  return at === undefined ? obj : { ...obj, [key]: at };
};

const drawItem = (item, lines) => withAnchor(
  { text: clean(item.text), ...(MAP_ICONS.includes(item.icon) ? { icon: item.icon } : {}) }, "at", item.at || item.text, lines);

function drawPart(part, lines) {
  const items = part.items.map((it) => drawItem(it, lines));
  if (part.kind === "tree") {
    return { kind: "tree", levels: [[withAnchor({ text: clean(part.root) }, "at", part.rootAt || part.root, lines)], items] };
  }
  if (part.kind === "chips") return { kind: "chips", items: items.map(({ icon, ...it }) => it) };
  const hasIcons = items.every((it) => it.icon);
  return { kind: part.kind, ...(part.kind === "list" && !hasIcons ? { icons: false, mark: "check" } : {}), items };
}

/** Lỗi khiến dàn ý không dựng được bản đồ đúng đề. [] = đạt. `sourceText` = lời người dùng (số chỉ được lấy từ đây). */
export function outlineProblems(outline, sourceText = "") {
  const out = [];
  const o = outline || {};
  const branches = Array.isArray(o.branches) ? o.branches : [];
  const strings = (x) => Array.isArray(x) && x.length > 0 && x.every((t) => typeof t === "string" && clean(t));
  if (!clean(o.title)) out.push("thiếu title");
  if (!clean(o.root) || clean(o.root).length > 16) out.push("root phải có, tối đa 16 ký tự");
  if (!strings(o.hook?.lines)) out.push("hook.lines trống");
  else if (hookIdleWords(o.hook) > MAX_IDLE_WORDS) out.push(`hook: sau nét vẽ cuối còn đọc ${hookIdleWords(o.hook)} từ, hình sẽ đứng; rút lời (tối đa ${MAX_IDLE_WORDS} từ) hoặc thêm dòng sticky neo vào câu cuối`);
  if (!strings(o.recap?.lines)) out.push("recap.lines trống");
  if (!strings(o.recap?.closing)) out.push("recap.closing trống");
  if (branches.length < MIN_BRANCHES || branches.length > MAX_BRANCHES) out.push(`cần ${MIN_BRANCHES}–${MAX_BRANCHES} nhánh, đang có ${branches.length}`);
  const labels = new Set();
  branches.forEach((b, i) => {
    const name = `nhánh ${i + 1}`;
    const label = clean(b?.label);
    if (!label || label.length > 12) out.push(`${name}: label phải có, tối đa 12 ký tự («${label}»)`);
    if (labels.has(label.toLowerCase())) out.push(`${name}: trùng tên «${label}»`);
    labels.add(label.toLowerCase());
    if (!strings(b?.lines) || b.lines.length < 2) return out.push(`${name}: cần ít nhất 2 câu đọc`);
    if (anchorOf(label, b.lines) === undefined) out.push(`${name}: lời đọc phải nói nguyên văn «${label}»`);
    const parts = Array.isArray(b.parts) ? b.parts : [];
    if (!parts.length) out.push(`${name}: thiếu phần vẽ`);
    for (const p of parts) {
      if (!PART_KINDS.has(p?.kind) || !Array.isArray(p.items) || p.items.length < 2 || p.items.some((it) => !clean(it?.text))) {
        out.push(`${name}: phần vẽ sai dạng`);
        continue;
      }
      if (p.kind === "tree" && !clean(p.root)) out.push(`${name}: tree thiếu root`);
      for (const it of p.items) {
        if (clean(it.text).length > 22) out.push(`${name}: «${it.text}» dài quá 22 ký tự`);
        if (anchorOf(it.at || it.text, b.lines) === undefined) out.push(`${name}: lời đọc phải nói nguyên văn «${it.at || it.text}»`);
      }
    }
  });
  const known = new Set(String(sourceText).match(/\d+/g) || []);
  const { facts, source, ...shown } = o;
  for (const n of new Set(JSON.stringify(shown).match(/\d+/g) || [])) if (!known.has(n)) out.push(`số «${n}» không có trong đề`);
  if (/phần trăm/i.test(JSON.stringify(shown)) && !/phần trăm|%/i.test(sourceText)) out.push("nêu phần trăm khi đề không có");
  return out;
}

/** outline → { script, storyboard }. `baseScript` giữ voice/align/language của project. Không sửa đầu vào. */
export function buildCanvasMap(outline, baseScript = {}) {
  const say = (lines) => lines.map((text) => ({ text: clean(text) }));
  const scriptScene = (id, lines, title, extra = {}) => {
    const text = lines.map(clean).join(" ");
    return { id, ...extra, lines: say(lines), on_screen_text: title, text, voiceover: text };
  };
  const pad = (n) => String(n).padStart(2, "0");
  const { hook, branches, recap } = outline;
  const root = clean(outline.root);

  const hookScene = withAnchor({
    id: "s01-hook", type: "hook",
    sticky: { lines: hook.sticky.map((l) => withAnchor({ text: clean(l.text) }, "at", l.at || l.text, hook.lines)) },
  }, "rootAt", hook.rootAt, hook.lines);

  const branchScenes = branches.map((b, i) => {
    const base = { label: clean(b.label), tone: TONES[i % TONES.length], ...(MAP_ICONS.includes(b.icon) ? { icon: b.icon } : {}) };
    const named = withAnchor(base, "at", b.label, b.lines);
    const sub = b.sub ? withAnchor({ ...named, sub: clean(b.sub) }, "subAt", b.subAt || b.sub, b.lines) : named;
    const node = b.note ? withAnchor({ ...sub, note: clean(b.note) }, "noteAt", b.noteAt || b.note, b.lines) : sub;
    return { id: `s${pad(i + 2)}-nhanh-${i + 1}`, type: "branch", node, parts: b.parts.map((p) => drawPart(p, b.lines)) };
  });

  const recapId = `s${pad(branches.length + 2)}-tong-ket`;
  const recapScene = {
    id: recapId, type: "recap",
    sticky: {
      items: branches.map((b, i) => withAnchor({ text: `${i + 1}. ${clean(b.label).toLowerCase()}` }, "at", b.label, recap.lines)),
      closing: withAnchor({ lines: recap.closing.map(clean) }, "at", recap.closingAt || recap.closing[0], recap.lines),
    },
  };

  return {
    script: {
      ...baseScript,
      title: clean(outline.title),
      source: outline.source || "Dàn ý theo mô tả của người dùng, xem data/facts.md. Không có số liệu đo.",
      audience: outline.audience || {
        who: `một người bạn đang tìm hiểu «${root}»`,
        knows: "đã nghe từng phần rời rạc", wants: "thấy các phần nối với nhau trên một tấm bản đồ", worry: "sợ bỏ sót một phần quan trọng",
      },
      scenes: [
        scriptScene("s01-hook", hook.lines, clean(outline.title)),
        ...branches.map((b, i) => scriptScene(branchScenes[i].id, b.lines, clean(b.label))),
        scriptScene(recapId, recap.lines, recap.closing.map(clean).join(" "), { outro: true }),
      ],
    },
    storyboard: { topic: clean(outline.topic || outline.title), title: clean(outline.title), root: { label: root, tone: "ink" }, scenes: [hookScene, ...branchScenes, recapScene] },
  };
}

/** Lời nhắc LLM viết dàn ý. `problems` = lỗi của lần trước để sửa. */
export function outlineMessages(prompt, problems = []) {
  return [
    { role: "system", content: "Bạn viết dàn ý video bản đồ tư duy vẽ tay bằng tiếng Việt có dấu, giọng nói chuyện với một người bạn. Chỉ trả về MỘT object JSON hợp lệ." },
    { role: "user", content: `Đề của người dùng: «${prompt}»

Người dùng nêu sẵn các nhánh thì dùng đúng các nhánh đó, đúng thứ tự. Không nêu thì tự chia 6 nhánh.
JSON: {"title":"≤ 45 ký tự","topic":"ngắn","root":"tâm bản đồ ≤ 16 ký tự",
"hook":{"lines":["câu hỏi mở","Để mình vẽ ra cho bạn xem, từng nhánh một."],"rootAt":"vẽ","sticky":[{"text":"≤ 22 ký tự","at":"cụm có trong lines"},{"text":"≤ 22 ký tự","at":"cụm có trong lines"}]},
"branches":[{"label":"≤ 12 ký tự","icon":"tên icon","note":"ý chốt ≤ 26 ký tự","noteAt":"cụm trong CÂU CUỐI của nhánh","lines":["Nhánh đầu tiên: <label>.","câu 2","câu 3","câu 4"],"parts":[{"kind":"list","items":[{"text":"≤ 22 ký tự","icon":"tên icon","at":"cụm có trong lines"}]}]}],
"recap":{"lines":["Nhìn lại toàn bộ bản đồ.","câu đọc đủ tên mọi nhánh theo thứ tự","Lưu bản đồ này lại, …"],"closing":["dòng ≤ 22 ký tự","dòng ≤ 22 ký tự"],"closingAt":"Lưu bản đồ"}}
Luật:
- ${MIN_BRANCHES}–${MAX_BRANCHES} nhánh; mỗi nhánh 3–4 câu, tổng 35–50 từ, nói việc cụ thể làm được.
- Mỗi nhánh 1–2 parts, mỗi part 2–4 items theo thứ tự được đọc. kind: list, cards, chips hoặc tree (tree thêm "root" và "rootAt").
- Mọi "at"/"rootAt"/"noteAt" và mọi label phải là cụm NGUYÊN VĂN trong lines của chính cảnh đó.
- Không nêu con số, giá, phần trăm, tên luật hay tên thương hiệu mà đề không có. Không chép câu lệnh của người dùng.
- icon chỉ chọn trong: ${MAP_ICONS.join(", ")}.${problems.length ? `\n\nLần trước sai, sửa hết:\n- ${problems.join("\n- ")}` : ""}` },
  ];
}

/** Hỏi LLM tối đa `tries` lần tới khi dàn ý đạt. Không đạt → ném lỗi (thà dừng còn hơn vẽ sơ đồ mẫu cho đề khác). */
export async function draftOutline(prompt, chat, tries = 3) {
  let problems = [];
  for (let i = 0; i < tries; i += 1) {
    const raw = String((await chat(outlineMessages(prompt, problems))) || "");
    let outline = null;
    try { outline = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); } catch { problems = ["không phải JSON hợp lệ"]; continue; }
    problems = outlineProblems(outline, prompt);
    if (!problems.length) return outline;
  }
  throw new Error(`chưa điền được bản đồ tư duy theo đề: ${problems.slice(0, 3).join("; ")}`);
}

const it = (text, icon, at) => ({ text, ...(icon ? { icon } : {}), ...(at ? { at } : {}) });

export const MAP_PRESETS = [
  {
    match: /(mở|bắt đầu).*(quán ăn|quán cơm|quán phở|tiệm ăn)/i,
    outline: {
      title: "Mở quán ăn nhỏ cần chuẩn bị gì",
      topic: "Mở quán ăn nhỏ",
      root: "Mở quán ăn",
      source: "Kinh nghiệm chung khi mở quán nhỏ, xem data/facts.md. Không có số liệu đo.",
      audience: { who: "một người bạn nấu ngon, đang tính mở quán ăn nhỏ", knows: "biết nấu, chưa từng tự mở quán", wants: "biết phải lo những phần nào trước khi mở", worry: "sợ bỏ sót một khâu rồi phải sửa tốn kém" },
      facts: [
        "Sáu nhánh lấy đúng theo đề của người dùng: giấy phép, mặt bằng, thực đơn, nhân sự, kênh bán online, video quảng cáo.",
        "Nhánh giấy phép chỉ khuyên đi hỏi phường, không khẳng định quán nào phải có giấy nào, vì quy định thay đổi.",
        "Các nhánh khác là lời khuyên thực hành, không phải số liệu; video không nêu con số nào.",
      ],
      hook: {
        lines: ["Mở một quán ăn nhỏ, nấu ngon thôi đã đủ chưa?", "Để mình vẽ ra cho bạn xem, từng nhánh một.", "Có sáu nhánh, nhánh nào cũng nối về quán của bạn."],
        rootAt: "vẽ", sticky: [{ text: "Mở quán ăn nhỏ", at: "quán ăn nhỏ" }, { text: "= nấu ngon là đủ?", at: "nấu ngon" }, { text: "sáu nhánh, một quán", at: "sáu nhánh" }],
      },
      branches: [
        {
          label: "Giấy phép", icon: "file-text", sub: "ra phường hỏi", note: "hỏi trước, ký thuê sau", noteAt: "hỏi trước",
          lines: ["Nhánh đầu tiên: giấy phép.", "Bạn ra phường hỏi ba việc: đăng ký hộ kinh doanh, an toàn thực phẩm, và phòng cháy.", "Hỏi luôn cần giấy tờ gì, nộp ở đâu, chờ bao lâu.", "Quy định có thể thay đổi, nên hỏi trước rồi hãy ký hợp đồng thuê."],
          parts: [{ kind: "list", items: [it("hộ kinh doanh", "receipt"), it("an toàn thực phẩm", "shield"), it("phòng cháy", "bell")] }, { kind: "chips", items: [it("giấy tờ gì"), it("nộp ở đâu"), it("chờ bao lâu")] }],
        },
        {
          label: "Mặt bằng", icon: "map-pin", sub: "đếm khách giờ ăn", subAt: "giờ ăn", note: "tính theo ngày thường",
          lines: ["Nhánh thứ hai: mặt bằng.", "Đứng trước cửa vào giờ ăn, xem có bao nhiêu người đi qua.", "Rồi xem chỗ để xe, lối vào bếp, điện nước và đường thoát khói.", "Tiền thuê thì tính theo ngày thường, đừng tính theo tháng đông nhất."],
          parts: [{ kind: "cards", items: [it("chỗ để xe", "truck"), it("lối vào bếp", "store"), it("điện nước", "plug"), it("thoát khói", "factory")] }],
        },
        {
          label: "Thực đơn", icon: "book-open", sub: "ít món, chắc tay", subAt: "chắc tay", note: "bán chậm thì bỏ",
          lines: ["Nhánh thứ ba: thực đơn.", "Bắt đầu bằng vài món bạn nấu chắc tay, đừng ôm quá nhiều.", "Mỗi món ghi rõ định lượng, giá vốn và giá bán.", "Món nào bán chậm thì bỏ, để nguyên liệu luôn tươi."],
          parts: [{ kind: "tree", root: "Mỗi món", items: [it("định lượng", "list-checks"), it("giá vốn", "wallet"), it("giá bán", "tag")] }],
        },
        {
          label: "Nhân sự", icon: "users", sub: "rõ việc từng người", subAt: "rõ ai", note: "có người thay bạn", noteAt: "thay được bạn",
          lines: ["Nhánh thứ tư: nhân sự.", "Quán nhỏ vẫn cần rõ ai nấu, ai bưng, ai thu tiền.", "Viết quy trình ra giấy, để người mới vào làm theo được ngay.", "Và nên có một người thay được bạn trong bếp."],
          parts: [{ kind: "list", items: [it("nấu", "zap", "ai nấu"), it("bưng", "user", "ai bưng"), it("thu tiền", "wallet", "ai thu tiền")] }, { kind: "chips", items: [it("quy trình ra giấy"), it("người mới làm được", "", "người mới")] }],
        },
        {
          label: "Bán online", icon: "smartphone", sub: "khách tìm thấy quán", subAt: "khách tìm thấy", note: "ảnh đúng phần khách nhận", noteAt: "đúng với phần",
          lines: ["Nhánh thứ năm: bán online.", "Đưa quán lên bản đồ, để khách tìm thấy đường tới.", "Mở thêm ứng dụng giao đồ ăn, nhưng tính phí của họ vào giá trước.", "Ảnh món thì chụp thật, đúng với phần khách nhận."],
          parts: [{ kind: "list", items: [it("lên bản đồ", "map-pin"), it("giao đồ ăn", "truck"), it("tính phí vào giá", "percent", "tính phí"), it("ảnh chụp thật", "image", "ảnh món")] }],
        },
        {
          label: "Video", icon: "megaphone", sub: "quay bằng điện thoại", note: "ghi địa chỉ, giờ mở cửa", noteAt: "địa chỉ",
          lines: ["Nhánh thứ sáu: video quảng cáo.", "Quay bằng điện thoại ngay trong bếp: lúc nấu, lúc múc, lúc khách ăn.", "Mỗi video nói một món, và một lý do để ghé.", "Cuối video nhớ ghi địa chỉ và giờ mở cửa."],
          parts: [{ kind: "tree", root: "trong bếp", items: [it("lúc nấu", "zap"), it("lúc múc", "package"), it("khách ăn", "heart")] }, { kind: "chips", items: [it("một món"), it("một lý do")] }],
        },
      ],
      recap: {
        lines: ["Nhìn lại toàn bộ bản đồ.", "Giấy phép, mặt bằng, thực đơn, nhân sự, bán online và video: tất cả chạy cùng nhau.", "Lưu bản đồ này lại, rồi đánh dấu nhánh nào bạn còn thiếu.", "Món ngon cần cả quán cùng chạy đều."],
        closing: ["lưu lại, đánh dấu", "nhánh còn thiếu"], closingAt: "Lưu bản đồ",
      },
    },
  },
];

const writeAtomic = (file, text) => {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
};

/** Ghi data/script.json, storyboard.json, facts.md của project theo đề. `chat` mặc định = cổng LLM của Studio. */
export async function fillCanvasProject(dir, prompt, { chat = null } = {}) {
  const data = path.join(dir, "data");
  const preset = MAP_PRESETS.find((p) => p.match.test(prompt));
  const ask = chat || (async (messages) => (await import("./simple-draft.mjs")).callGemmaChat(messages, { timeoutMs: 120000 }));
  const outline = preset ? preset.outline : await draftOutline(prompt, ask);
  const base = JSON.parse(fs.readFileSync(path.join(data, "script.json"), "utf8"));
  const { script, storyboard } = buildCanvasMap(outline, base);
  const facts = outline.facts || ["Dàn ý do Studio viết theo mô tả của người dùng; chưa có nguồn ngoài, cần người đọc lại trước khi đăng.", "Video không nêu con số nào ngoài số người dùng đưa trong đề."];
  writeAtomic(path.join(data, "facts.md"), `# Facts — ${script.title}\n\n- Đề của người dùng: ${prompt}\n${facts.map((f) => `- ${f}`).join("\n")}\n`);
  writeAtomic(path.join(data, "script.json"), `${JSON.stringify(script, null, 2)}\n`);
  writeAtomic(path.join(data, "storyboard.json"), `${JSON.stringify(storyboard, null, 2)}\n`);
  return { ok: true, adapted: true, kit: "big-canvas", title: script.title, branches: outline.branches.length, source: preset ? "preset" : "llm" };
}

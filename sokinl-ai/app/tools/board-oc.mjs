// board-oc.mjs — chuẩn hoá bảng hình kit option-compare. KHUNG do Claude dựng; DSH điền (task c20-oc).
import { DANGLING_WORDS, spokenTokens, isGenericText, polishText, polishDisplay, cleanAnchors, anchorFor, clipWords } from "./board-util.mjs";
import { OPTION_ICONS } from "./draft-validate.mjs";

/** Bỏ dấu tiếng Việt, chữ thường, NFC. */
function fold(s) {
  return String(s ?? "")
    .normalize("NFC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

/** Từ đã bỏ dấu của 1 chuỗi. */
function foldWords(s) {
  return fold(s).split(/[^a-z0-9]+/).filter(Boolean);
}

/** Từ đầu của `s` có đọc trong `voice` không. */
function firstWordSpoken(s, voice) {
  const first = foldWords(s)[0];
  return !!first && foldWords(voice).includes(first);
}

/** Chữ sạch để so: bỏ dấu, bỏ dấu câu hai đầu. */
function cleanWord(w) {
  return fold(w).replace(/[^a-z0-9]+/g, "");
}

const NAME_MAX = 12; // theme.json `limits.name` của kit
const NAME_DANGLING = new Set([...DANGLING_WORDS, "có", "ở", "tại", "không", "cà"]); // «cà» chỉ có nghĩa khi đủ «cà phê»

/** Tên dài hơn 12 ký tự: rút theo cụm chẵn âm tiết (từ tiếng Việt phần lớn hai âm tiết), trùng tên khác thì lấy đuôi. */
export function shortName(raw, taken = []) {
  const words = String(raw ?? "").normalize("NFC").trim().split(/\s+/).filter(Boolean);
  const used = new Set(taken.map(fold));
  const fits = (ws) => ws.length > 0 && ws.join(" ").length <= NAME_MAX && !used.has(fold(ws.join(" ")));
  const trim = (ws) => {
    const out = [...ws];
    while (out.length > 1 && NAME_DANGLING.has(out[out.length - 1].toLowerCase())) out.pop();
    return out;
  };
  if (fits(words)) return words.join(" ");
  const sizes = [6, 4, 2, 1].filter((n) => n < words.length || n === 1);
  for (const n of sizes) {
    const head = words.slice(0, n);
    if (head.join(" ").length <= NAME_MAX && fits(trim(head))) return trim(head).join(" ");
  }
  for (const n of sizes) {
    const tail = words.slice(-n);
    if (fits(tail)) return tail.join(" ");
  }
  return "";
}

/** Tên lựa chọn thứ i (0-based). */
export function ocName(i, llmOption, optScene, hookScene, taken = []) {
  const voice = String(optScene?.voiceover ?? "");
  const rawName = typeof llmOption?.name === "string" ? llmOption.name.trim() : "";
  if (
    rawName &&
    rawName.length <= 12 &&
    !/[,;:]/.test(rawName) &&
    !isGenericText(rawName) &&
    firstWordSpoken(rawName, voice)
  ) {
    return rawName;
  }
  if (rawName.length > NAME_MAX && !/[,;:]/.test(rawName) && !isGenericText(rawName) && firstWordSpoken(rawName, voice)) {
    const short = shortName(rawName, taken);
    if (short) return short;
  }

  // a. Danh sách tên nằm trong lời hook, sau dấu ":" đầu tiên.
  const hook = String(hookScene?.voiceover ?? "");
  const colon = hook.indexOf(":");
  const body = (colon >= 0 ? hook.slice(colon + 1) : hook)
    .replace(/[.!?…\s]+$/u, "")
    .trim();
  if (body) {
    const parts = body
      .split(/\s*,\s*|\s+(?:và|hay|hoặc)\s+/iu)
      .map((p) => p.replace(/^[\s"'“”‘’()[\]{}.,;:!?…*]+|[\s"'“”‘’()[\]{}.,;:!?…*]+$/gu, "").trim())
      .filter(Boolean);
    for (const p of parts) {
      if (p.length <= 12 && firstWordSpoken(p, voice)) return p;
    }
  }

  // b. Cụm từ viết hoa (hoặc số) liên tiếp ở đầu lời cảnh option.
  const words = voice.trim().split(/\s+/).filter(Boolean);
  const caps = [];
  for (const w of words) {
    if (caps.length >= 2) break;
    if (!/^[\p{Lu}\p{N}]/u.test(w)) break;
    const bare = w.replace(/[,.;:!?…"'“”‘’()[\]{}]+$/u, "");
    if (!bare) break;
    if ([...caps, bare].join(" ").length > 12) break;
    caps.push(bare);
  }
  if (caps.length) return caps.join(" ");

  // c. Phần trước ":" của chữ trên màn hình.
  const onScreen = String(optScene?.on_screen_text ?? "");
  const head = onScreen.split(":")[0].trim();
  const clipped = clipWords(head, 12);
  if (clipped) return clipped;
  return `CÁCH ${i + 1}`;
}

/** Chip của 1 cảnh option. */
export function ocChips(board, optScene, name, repairs) {
  const sid = String(optScene?.id ?? "");
  const voice = String(optScene?.voiceover ?? "");
  const chips = [];
  const seen = new Set();

  for (const c of Array.isArray(board?.chips) ? board.chips : []) {
    const src = typeof c === "string" ? c : typeof c?.text === "string" ? c.text : "";
    const text = polishText(src, 19);
    if (!text) {
      repairs.push(`${sid} bỏ chip rỗng`);
      continue;
    }
    if (isGenericText(text)) {
      repairs.push(`${sid} bỏ chip chung chung "${text}"`);
      continue;
    }
    const key = fold(text);
    if (seen.has(key)) {
      repairs.push(`${sid} bỏ chip trùng "${text}"`);
      continue;
    }
    seen.add(key);
    const chip = { text };
    if (c && typeof c === "object" && c.at !== undefined) chip.at = c.at;
    chips.push(chip);
    if (chips.length >= 3) break;
  }
  if (chips.length) return chips;

  // Dự phòng: cắt vế từ chính lời đọc của cảnh.
  const nameWords = foldWords(name);
  const clauses = voice
    .split(/[,.;:]+/)
    .flatMap((v) => v.split(/\s+(?:nhưng|còn)\s+/iu))
    .map((v) => v.trim())
    .filter(Boolean);
  for (let clause of clauses) {
    let words = clause.split(/\s+/).filter(Boolean);
    while (words.length && ["nhưng", "còn", "và", "mà"].includes(cleanWord(words[0]))) words.shift();
    while (words.length && nameWords.includes(cleanWord(words[0]))) words.shift();
    clause = words.join(" ").trim();
    if (!clause || words.length < 2) continue;
    const text = polishText(clause, 19);
    if (!text || isGenericText(text) || seen.has(fold(text))) continue;
    seen.add(fold(text));
    const chip = { text };
    const at = anchorFor(clause, spokenTokens(voice));
    if (at !== undefined) chip.at = at;
    chips.push(chip);
    if (chips.length >= 2) break;
  }
  if (chips.length) {
    repairs.push(`${sid} dùng chip dự phòng từ lời cảnh`);
    return chips;
  }

  const safety = polishText(voice, 19) || polishText(name, 19);
  if (safety) {
    chips.push({ text: safety });
    repairs.push(`${sid} chip cuối lấy từ lời/tên`);
  }
  return chips;
}

/** Cảnh 1 (stack). */
export function ocStack(hookScene, board, names, repairs) {
  const voice = String(hookScene?.voiceover ?? "");
  const fv = fold(voice);
  const words = fv.split(/[^a-z0-9]+/).filter(Boolean);
  let unit = "LỰA CHỌN";
  if (/\blua chon\b/.test(fv)) unit = "LỰA CHỌN";
  else if (words.includes("cach")) unit = "CÁCH";
  else if (/\bcong cu\b/.test(fv) || words.includes("cong") && words.includes("cu")) unit = "CÔNG CỤ";
  else if (/\bphuong an\b/.test(fv)) unit = "PHƯƠNG ÁN";
  else if (/\bung dung\b/.test(fv)) unit = "ỨNG DỤNG";
  else if (words.includes("app")) unit = "APP";
  else if (words.includes("loai")) unit = "LOẠI";

  const tokens = spokenTokens(voice);
  const items = names.map((nm, i) => {
    const at = anchorFor(nm, tokens);
    return at === undefined ? { opt: i + 1 } : { opt: i + 1, at };
  });

  const alertText = polishText(
    String(board?.alert?.text ?? "").trim() || hookScene?.on_screen_text || "DỄ CHỌN NHẦM",
    18,
  );
  const alert = { text: alertText };
  if (board?.alert?.at !== undefined && board?.alert?.at !== null) alert.at = board.alert.at;

  return { id: hookScene?.id, type: "stack", count: { unit }, items, alert };
}

/** Cảnh cuối (pick hoặc outro). */
export function ocLast(lastScene, board, names, chipsByOpt, title, intent, repairs, rawNames = []) {
  const id = lastScene?.id;
  const voice = String(lastScene?.voiceover ?? "");
  const tokens = spokenTokens(voice);

  if (intent === "knowledge") {
    const src = [board?.line, lastScene?.on_screen_text, title]
      .find((v) => typeof v === "string" && v.trim());
    return { id, type: "outro", line: polishText(src || "", 40) };
  }

  const boardTitle = typeof board?.title?.text === "string" ? board.title.text.trim() : "";
  const titleText =
    boardTitle && !isGenericText(boardTitle) ? polishText(boardTitle, 40) : "CHỌN NHANH";
  const head = { text: titleText };
  if (board?.title?.at !== undefined && board?.title?.at !== null) head.at = board.title.at;
  else {
    const at = anchorFor(titleText, tokens);
    if (at !== undefined) head.at = at;
  }

  // Khoá so tên lựa chọn: bỏ dấu, bỏ khoảng trắng và dấu câu.
  const nameKeys = new Set([...names, ...rawNames].filter(Boolean).map((nm) => fold(nm).replace(/[^a-z0-9]+/g, "")));
  const nameKey = (s) => fold(s).replace(/[^a-z0-9]+/g, "");

  const rows = names.map((nm, i) => {
    const llmRow = (Array.isArray(board?.rows) ? board.rows : [])
      .find((r) => r && Number(r.opt) === i + 1);
    let text = "";
    let at;
    if (typeof llmRow?.text === "string") {
      const cand = polishText(llmRow.text, 28);
      if (cand && !isGenericText(cand)) {
        if (nameKeys.has(nameKey(cand))) {
          // LLM lặp tên lựa chọn thay vì "khi nào chọn" → bỏ, dùng dự phòng.
          repairs.push(`${id} bỏ dòng ${i + 1} lặp tên lựa chọn "${cand}"`);
        } else {
          text = cand;
          if (llmRow.at !== undefined) at = llmRow.at;
        }
      }
    }
    if (!text) {
      const chip = chipsByOpt?.[i]?.[0]?.text;
      if (chip) text = chip;
    }
    if (!text) {
      const other = names.find((x, j) => j !== i && fold(x) !== fold(nm));
      text = i === names.length - 1 ? "?" : other || "?";
      repairs.push(`${id} dòng ${i + 1} dùng chữ dự phòng "${text}"`);
    }
    const row = { opt: i + 1, text };
    if (at !== undefined) row.at = at;
    return row;
  });

  return { id, type: "pick", title: head, rows };
}

/** @returns {{ options: object[], scenes: object[], repairs: string[] }} */
export function normalizeOptionCompareBoard({ scenes = [], boards = [], options = [], title = "", intent = "comparison" } = {}) {
  const src = Array.isArray(scenes) ? scenes : [];
  const repairs = [];
  if (src.length < 3) return { options: [], scenes: [], repairs: ["quá ít cảnh"] };

  const N = Math.max(0, src.length - 2);
  const names = [];
  for (let i = 0; i < N; i++) {
    names[i] = ocName(i, options?.[i], src[i + 1], src[0], names.slice(0, i));
  }

  const outOptions = names.map((nm, i) => {
    const given = options?.[i]?.icon;
    const icon = OPTION_ICONS.includes(given) ? given : OPTION_ICONS[i % OPTION_ICONS.length];
    return { name: nm, icon };
  });

  const tokenOf = (s) => spokenTokens(s?.voiceover ?? "");
  const optionScenes = names.map((nm, i) => {
    const sc = src[i + 1];
    const optScene = { id: sc.id, type: "option", opt: i + 1 };
    const at = anchorFor(nm, tokenOf(sc));
    if (at !== undefined) optScene.at = at;
    optScene.chips = ocChips(boards?.[i + 1], sc, nm, repairs);
    return optScene;
  });

  const chipsByOpt = optionScenes.map((s) => s.chips);
  const last = src[src.length - 1];
  const built = [
    ocStack(src[0], boards?.[0], names, repairs),
    ...optionScenes,
    ocLast(last, boards?.[src.length - 1], names, chipsByOpt, title, intent, repairs, (options || []).map((o) => o?.name)),
  ];

  const polished = built.map((sc, idx) => {
    const scene = src[idx];
    const display = polishDisplay(sc, 40);
    return cleanAnchors(display, tokenOf(scene), repairs, String(scene?.id ?? ""));
  });

  return { options: outOptions, scenes: polished, repairs };
}

export { OPTION_ICONS };

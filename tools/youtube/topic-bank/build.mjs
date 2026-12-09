// CLI build kho chủ đề kit video: chia lô 6 kit, gọi codex, validate, ghi kho MỘT lần.
//
//   node tools/youtube/topic-bank/build.mjs --all | --missing | --kit <id> [--next] [--dry-run] [--limit N]
//
// Luật: lô hỏng thì bỏ lô đó (không ghi một phần); cuối cùng ghi kho một lần qua `writeBank`
// (atomic sẵn có); in đúng một dòng tổng kết `TOPIC-BANK ok=<bool> kits=<n> topics=<n> errors=<n>`.

import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { buildBatchPrompt, chunkKits, parseBatchResponse } from "./prompt.mjs";
import { validateKitTopics } from "./schema.mjs";
import { callCodex as defaultCallCodex } from "./codex.mjs";
import { readBank as defaultReadBank, writeBank as defaultWriteBank } from "./store.mjs";
import { redact } from "../user-loop/brain.mjs";

export const BATCH_SIZE = 6;
export const TOPICS_PER_KIT = 3;
export const MAX_RETRIES = 2;
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const DEFAULT_BANK_FILE = path.join(ROOT, ".agents", "state", "kit-topic-bank.json");

const MAX_PROMPT_ERRORS = 40;
const MAX_REPORTED_BATCH_ERRORS = 12;

function kitIdOf(kit) {
  if (typeof kit === "string") return kit.trim();
  if (kit && typeof kit === "object" && typeof kit.id === "string") return kit.id.trim();
  return "";
}

function normalizeKits(kits) {
  const list = Array.isArray(kits) ? kits : [];
  const out = [];
  const seen = new Set();
  for (const kit of list) {
    const id = kitIdOf(kit);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(typeof kit === "string" ? { id } : kit);
  }
  return out;
}

function topicsOf(bank, kitId) {
  const topics = bank?.kits?.[kitId]?.topics;
  return Array.isArray(topics) ? topics : [];
}

function titlesOf(bank, kitId) {
  return topicsOf(bank, kitId)
    .map((topic) => (typeof topic?.title === "string" ? topic.title : null))
    .filter((title) => title !== null);
}

function isoNow(now) {
  const value = typeof now === "function" ? now() : now;
  const date = value instanceof Date ? value : new Date(value ?? Date.now());
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

export const USAGE =
  "node tools/youtube/topic-bank/build.mjs --all | --missing | --kit <id> [--next] [--dry-run] [--limit N]";

/**
 * Bóc tham số dòng lệnh. Không ném; lỗi dùng chung nằm trong `errors`.
 * Cú pháp yêu cầu ĐÚNG MỘT selector (--all | --missing | --kit <id>): không có selector
 * hoặc nhiều selector cùng lúc đều là lỗi cú pháp, không có mặc định.
 * @param {string[]} argv
 */
export function parseArgs(argv) {
  const args = (Array.isArray(argv) ? argv : []).map((arg) => String(arg));
  const opts = { mode: null, kitId: null, next: false, dryRun: false, limit: null, errors: [] };

  opts.next = args.includes("--next");
  opts.dryRun = args.includes("--dry-run");

  const known = new Set(["--all", "--missing", "--kit", "--next", "--dry-run", "--limit"]);

  const selectors = [];
  if (args.includes("--all")) selectors.push("--all");
  if (args.includes("--missing")) selectors.push("--missing");

  const kitAt = args.indexOf("--kit");
  if (kitAt !== -1) selectors.push("--kit");

  if (selectors.length === 0) {
    opts.errors.push(`thiếu selector: cần đúng một trong --all | --missing | --kit <id>\n  ${USAGE}`);
  } else if (selectors.length > 1) {
    opts.errors.push(
      `chỉ dùng một selector, nhận ${selectors.join(" + ")}\n  ${USAGE}`,
    );
  }

  if (kitAt !== -1) {
    const value = args[kitAt + 1];
    if (!value || value.startsWith("--")) {
      opts.errors.push("--kit cần một mã kit");
    } else if (selectors.length === 1) {
      opts.mode = "kit";
      opts.kitId = value;
    }
  }

  const limitAt = args.indexOf("--limit");
  if (limitAt !== -1) {
    const raw = args[limitAt + 1];
    const value = Number(raw);
    if (!raw || raw.startsWith("--") || !Number.isInteger(value) || value <= 0) {
      opts.errors.push(`--limit cần số nguyên dương, nhận "${raw ?? ""}"`);
    } else {
      opts.limit = value;
    }
  }

  for (const arg of args) {
    if (arg.startsWith("--") && !known.has(arg)) opts.errors.push(`tham số lạ: ${arg}`);
  }

  if (selectors.length === 1 && selectors[0] !== "--kit") opts.mode = selectors[0].slice(2);

  if (opts.next && opts.mode !== "kit") opts.errors.push("--next chỉ dùng cùng --kit <id>");
  return opts;
}

/**
 * Chạy một lượt build.
 * @param {{ argv?: string[], deps?: object }} [params]
 * @returns {Promise<{ ok: boolean, written: number, errors: string[] }>}
 */
export async function runBuild({ argv = [], deps = {} } = {}) {
  const log = typeof deps.log === "function" ? deps.log : (line) => console.log(line);
  const err = typeof deps.err === "function" ? deps.err : (line) => process.stderr.write(`${line}\n`);
  const bankFile = deps.bankFile || DEFAULT_BANK_FILE;
  const readBank = deps.readBank || defaultReadBank;
  const writeBank = deps.writeBank || defaultWriteBank;
  const callCodex = deps.callCodex || defaultCallCodex;
  const now = deps.now || (() => new Date());

  const opts = parseArgs(argv);
  const errors = [...opts.errors];

  const finish = (result) => {
    log(
      `TOPIC-BANK ok=${result.ok} kits=${result.writtenKits} topics=${result.written} errors=${result.errors.length}`,
    );
    return { ok: result.ok, written: result.written, errors: result.errors, exitCode: result.ok ? 0 : 1 };
  };

  // Lỗi cú pháp: in ra stderr, exit 2, KHÔNG đọc kho, KHÔNG gọi gateway, KHÔNG ghi.
  if (errors.length) {
    for (const line of errors) err(line);
    return { ok: false, written: 0, errors, exitCode: 2 };
  }

  let kits;
  try {
    kits = normalizeKits(deps.kits ?? (await import("../../../sokinl-ai/app/kits.mjs")).KIT_LIST);
  } catch (err) {
    errors.push(redact(`không đọc được danh sách kit: ${err?.message ?? err}`));
    return finish({ ok: false, written: 0, writtenKits: 0, errors });
  }

  let bank;
  try {
    bank = readBank(bankFile);
  } catch (err) {
    errors.push(redact(`không đọc được kho: ${err?.message ?? err}`));
    return finish({ ok: false, written: 0, writtenKits: 0, errors });
  }

  const byId = new Map(kits.map((kit) => [kit.id, kit]));
  let targetIds;
  if (opts.mode === "all") {
    targetIds = kits.map((kit) => kit.id);
  } else if (opts.mode === "missing") {
    targetIds = kits
      .filter((kit) => topicsOf(bank, kit.id).length !== TOPICS_PER_KIT)
      .map((kit) => kit.id);
  } else {
    if (!byId.has(opts.kitId)) {
      errors.push(`không có kit "${opts.kitId}" trong danh sách kit`);
      return finish({ ok: false, written: 0, writtenKits: 0, errors });
    }
    targetIds = [opts.kitId];
  }

  if (opts.limit && targetIds.length > opts.limit) targetIds = targetIds.slice(0, opts.limit);

  // Title đã có trong kho của các kit khác + title vừa nhận trong lượt này.
  const runTitles = [];
  const seenTitlesFor = (kitId, batchTitles = []) => {
    const seen = [];
    for (const otherId of Object.keys(bank?.kits ?? {})) {
      if (otherId === kitId) continue;
      seen.push(...titlesOf(bank, otherId));
    }
    seen.push(...runTitles, ...batchTitles);
    // --next: bộ 3 mới không được lặp lại chính bộ 3 cũ của kit này.
    if (opts.next && kitId === opts.kitId) seen.push(...titlesOf(bank, kitId));
    return seen;
  };

  const accepted = new Map();

  for (const batch of chunkKits(targetIds, BATCH_SIZE)) {
    const batchKits = batch.map((id) => byId.get(id));
    const basePrompt = buildBatchPrompt(batchKits);
    const avoidLine =
      opts.next && batch.includes(opts.kitId)
        ? [
            "KHÔNG ĐƯỢC TRÙNG các đề bài cũ của kit này (bộ mới phải khác hẳn):",
            ...titlesOf(bank, opts.kitId).map((title) => `- ${title}`),
          ].join("\n")
        : "";
    const promptHead = avoidLine ? `${basePrompt}\n\n${avoidLine}\n` : basePrompt;

    let batchOk = false;
    let batchTopics = null;
    let batchErrors = [];

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      const prompt =
        attempt === 0
          ? promptHead
          : `${promptHead}\n\nLÔ TRƯỚC SAI. SỬA ĐÚNG CÁC LỖI SAU RỒI TRẢ LẠI ĐỦ JSON CHO ${batch.length} KIT:\n${batchErrors
              .slice(0, MAX_PROMPT_ERRORS)
              .map((line) => `- ${line}`)
              .join("\n")}\n`;

      let text;
      try {
        text = await callCodex(prompt);
      } catch (err) {
        batchErrors = [`lô ${batch.join(", ")}: gọi codex lỗi: ${redact(err?.message ?? err)}`];
        continue;
      }

      const parsed = parseBatchResponse(text, batch);
      const candidate = {};
      const validationErrors = [];
      const batchTitles = [];

      for (const id of batch) {
        const list = parsed.topicsByKit[id];
        if (!Array.isArray(list)) continue; // parseBatchResponse đã báo thiếu kit
        // validateKitTopics gọi validateTopic cho từng chủ đề với seenTitles truyền vào.
        const verdict = validateKitTopics(list, {
          kitId: id,
          otherTitles: seenTitlesFor(id, batchTitles),
        });
        if (!verdict.ok) {
          validationErrors.push(...verdict.errors);
          continue;
        }
        candidate[id] = list;
        batchTitles.push(...list.map((topic) => topic.title));
      }

      const nextErrors = [...parsed.errors, ...validationErrors];
      for (const id of batch) {
        if (candidate[id]) continue;
        if (!nextErrors.some((line) => line.includes(id))) {
          nextErrors.push(`kit "${id}" chưa qua kiểm tra`);
        }
      }

      if (nextErrors.length === 0 && batch.every((id) => candidate[id])) {
        batchOk = true;
        batchTopics = candidate;
        break;
      }

      batchErrors = nextErrors;
    }

    if (batchOk && batchTopics) {
      for (const [id, topics] of Object.entries(batchTopics)) {
        accepted.set(id, topics);
        for (const topic of topics) runTitles.push(topic.title);
      }
    } else {
      errors.push(`lô ${batch.join(", ")}: bỏ sau ${MAX_RETRIES + 1} lần gọi, ${batchErrors.length} lỗi`);
      errors.push(...batchErrors.slice(0, MAX_REPORTED_BATCH_ERRORS));
    }
  }

  const written = [...accepted.values()].reduce((sum, topics) => sum + topics.length, 0);
  let writeFailed = false;

  if (accepted.size > 0 && !opts.dryRun) {
    const stamp = isoNow(now);
    const nextBank = structuredClone(bank);
    nextBank.schemaVersion = nextBank.schemaVersion ?? 1;
    nextBank.kits = nextBank.kits ?? {};
    for (const [id, topics] of accepted) {
      const previous = nextBank.kits[id] ?? {};
      const entry = {
        ...previous,
        kitId: id,
        generation:
          opts.next && id === opts.kitId
            ? (Number(previous.generation) || 0) + 1
            : Number(previous.generation) || 1,
        topics: topics.map((topic) => ({ ...topic, status: topic?.status ?? "new" })),
      };
      delete entry.needsNextGeneration;
      nextBank.kits[id] = entry;
    }
    nextBank.updatedAt = stamp;
    try {
      writeBank(bankFile, nextBank);
    } catch (err) {
      writeFailed = true;
      errors.push(redact(`không ghi được kho: ${err?.message ?? err}`));
    }
  }

  return finish({
    ok: errors.length === 0,
    written: writeFailed ? 0 : written,
    writtenKits: writeFailed ? 0 : accepted.size,
    errors,
  });
}

const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  runBuild({ argv: process.argv.slice(2), deps: {} })
    .then((result) => {
      process.exitCode = result.exitCode ?? (result.ok ? 0 : 1);
    })
    .catch((err) => {
      process.stderr.write(`${redact(err?.message ?? err)}\n`);
      process.exitCode = 1;
    });
}

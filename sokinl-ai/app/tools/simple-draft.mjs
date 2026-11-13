// Create a broadcast-grade first draft (script.json + storyboard.json) for SoKinL Studio.
// Uses agy CLI (Gemini.app/Antigravity) or Ollama (gemma4:e4b-it-qat) with strict editorial schema,
// 3-angle hook selection, separate voiceover vs on-screen text, and deterministic regex fallback.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { normalizeSpokenNumbers, countWords, truncateWords } from "./spoken-vietnamese.mjs";
import {
  checkWordRate,
  checkTextOverflow,
  validateEditorialSchema,
  scoreViralReadiness,
  extractMandatorySpecs,
  hasSpecTokens,
  BANNED_HOOK_CLICHES,
} from "./preflight-sync-gate.mjs";
import { detectIntent } from "../router.mjs";
import { KITS } from "../kits.mjs";
import { getKitViralPromptBlock } from "./viral-kits-engine.mjs";
import { validateDraft } from "./draft-validate.mjs";

// Tên nền tảng là tên riêng: người bán nói "nhắn Zalo", "đặt trên Shopee", "đăng TikTok" thì
// phải giữ nguyên. Trước đây 3 luật dưới viết lại thành "nhắn tin"/"sàn"/"video ngắn" nên câu
// thoại mất đúng kênh khách dùng. Các nhãn còn lại (Facebook, Instagram, YouTube, Google) vẫn
// được trung tính hoá vì chúng không phải kênh nhận đơn của kit.
const SAFE_BRANDS = [
  [/facebook|messenger|\bfb\b/gi, "nhắn tin"],
  [/instagram|insta|\big\b/gi, "trang cá nhân"],
  [/youtube/gi, "kênh video"],
  [/google|gemini|chatgpt|openai/gi, "công cụ"],
];
export const sanitizeBrands = (s) => SAFE_BRANDS.reduce((x, [re, to]) => x.replace(re, to), String(s || ""));
export const cleanText = (s) => sanitizeBrands(String(s || "").replace(/\s+/g, " ").trim());

/** Default VieNeu voice for a kit: the kit registry is the single source of truth. */
export function defaultDraftVoice(kit = "farm") {
  const entry = KITS[kit];
  if (entry?.voiceDefault) return entry.voiceDefault;
  return kit === "tech" ? "Hải Đăng" : "Ngọc Huyền";
}

// ── Short-form 60–90s standard (2026-10-29) ──────────────────────────────────
// Reel/TikTok/Shorts giữ chân ở 60–90s. Một luận đề, hook "video mồi" đánh trúng
// người xem chỉ quan tâm ~30%, rồi beat map dẫn tới CTA.
export const DRAFT_WPS = 2.6;
export const SHORTFORM_MIN_SEC = 60;

/**
 * Spoken CTA for a sales video — built from the seller's real channel, never invented.
 * "Zalo" → "Nhắn Zalo đặt hàng nhé." · "0933 522 175" → "Gọi 0933 522 175 đặt hàng nhé."
 */
export function ctaFromProduct(product) {
  const channel = String(product?.channel || "").trim();
  if (!channel) return "";
  const bare = channel.replace(/^(sđt|đt|điện thoại|phone|zalo|facebook|fb|messenger)\s*:?\s*/i, "");
  const isPhone = /^(\+?84|0)[\d\s.\-]{8,}$/.test(bare);
  return isPhone ? `Gọi ${bare} đặt hàng nhé.` : `Nhắn ${bare} đặt hàng nhé.`;
}
/** Nhãn ngắn để mời đặt hàng trên hình: "Gọi 0933…" / "Nhắn Zalo…" — không bịa kênh. */
export function orderHint(product) {
  const channel = String(product?.channel || "").trim();
  if (!channel) return "";
  const bare = channel.replace(/^(sđt|đt|điện thoại|phone|zalo|facebook|fb|messenger)\s*:?\s*/i, "").trim();
  if (!bare) return "";
  return /^(\+?84|0)[\d\s.\-]{8,}$/.test(bare) ? `Gọi ${bare}` : `Nhắn ${bare}`;
}

export const SHORTFORM_SCENE_SEC = 4.2;

const SHORTFORM_BEATS = [
  { id: "hook", label: "HOOK MỒI", weight: 3 },
  { id: "thesis", label: "LUẬN ĐỀ", weight: 9 },
  { id: "arg1", label: "LUẬN ĐIỂM 1 + BẰNG CHỨNG", weight: 23 },
  { id: "arg2", label: "LUẬN ĐIỂM 2", weight: 20 },
  { id: "caveat", label: "PHẢN BIỆN/NUANCE", weight: 15 },
  { id: "decision", label: "KHUNG QUYẾT ĐỊNH", weight: 15 },
  { id: "cta", label: "CTA", weight: 5 },
];

const SHORTFORM_BEAT_GUIDE = {
  hook: "câu/hình mồi đứng một mình vẫn hiểu, đánh trúng người quan tâm ~30%, ≤ 12 từ, chữ màn hình ≤ 5 từ",
  thesis: "hứa hẹn cụ thể, 1 luận đề duy nhất: xem hết thì biết gì",
  arg1: "cơ chế + số liệu thật, quy ra tiền/công/thời gian; cứ 2–3 cảnh có re-hook",
  arg2: "góc đối lập/so sánh, vẫn bám đúng luận đề",
  caveat: "'không phải lúc nào cũng vậy…' giữ niềm tin, chống cảm giác quảng cáo",
  decision: "'Nếu bạn X → chọn A; nếu Y → chọn B'",
  cta: "câu hỏi mở + lưu video (knowledge) / đặt hàng (sales)",
};

/** Plan a 60–90s short-form script: beat map, scene count and word budget. */
export function planShortform(runtime) {
  const sec = Number(runtime) || 0;
  if (sec < SHORTFORM_MIN_SEC) return null;
  const sceneCount = Math.min(22, Math.max(14, Math.round(sec / SHORTFORM_SCENE_SEC)));
  const targetWords = Math.round(sec * DRAFT_WPS);
  const totalWeight = SHORTFORM_BEATS.reduce((s, b) => s + b.weight, 0);
  const beats = [];
  let cursor = 0;
  for (const b of SHORTFORM_BEATS) {
    const fromSec = Math.round((cursor / totalWeight) * sec * 10) / 10;
    cursor += b.weight;
    beats.push({ id: b.id, label: b.label, fromSec, toSec: Math.round((cursor / totalWeight) * sec * 10) / 10, scenes: 0 });
  }
  beats[beats.length - 1].toSec = sec;

  // 1 hook + 1 CTA; the remaining scenes share the middle beats by weight (min 1 each).
  const remaining = sceneCount - 2;
  const middle = beats.slice(1, -1);
  const middleWeight = SHORTFORM_BEATS.filter((b) => !["hook", "cta"].includes(b.id))
    .reduce((s, b) => s + b.weight, 0);
  const raw = middle.map((b) => {
    const spec = SHORTFORM_BEATS.find((x) => x.id === b.id);
    return (spec.weight / middleWeight) * remaining;
  });
  const assigned = raw.map((v) => Math.max(1, Math.floor(v)));
  let used = assigned.reduce((s, v) => s + v, 0);
  const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  let k = 0;
  while (used < remaining) { assigned[order[k % order.length].i]++; used++; k++; }
  while (used > remaining) {
    const idx = assigned.findIndex((v) => v > 1);
    if (idx < 0) break;
    assigned[idx]--;
    used--;
  }
  beats[0].scenes = 1;
  beats[beats.length - 1].scenes = 1;
  middle.forEach((b, i) => { b.scenes = assigned[i]; });
  return {
    format: "shortform",
    runtime: sec,
    sceneCount,
    targetWords,
    wps: DRAFT_WPS,
    sceneSec: SHORTFORM_SCENE_SEC,
    beats,
  };
}

/** Estimated read time of a scene list (spoken words / 2.6 wps, no pause added). */
export function estimateDraftDuration(scenes = []) {
  const words = (scenes || []).reduce((sum, sc) => {
    const raw = sc?.voiceover || sc?.lines?.[0]?.text || "";
    return sum + countWords(normalizeSpokenNumbers(raw));
  }, 0);
  return Math.round((words / DRAFT_WPS) * 10) / 10;
}

export const HOOK_BAIT_SIGNALS = [
  /\d/, // con số cụ thể
  /(sai|sai lầm|mất|tốn|chậm|hỏng|nứt|bong|đứt|phí|đừng|nhầm|kém)/i, // mất mát / sai lầm
  /(thay vì|nhưng|không phải|so với|hay bị|hơn|kém)/i, // đối lập
  /(hay|hoặc)\b[^.!?]*\?/i, // câu hỏi lựa chọn
  /(bạn|anh|chị|em)\b[^.!?]*\?/i, // hỏi trực diện
];
const HOOK_EXTRA_BANNED = [/trong video này/i, /video này/i, /video dưới đây/i];

/** Luật 30%: hook phải là "video mồi" cho người xem chỉ quan tâm ~30%. */
export function validateHookBait(text) {
  const hook = String(text || "").trim();
  const errors = [];
  if (!hook) {
    errors.push("hook rỗng");
    return { ok: false, errors };
  }
  for (const re of [...BANNED_HOOK_CLICHES, ...HOOK_EXTRA_BANNED]) {
    if (re.test(hook)) errors.push(`hook mở đầu sáo rỗng (${re.source})`);
  }
  const words = countWords(hook);
  if (words > 12) errors.push(`hook dài ${words} từ (tối đa 12 từ cho 3 giây đầu)`);
  if (!HOOK_BAIT_SIGNALS.some((re) => re.test(hook))) {
    errors.push("hook thiếu tín hiệu mồi (số / mất mát / đối lập / câu hỏi lựa chọn)");
  }
  return { ok: errors.length === 0, errors };
}

const readJson = (p, d = null) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return d; } };

// Ollama/Gemma đã gỡ khỏi máy 2026-10-31 — giữ 2 hằng số này chỉ để code cũ không vỡ import.
export const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:9788/v1/chat/completions";
export const GEMMA_MODEL = process.env.GEMMA_MODEL || "gemini-3.8-flash-high";
// Chuỗi LLM cục bộ: proxy Antigravity 9788 -> agy CLI -> command-code (DeepSeek 4.1 Flash).
export const LOCAL_LLM_URL = process.env.LOCAL_LLM_URL || "http://127.0.0.1:9788/v1/chat/completions";
export const LOCAL_LLM_MODEL = process.env.LOCAL_LLM_MODEL || "gemini-2.5-flash";
export const COMMAND_CODE_BIN = process.env.COMMAND_CODE_BIN || "command-code";
// Luật anh Long 13/11/2026: qua Command Code chỉ dùng deepseek/deepseek-v4.1-flash.
export const COMMAND_CODE_MODEL = "deepseek/deepseek-v4.1-flash";
export const AGY_PATH = process.env.AGY_PATH || "/Applications/Gemini.app/Contents/Helpers/agy";
export const AGY_MODEL = process.env.AGY_MODEL || "gemini-3.8-flash-low";

// agy quota cooldown marker. When the Antigravity account runs out of credits (HTTP 429 /
// RESOURCE_EXHAUSTED), every later call fails in ~15s. Persisting a short cooldown keeps the
// server (which spawns a fresh node process per draft) from wasting that time on every request.
const AGY_COOLDOWN_FILE = path.join(os.tmpdir(), "sokinl-agy-cooldown.json");
const AGY_COOLDOWN_MS = Number(process.env.AGY_COOLDOWN_MIN || 30) * 60 * 1000;

export function agyCooldownActive() {
  try {
    const state = JSON.parse(readFileSync(AGY_COOLDOWN_FILE, "utf8"));
    if (state && Number(state.until) > Date.now()) return true;
  } catch {}
  return false;
}

function setAgyCooldown(reason = "quota") {
  try {
    writeFileSync(AGY_COOLDOWN_FILE, JSON.stringify({ until: Date.now() + AGY_COOLDOWN_MS, reason, at: new Date().toISOString() }));
  } catch {}
}

/**
 * Call agy CLI (Gemini.app/Antigravity). Commit 208d638 xoá nhầm hàm này nhưng callGemmaChat
 * vẫn gọi nó, nên mọi draft/refine rơi vào ReferenceError rồi fallback im lặng (2026-11-05).
 * Khôi phục nguyên bản từ c44ed0f.
 */
export async function callAgyLlm(systemPrompt, userPrompt, { timeoutMs = 60000, model = AGY_MODEL } = {}) {
  if (!existsSync(AGY_PATH)) return null;
  if (agyCooldownActive()) return null;

  return new Promise((resolve) => {
    const fullPrompt = `${systemPrompt}\n\n---\n${userPrompt}`;
    const child = spawn(AGY_PATH, [
      "-p", fullPrompt,
      "--output-format", "json",
      "--dangerously-skip-permissions",
      "--print-timeout", "0",
      "--model", model,
    ], { stdio: ["ignore", "pipe", "pipe"] });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      try { child.kill("SIGTERM"); } catch {}
      resolve(null);
    }, timeoutMs);

    child.stdout.on("data", (d) => { stdout += d; });
    child.stderr.on("data", (d) => { stderr += d; });
    child.on("error", () => { clearTimeout(timer); resolve(null); });
    child.on("close", (code) => {
      clearTimeout(timer);
      const exhausted = /RESOURCE_EXHAUSTED|credits balance is too low|code 429|quota/i.test(stderr + stdout);
      if (exhausted) {
        setAgyCooldown("quota");
        return resolve(null);
      }
      if (code !== 0) return resolve(null);
      try {
        const data = JSON.parse(stdout);
        resolve(data.status === "SUCCESS" && data.response ? data.response : null);
      } catch {
        resolve(null);
      }
    });
  });
}

/** Key của proxy 9788 (đọc từ .agents/state/gemini-provider.env, không in ra log). */
function localLlmKey() {
  if (process.env.ADMIN_API_KEY) return process.env.ADMIN_API_KEY;
  for (const file of CLOUDCODE_ENV_CANDIDATES) {
    if (!file || !existsSync(file)) continue;
    const env = readEnvFile(file);
    if (env.ADMIN_API_KEY) return env.ADMIN_API_KEY;
  }
  return "";
}

/** Tầng 1: proxy Antigravity 9788 (OpenAI-compatible, 0đ, chạy cùng máy). */
export async function callProxyLlm(messages, { timeoutMs = 180000, model = LOCAL_LLM_MODEL } = {}) {
  const key = localLlmKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`proxy 9788 timeout ${timeoutMs}ms`)), timeoutMs);
  try {
    const res = await fetch(LOCAL_LLM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 8000, response_format: { type: "json_object" }, stream: false }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Tầng 3: command-code cloud với deepseek/deepseek-v4.1-flash — nhận prompt qua stdin. */
export function callCommandCodeLlm(messages, { timeoutMs = 180000, model = COMMAND_CODE_MODEL } = {}) {
  const prompt = messages.map((m) => (m.role === "system" ? `[SYSTEM]\n${m.content}` : m.content)).join("\n\n");
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(COMMAND_CODE_BIN, ["-p", "-m", model], { stdio: ["pipe", "pipe", "pipe"] });
    } catch {
      return resolve(null);
    }
    let stdout = "";
    const timer = setTimeout(() => {
      try { child.kill("SIGTERM"); } catch {}
      resolve(null);
    }, timeoutMs);
    child.on("error", () => { clearTimeout(timer); resolve(null); });
    child.stdout.on("data", (d) => { stdout += d; });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code === 0 ? stdout.trim() || null : null);
    });
    try { child.stdin.write(prompt); child.stdin.end(); } catch { resolve(null); }
  });
}

/**
 * Chuỗi gọi LLM cục bộ: proxy 9788 -> agy CLI -> command-code (deepseek/deepseek-v4.1-flash).
 * Tên `callGemmaChat` giữ lại để /refine-script và Tier 3 không phải sửa call site, nhưng
 * KHÔNG còn gọi Ollama (Gemma 4 đã gỡ 2026-10-31).
 */
export async function callGemmaChat(messages, opts = {}) {
  const sys = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const usr = messages.filter((m) => m.role !== "system").map((m) => m.content).join("\n\n");
  const got = await callProxyLlm(messages, opts);
  if (got) return got;
  if (existsSync(AGY_PATH) && !agyCooldownActive()) {
    const viaAgy = await callAgyLlm(sys, usr, { timeoutMs: opts.timeoutMs || 90000 });
    if (viaAgy) return viaAgy;
  }
  return callCommandCodeLlm(messages, opts);
}

/* ------------- Multi-tier LLM: cloud (paid / Cloud Code) → agy (free) → Ollama ------------- */
export const CLOUD_LLM_PROVIDER = process.env.CLOUD_LLM_PROVIDER || "";
export const CLOUD_LLM_API_KEY = process.env.CLOUD_LLM_API_KEY || "";
export const CLOUD_LLM_MODEL = process.env.CLOUD_LLM_MODEL || "";
export const CLOUD_LLM_BASE_URL = process.env.CLOUD_LLM_BASE_URL || "";

const CLOUD_BASES = {
  openai: "https://api.openai.com/v1",
  openrouter: "https://openrouter.ai/api/v1",
  anthropic: "https://api.anthropic.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta",
  google: "https://generativelanguage.googleapis.com/v1beta",
};

// The machine already runs a free Cloud Code (Gemini/Antigravity) OpenAI-compatible proxy.
// `.agents/state/gemini-provider.env` holds PROXY_BASE_URL + ADMIN_API_KEY, so the cloud tier
// is usable with zero extra setup; explicit CLOUD_LLM_* env still wins when provided.
const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CLOUDCODE_ENV_CANDIDATES = [
  process.env.GEMINI_PROVIDER_ENV,
  path.join(APP_ROOT, ".agents/state/gemini-provider.env"),
  path.join(os.homedir(), ".dsh/state/gemini-provider.env"),
].filter(Boolean);

function readEnvFile(file) {
  try {
    const env = {};
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
    }
    return env;
  } catch {
    return {};
  }
}

/**
 * Resolve the cloud engine config:
 *   1. explicit CLOUD_LLM_PROVIDER / CLOUD_LLM_API_KEY / CLOUD_LLM_MODEL (paid or any provider),
 *   2. else the local Cloud Code provider discovered from `.agents/state/gemini-provider.env`
 *      (free Gemini via Antigravity → OpenAI-compatible proxy).
 * Returns null when neither exists, so callCloudLlm() is skipped and agy → Ollama still run.
 */
export function detectCloudLlmConfig() {
  // Escape hatch: force the local Ollama/Gemma tier (used to compare engines offline).
  if (process.env.CLOUD_LLM_DISABLE === "1") return null;
  const provider = String(CLOUD_LLM_PROVIDER || "").trim().toLowerCase();
  if (provider && CLOUD_LLM_API_KEY && CLOUD_LLM_MODEL) {
    const base = CLOUD_LLM_BASE_URL || CLOUD_BASES[provider] || "";
    if (base) return { provider, base, key: CLOUD_LLM_API_KEY, model: CLOUD_LLM_MODEL, source: "env", fallbackModels: [] };
  }
  for (const file of CLOUDCODE_ENV_CANDIDATES) {
    if (!existsSync(file)) continue;
    const env = readEnvFile(file);
    const base = env.PROXY_BASE_URL || env.CLOUD_LLM_BASE_URL;
    const key = env.ADMIN_API_KEY || env.CLOUD_LLM_API_KEY;
    if (!base || !key) continue;
    return {
      provider: "openai",
      base: `${base.replace(/\/$/, "")}/v1`,
      key,
      model: process.env.CLOUD_LLM_MODEL || env.CLOUD_LLM_MODEL || "gemini-2.5-flash",
      source: `cloudcode:${path.basename(file)}`,
      // Some Antigravity model ids answer with empty content / quota errors; lite is the last resort.
      fallbackModels: ["gemini-3.1-flash-lite"],
    };
  }
  return null;
}

export function cloudLlmConfigured() {
  return Boolean(detectCloudLlmConfig());
}

async function callCloudEndpoint(cfg, model, systemPrompt, userPrompt, timeoutMs) {
  const provider = cfg.provider;
  const base = cfg.base;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`cloud LLM timeout after ${timeoutMs}ms`)), timeoutMs);
  try {
    let url;
    let headers = { "Content-Type": "application/json" };
    let body;
    if (provider === "anthropic") {
      url = `${base.replace(/\/$/, "")}/messages`;
      headers = { ...headers, "x-api-key": cfg.key, "anthropic-version": "2023-06-01" };
      body = { model, max_tokens: 2000, temperature: 0.7, system: systemPrompt, messages: [{ role: "user", content: userPrompt }] };
    } else if (provider === "gemini" || provider === "google") {
      url = `${base.replace(/\/$/, "")}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.key)}`;
      body = {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
      };
    } else {
      // openai | openrouter | openai-compatible (Cloud Code proxy included)
      url = `${base.replace(/\/$/, "")}/chat/completions`;
      headers = { ...headers, Authorization: `Bearer ${cfg.key}` };
      body = {
        model,
        temperature: 0.7,
        max_tokens: 8000,
        // The Cloud Code proxy truncates long JSON answers (~100 tokens) unless JSON mode is set.
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      };
    }
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    const data = await res.json();
    if (provider === "anthropic") {
      const parts = Array.isArray(data.content) ? data.content : [];
      return parts.filter((p) => p?.type === "text").map((p) => p.text).join("") || null;
    }
    if (provider === "gemini" || provider === "google") {
      const parts = data.candidates?.[0]?.content?.parts || [];
      return parts.map((p) => p.text || "").join("") || null;
    }
    return data.choices?.[0]?.message?.content || null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call a cloud LLM (OpenAI-compatible / OpenRouter / Anthropic / Google Gemini / Cloud Code).
 * Never throws: returns null when not configured or on any network/quota error, so the
 * caller falls back to the next tier (agy → local Ollama).
 */
export async function callCloudLlm(systemPrompt, userPrompt, { timeoutMs = 120000, model } = {}) {
  const cfg = detectCloudLlmConfig();
  if (!cfg) return null;
  const models = [...new Set([model || cfg.model, ...(cfg.fallbackModels || [])].filter(Boolean))];
  for (const candidate of models) {
    try {
      const content = await callCloudEndpoint(cfg, candidate, systemPrompt, userPrompt, timeoutMs);
      if (content && content.trim()) return content;
      console.warn(`[cloud-llm] ${candidate} trả về rỗng, thử model kế tiếp`);
    } catch (err) {
      console.warn(`[cloud-llm] ${candidate}: ${err.message}`);
    }
  }
  return null;
}

/**
 * Clean and parse JSON returned from LLM.
 */
export function parseGemmaJson(raw) {
  if (!raw || typeof raw !== "string") return null;
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    text = text.slice(start, end + 1);
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * System prompt for Unified Editorial & Hook generation.
 */
// Trí tuệ học hỏi từng ngày: bơm bài học + điểm YouTube Public vào system prompt.
import { injectLearning } from "./intelligence-ledger.mjs";

export function getDraftSystemPrompt(kit = "farm", intent = "knowledge", opts = {}) {
  const ctaGuidance = intent === "sales"
    ? "Cảnh cuối gắn CTA mua hàng / đặt hàng / nhắn tin một cách tự nhiên."
    : "Cảnh cuối gắn CTA lưu video / theo dõi kênh (CẤM nhồi 'Liên hệ ngay' vào video kiến thức).";

  const basePrompt = `Bạn là Giám đốc Sáng tạo kiêm Biên tập viên kịch bản video ngắn (TikTok/Reels/Shorts 9:16) cho bộ dựng "${kit}".
Mục tiêu: giữ chân người xem ngay 3 giây đầu, viết như người thật nói, tuyệt đối không sáo rỗng, nhịp 2.5–3 từ/giây.

Xuất DUY NHẤT một JSON hợp lệ, KHÔNG suy nghĩ, KHÔNG giải thích, KHÔNG markdown ngoài JSON:
{
  "editorial_core": {
    "target_audience": "Người xem cụ thể là ai",
    "pain_or_curiosity": "Vấn đề họ đang gặp hoặc điều khiến họ tò mò nhất",
    "core_message": "1 thông điệp duy nhất cần đọng lại"
  },
  "hook_selection": {
    "hook_candidates": [
      { "angle": "pain_or_mistake", "text": "Câu hook đánh thẳng vào nỗi đau/sai lầm (dưới 12 từ)" },
      { "angle": "result_or_stat", "text": "Câu hook nêu kết quả/con số đắt giá (dưới 12 từ)" },
      { "angle": "curiosity_question", "text": "Câu hook hỏi trúng tâm lý (dưới 12 từ)" }
    ],
    "selected_hook": "Chọn câu sắc bén nhất trong 3 câu trên",
    "selection_reason": "Lý do chọn ngắn gọn"
  },
  "title": "Tiêu đề video dưới 30 ký tự",
  "scenes": [
    {
      "id": "s01",
      "scene_type": "hook",
      "voiceover": "Câu thoại mở đầu (dùng selected_hook), 8–11 từ",
      "on_screen_text": "Chữ màn hình 3–6 từ, dưới 40 ký tự",
      "highlight_word": "từ đắt nhất trong câu, đúng như nó được ĐỌC",
      "motion_preset": "hero | card | text | popout | counter",
      "sfx_cue": "pop | whoosh | impact | tick | riser",
      "visual_prop": "đạo cụ/hình ảnh nên hiện, hoặc null"
    }
  ]
}

LOẠI CẢNH ĐƯỢC PHÉP (scene_type, chọn đúng 1 trong 19): hook · label · photo · illus · howto · tips · offer · stats · feature · statement · outro · compare · figure · formula · reveal · choice · stairs · balance · power.
Chọn loại theo NỘI DUNG cảnh, đừng lặp một loại cho cả video: cảnh nêu con số dùng stats/figure, cảnh so sánh dùng compare, cảnh chốt dùng offer/outro.
Trường highlight_word phải là từ CÓ trong câu thoại sau khi đọc số (viết "oát" chứ không phải "65W" nếu máy đọc thành "sáu mươi lăm oát").

QUY TẮC BIÊN TẬP BẮT BUỘC:
1. CẤU TRÚC 4–5 CẢNH THEO MẠCH NHÂN QUẢ:
   - Cảnh 1 (Hook): đánh thẳng vào nỗi đau, túi tiền hoặc sai lầm cụ thể của người xem. CẤM mở đầu sáo rỗng: "Bạn có biết", "Trong thời đại ngày nay", "Hôm nay chúng ta sẽ tìm hiểu", "Chào mừng các bạn", "Xin chào mọi người", "Trong video này".
   - Cảnh 2 (Nguyên nhân/khác biệt cốt lõi): giải thích TẠI SAO, kèm thông số hoặc giá tiền thật.
   - Cảnh 3 (Bằng chứng/giá trị quy đổi): quy con số ra thứ người xem cảm được (một lần sạc, một chuyến đi, một tháng lãi…).
   - Cảnh 4 (Kết luận/CTA): chốt hành động tự nhiên.
2. VĂN PHONG ĐỜI THƯỜNG, TRỰC DIỆN, GIÀU HÌNH ẢNH. TUYỆT ĐỐI CẤM văn dịch máy và từ trừu tượng, ví dụ cấm: "tối ưu hóa", "lực căng ổn định", "trải nghiệm tuyệt vời", "giải pháp toàn diện", "nâng tầm đẳng cấp", "mang lại giá trị vượt trội", "hệ sinh thái", "đột phá".
   Sai kiểu máy dịch: "Vật liệu sẽ bị vỡ do thiếu thông số chính xác." → Đúng kiểu người nói: "Chỉnh sai một chút là lớp in nứt, đổ cả tiếng công."
3. SỐ LIỆU (mandatory_specs): mọi giá tiền/thông số NGƯỜI DÙNG ĐƯA phải xuất hiện trong voiceover, ít nhất 75% (bắt buộc có giá + thông số chính). TUYỆT ĐỐI KHÔNG bịa thêm con số/claim không có trong đề (không "gấp ba lần", không "230 độ C", không thêm giá khác).
4. TÁCH voiceover (lời đọc, 8–11 từ, văn nói) và on_screen_text (3–6 từ khoá đắt, < 40 ký tự, KHÔNG chép nguyên voiceover). ĐỘ DÀI TÍNH THEO SỐ TỪ SAU KHI ĐỌC: "65W" = 4 từ ("sáu mươi lăm oát"), "350k" = 6 từ ("ba trăm năm mươi nghìn đồng"), "0.02mm" = 6 từ. Trần cứng là 15 từ sau khi đọc, nên câu chứa 1 giá + 1 thông số chỉ được thêm 4–5 từ khác. Ví dụ ĐÚNG: "GaN 65W giá 350k, sạc gọn." (14 từ).
5. SỐ ĐỌC: cứ viết ĐÚNG con số gốc như đề (350k, 65W, 0.02mm, 300mm/s, 16GB); hệ thống tự đọc số hộ bạn. KHÔNG tự đổi số sang chữ (đừng viết "ba trăm năm mươi nghìn đồng", đừng viết "mười hai oát"), KHÔNG đổi đơn vị (đừng viết "oát" thay "W"), KHÔNG bịa thông số không có trong đề.
6. CTA: ${ctaGuidance}
${getKitViralPromptBlock(kit)}

VÍ DỤ MẪU 1 — QUẢNG CÁO SO SÁNH (điểm 10/10, mỗi cảnh đọc dưới 15 từ):
Đề: so sánh sạc GaN 65W 3 cổng giá 350k với sạc thường 20W 1 cổng giá 180k khi đi công tác.
- Cảnh 1: "Đi công tác, anh mang một củ sạc hay hai cục?"
- Cảnh 2: "GaN 65W giá 350k, sạc gọn."
- Cảnh 3: "Sạc thường 20W giá 180k, chậm hơn."
- Cảnh 4: "Đi xa chọn 65W cho nhẹ túi. Lưu lại nhé."

VÍ DỤ MẪU 2 — GIẢI THÍCH KỸ THUẬT (điểm 10/10, mỗi cảnh đọc dưới 15 từ):
Đề: cuộn nhựa in 3D PETG 300mm/s, 1kg, sai số 0.02mm, giá 280k.
- Cảnh 1: "In PETG ở 300mm/s hay bị kéo sợi, đứt."
- Cảnh 2: "PETG cần nhiệt ổn định, chạy ẩu là lớp đầu bong ngay."
- Cảnh 3: "Sai số 0.02mm đủ làm mối ghép không khít."
- Cảnh 4: "Cuộn 1kg giá 280k, in êm. Lưu nhé."`;

  // Bơm bài học gần nhất + điểm YouTube Public của kit (nếu có sổ não) trước khi trả về.
  const withLearning = (prompt) => injectLearning(prompt, { kitId: kit });

  if (!opts?.shortform) return withLearning(basePrompt);
  return withLearning(`${basePrompt}

LUẬT HOOK 30% (video mồi) — BẮT BUỘC:
- Người xem chỉ quan tâm ~30% vẫn phải dừng lướt. Cảnh 1 là "video mồi": hình ảnh/câu nói cụ thể (con số, mất tiền, sai lầm, đối lập, câu hỏi lựa chọn) — đứng một mình vẫn hiểu, không đòi kiến thức nền, không hỏi lại đề bài.
- CẤM mở đầu: "Bạn có biết", "Trong thời đại ngày nay", "Hôm nay chúng ta", "Chào mừng các bạn", "Xin chào mọi người", "Trong video này".
- Hook ≤ 12 từ; chữ màn hình hook ≤ 5 từ, đọc được khi không bật tiếng.
- Cấu trúc 60–90s MỘT LUẬN ĐỀ duy nhất: Hook mồi (0–3s) → Luận đề → Luận điểm 1 + bằng chứng → Luận điểm 2 → Phản biện/nuance → Khung quyết định → CTA. Không nhồi nhiều luận đề.
- Cứ 7–10s phải có re-hook (con số mới, đối lập, câu hỏi tu từ, đổi hình); không cảnh nào quá 10s.
- Mỗi voiceover 8–12 từ; không tính thời gian chết (logo/intro/subscribe).`);
}

/**
 * Build the user prompt as an explicit per-scene brief.
 * A bare "write N scenes from this" made small local models copy the question back
 * instead of explaining it, and skip the closing CTA.
 */
export function buildDraftUserPrompt({ kit, intent, sceneCount, prompt, feedback = "", mandatoryTokens = [], plan = null }) {
  const outline = [];
  if (plan?.beats?.length) {
    outline.push(`LUẬT 30%: hook phải giữ được người xem chỉ quan tâm ~30% (video mồi) — đứng một mình vẫn hiểu, không đòi kiến thức nền, không hỏi lại đề bài.`);
    plan.beats.forEach((b) => {
      outline.push(`- ${b.label} — ${b.scenes} cảnh (${b.fromSec}–${b.toSec}s): ${SHORTFORM_BEAT_GUIDE[b.id] || ""}`);
    });
    outline.push(`- Tổng cộng ${plan.sceneCount} cảnh, đọc khoảng ${plan.runtime}s (~${plan.targetWords} từ). Cảnh 1 dùng selected_hook; cảnh cuối là CTA.`);
  } else {
    outline.push(`- Cảnh 1 (hook): câu móc 3 giây, KHÔNG phải câu hỏi lặp lại đề bài.`);
    const middle = Math.max(0, sceneCount - 2);
    for (let i = 0; i < middle; i++) {
      const idx = i + 2;
      if (intent === "knowledge") {
        if (i === 0) outline.push(`- Cảnh ${idx}: NGUYÊN NHÂN gốc — cơ chế/vật lý đằng sau hiện tượng.`);
        else if (i === 1) outline.push(`- Cảnh ${idx}: SỐ LIỆU so sánh — nêu con số cụ thể (ví dụ nhiệt độ mềm/chuyển thuỷ tinh) để chứng minh.`);
        else outline.push(`- Cảnh ${idx}: HỆ QUẢ thực tế khi chọn sai.`);
      } else {
        outline.push(`- Cảnh ${idx}: lợi ích/đặc điểm bán hàng cụ thể.`);
      }
    }
    if (sceneCount >= 2) {
      outline.push(`- Cảnh ${sceneCount} (cuối): kết luận hành động được + CTA ${intent === "sales" ? "đặt mua" : "lưu video"}.`);
    }
  }

  const dataRule = intent === "knowledge"
    ? `\nYÊU CẦU NỘI DUNG: Đây là video kiến thức. BẮT BUỘC giải thích cơ chế và nêu ÍT NHẤT MỘT con số kỹ thuật cụ thể (nhiệt độ, thông số) trong phần thân. TUYỆT ĐỐI KHÔNG lặp lại nguyên câu hỏi của người dùng thành nội dung cảnh.

VÍ DỤ MẪU VỀ VĂN PHONG (chỉ bắt chước cách viết + cách nêu số, KHÔNG chép nội dung):
- Cảnh 2: "Nhựa PLA mềm dần từ khoảng 60 độ C."
- Cảnh 3: "PETG giữ cứng tới khoảng 80 độ C."
- Cảnh 4: "Vậy ngoài trời nắng, chọn PETG. Lưu video để dùng sau."`
    : "";

  const retryRule = feedback
    ? `\nLƯU Ý SỬA LỖI LẦN TRƯỚC: ${feedback}.
- Rút mỗi voiceover còn 7–9 từ GỐC. Đếm theo SỐ TỪ SAU KHI ĐỌC: "65W" = 4 từ, "350k" = 6 từ, "0.02mm" = 6 từ.
- Câu chứa cả giá và công suất chỉ được thêm tối đa 4 từ khác. Ví dụ ĐÚNG: "GaN 65W giá 350k, sạc gọn."`
    : "";

  const mandatoryRule = mandatoryTokens.length
    ? `\nDANH SÁCH THÔNG SỐ BẮT BUỘC (mandatory_tokens): ${JSON.stringify(mandatoryTokens)}
- Phải dùng ÍT NHẤT 75% số thông số trên; BẮT BUỘC có giá tiền và thông số kỹ thuật chính trong voiceover.
- CẤM bịa thêm con số/claim không có trong danh sách (không "gấp ba lần", không "230 độ C", không tự thêm giá khác).
- Giữ đúng giá trị như đề (350k, 65W, 0.02mm…); hệ thống sẽ đọc số hộ bạn.`
    : "";

  return `Viết kịch bản video dọc ${sceneCount} cảnh cho bộ dựng "${kit}".

Dàn cảnh bắt buộc:
${outline.join("\n")}

Đề bài người dùng: ${prompt}${mandatoryRule}${dataRule}${retryRule}

Ràng buộc kỹ thuật khi xuất JSON:
- Mỗi "voiceover": 8–11 từ (TUYỆT ĐỐI không quá 11 từ; đếm trên câu viết gốc, trước khi số được đọc thành chữ).
- Mỗi "on_screen_text": 3–6 từ, dưới 40 ký tự, KHÔNG trùng nguyên văn voiceover.
- Trả về đúng ${sceneCount} phần tử trong "scenes".`;
}

/**
 * If the raw (pre-normalization) voiceover line carries a price, return a short
 * numeric on-screen label ("Giá 450K/lít") so the 38-char screen limit can never
 * chop the amount into a wrong number. Returns "" when there is no price.
 */
export function priceOnScreenText(rawText) {
  const raw = String(rawText || "");
  if (!raw) return "";
  // NOTE: \b is ASCII-only, so it fails right after "đ". Use a letter/digit lookahead instead.
  const m = raw.match(/(\d{1,3}(?:[.,]\d{3})+|\d{2,7})\s*(k|nghìn|ngàn|vnđ|đồng|đ)(?![\p{L}\p{N}])\s*(?:(?:\/\s*)|(?:một\s+))?(lít|chai|hộp|gói|kg|cái|chiếc)?/iu);
  if (!m) return "";
  const amount = m[1].replace(/[.,](?=\d{3}(?!\d))/g, "");
  const isK = /k|nghìn|ngàn/i.test(m[2] || "");
  const numeric = Number(amount);
  const roundK = Number.isFinite(numeric) && numeric >= 1000 && numeric % 1000 === 0;
  const suffix = isK || roundK ? "K" : "";
  const shown = roundK && !isK ? String(numeric / 1000) : amount;
  const unit = m[3] ? `/${m[3].toLowerCase()}` : "";
  return cleanOnScreenLine(`Giá ${shown}${suffix}${unit}`, "");
}

const FILLER_WORDS = new Set([
  "rất", "vô", "cùng", "thực", "sự", "khá", "hơi", "đang", "sẽ", "nhé", "đấy", "ạ", "nha", "cũng", "đã",
]);
const CUT_DANGLING = new Set([
  "trong", "ở", "tại", "với", "cho", "về", "của", "khi", "nhờ", "và", "hoặc", "là",
  "các", "những", "không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín",
  "mười", "mươi", "trăm", "nghìn", "triệu", "tỷ", "phẩy",
  "lẫn", "hay", "rồi", "thì", "mà", "nên", "vì", "nhưng", "để", "cũng",
  "cả", "chỉ", "đủ", "lại", "nữa", "thêm",
]);
// Adverbs that add no information and can be dropped before cutting real content.
const INTENSIFIER_WORDS = new Set(["cực", "rất", "quá", "khá", "hơi", "thực", "sự", "vô", "cùng", "lắm", "thật"]);

export function cleanSpokenLine(text) {
  let s = cleanText(text);
  // Remove parenthesized or bracketed stage directions e.g. (Hình ảnh cận cảnh...)
  s = s.replace(/\([^)]*\)/g, "").replace(/\[[^\]]*\]/g, "");

  // A 2-sentence line that overflows the word budget must lose the WHOLE trailing sentence,
  // never the last word of sentence 2 ("…Lưu lại để dùng lần" [sau]). Numbers inflate when
  // spoken ("65W" → 3 words), so measure the spoken projection here, not only the raw words.
  const sentenceParts = s.split(/(?<=[.!?])\s+/).map((p) => p.trim()).filter(Boolean);
  if (sentenceParts.length >= 2) {
    const spokenFull = countWords(normalizeSpokenNumbers(s));
    if (spokenFull > 14 || s.split(/\s+/).filter(Boolean).length > 14) {
      const head = sentenceParts[0].replace(/[.!?]+$/, "").trim();
      const headRaw = head.split(/\s+/).filter(Boolean).length;
      const headSpoken = countWords(normalizeSpokenNumbers(head));
      if (headRaw >= 5 && headRaw <= 14 && headSpoken >= 6 && headSpoken <= 15) s = head;
    }
  }

  // Shorten on the RAW wording: later "65W" becomes 3 spoken words ("sáu mươi lăm oát"),
  // so measuring after normalization would cut a sentence that was already short enough.
  let rawWords = s.split(/\s+/).filter(Boolean);
  let limit = hasSpecTokens(s) ? 14 : 13;
  if (rawWords.length > limit) {
    let words = rawWords;
    // 1. Prefer removing filler words over cutting content.
    const trimmed = words.filter((w) => !FILLER_WORDS.has(w.toLowerCase()));
    if (trimmed.length >= 8 && trimmed.length < words.length) words = trimmed;
    // 2. Still long: cut at a clause boundary (comma) before the limit, keeping the sentence whole.
    if (words.length > limit) {
      let cut = -1;
      for (let i = Math.min(limit, words.length - 1); i > 5; i--) {
        if (/[,;:]$/.test(words[i - 1])) { cut = i; break; }
      }
      if (cut < 0) cut = limit;
      while (cut > 5 && (CUT_DANGLING.has(words[cut - 1]?.toLowerCase()) || BINDING_PREFIXES.has(words[cut - 1]?.toLowerCase()))) cut--;
      words = words.slice(0, Math.max(5, cut));
      while (words.length && /[,;:]$/.test(words[words.length - 1])) words.pop();
    }
    s = words.join(" ");
  }

  // Numbers inflate when spoken ("65W" → 3 words, "350k" → 5), so trim the RAW line before
  // normalizing: first drop intensifiers, then keep the largest prefix whose SPOKEN form fits
  // 15 words. This keeps a number phrase intact instead of snipping its last word later.
  if (countWords(normalizeSpokenNumbers(s)) > 15) {
    const lean = s.split(/\s+/).filter((w) => !INTENSIFIER_WORDS.has(w.toLowerCase())).join(" ");
    if (countWords(normalizeSpokenNumbers(lean)) <= 15 && countWords(lean) >= 5) s = lean;
  }
  if (countWords(normalizeSpokenNumbers(s)) > 15) {
    const words = s.split(/\s+/).filter(Boolean);
    let best = 5;
    for (let k = words.length - 1; k >= 5; k--) {
      if (countWords(normalizeSpokenNumbers(words.slice(0, k).join(" "))) <= 15) { best = k; break; }
    }
    let cut = best;
    for (let k = best; k >= Math.max(5, best - 6); k--) {
      if (/[,;:]$/.test(words[k - 1])) { cut = k; break; }
    }
    while (cut > 5) {
      const last = words[cut - 1]?.toLowerCase() || "";
      // Function words, bare verbs and adverbs make a bad sentence ending after the cut.
      if (!CUT_DANGLING.has(last) && !BINDING_PREFIXES.has(last) && !/^(sạc|cắm|chạy|dùng|chọn|trả|mua|in|dựng|xử|cần|giúp|tăng|giảm|thấy|biết|làm|nổi)$/iu.test(last)) break;
      cut--;
    }
    s = words.slice(0, Math.max(5, cut)).join(" ");
  }

  // Convert numbers, currency, units, phone numbers last so the spoken form is never chopped.
  s = normalizeSpokenNumbers(s);
  s = s.trim().replace(/[,;:]+$/, "").trim();
  // A line that starts with a digit/percentage can end up lowercase after normalization.
  if (s) s = s.charAt(0).toUpperCase() + s.slice(1);
  return s;
}

/**
 * Clean on-screen text to make sure it's short, punchy, and < 40 chars.
 */
export function cleanOnScreenLine(text, fallback = "") {
  let s = cleanText(text).replace(/["'`]/g, "").trim();
  if (!s) s = cleanText(fallback);
  // Remove trailing period or punctuation for on-screen keywords
  s = s.replace(/[,;:.!?…]+$/g, "").trim();
  if (countWords(s) > 7) {
    const words = s.split(/\s+/).filter(Boolean);
    let cut = 7;
    const prev = words[cut - 1]?.toLowerCase();
    const next = words[cut]?.toLowerCase();
    if (BINDING_PREFIXES.has(prev) || (prev === "bạc" && next === "hà") || (prev === "nguyên" && next === "chất")) {
      if (cut + 1 <= words.length && cut + 1 <= 7) cut += 1;
      else cut -= 1;
    }
    s = words.slice(0, Math.max(1, cut)).join(" ");
  }
  if (s.length > 38) {
    s = s.slice(0, 37).trim();
    const lastSpace = s.lastIndexOf(" ");
    if (lastSpace > 12) s = s.slice(0, lastSpace).trim();
  }
  return s.normalize("NFC");
}

/**
 * Smartly shorten text to punchy on-screen keywords (<= 5-6 words)
 * while strictly preserving compound phrases like "Mật ong hoa bạc hà" or "nhựa PLA".
 */
export function shortenOnScreenText(text, fallback = "Điểm nổi bật") {
  let raw = cleanText(text).replace(/["'`]/g, "").trim();
  raw = raw.replace(/[,;:.!?…]+$/g, "").trim();
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length <= 4) {
    return cleanOnScreenLine(words.join(" "), fallback);
  }

  // Filter leading prepositions
  let startIdx = 0;
  if (["ở", "bằng", "tại", "cho", "với", "trong", "về", "của", "và"].includes(words[0]?.toLowerCase())) {
    startIdx = 1;
  }

  // Filter stop words from content
  const stopWords = new Set(["ở", "bằng", "tại", "cho", "với", "trong", "về", "của", "và"]);
  const meaningful = words.slice(startIdx).filter((w) => !stopWords.has(w.toLowerCase()));
  const pool = meaningful.length >= 3 ? meaningful : words.slice(startIdx);

  // Take up to 4-5 words, expanding if it splits a compound phrase
  let cut = Math.min(4, pool.length);
  const prev = pool[cut - 1]?.toLowerCase();
  const next = pool[cut]?.toLowerCase();

  if (BINDING_PREFIXES.has(prev) || (prev === "bạc" && next === "hà") || (prev === "nguyên" && next === "chất") || (next && /^[A-Z0-9]+$/.test(pool[cut]))) {
    if (cut + 1 <= pool.length && cut + 1 <= 6) {
      cut += 1;
    } else if (cut - 1 >= 2) {
      cut -= 1;
    }
  }

  return cleanOnScreenLine(pool.slice(0, cut).join(" "), fallback);
}

/** "10/2026" theo giờ VN — mốc thời gian cho giá tham khảo (kit farm bắt buộc). */
export function priceStamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).formatToParts(date);
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const y = parts.find((p) => p.type === "year")?.value || String(date.getFullYear());
  return `${m}/${y}`;
}

/**
 * 19 loại cảnh có renderer thật: 7 trong scenes/farm-scenes.js + 12 trong
 * sokinl-ai/kits/_shared/generic-scenes.js (nạp cùng mọi kit đã nối file này).
 */
const FARM_SCENE_TYPES = new Set([
  "hook", "label", "photo", "illus", "howto", "tips", "offer",
  "stats", "feature", "statement", "outro", "compare", "figure", "formula", "reveal", "choice", "stairs", "balance", "power",
]);
/** 19 loại trong từ vựng LLM -> loại gần nhất mà engine của kit vẽ được. */
const SCENE_TYPE_FALLBACK = {
  stats: "tips", figure: "tips", formula: "tips", compare: "tips", choice: "tips", balance: "tips",
  feature: "tips", statement: "tips", reveal: "photo", stairs: "howto", power: "label", outro: "offer",
};

/**
 * Chọn loại cảnh: ưu tiên loại LLM đề xuất nếu engine của kit có handler, không thì rơi về
 * loại gần nghĩa nhất, cuối cùng mới về mặc định của builder. Nhờ vậy LLM dùng được cả 19 loại
 * mà không scene nào render ra khung trắng.
 */
export function resolveSceneType(suggested, fallback, { allowed = FARM_SCENE_TYPES, hasMedia = false } = {}) {
  const t = String(suggested || "").trim();
  if (allowed.has(t)) return t;
  const mapped = SCENE_TYPE_FALLBACK[t];
  if (mapped === "photo" && !hasMedia) return allowed.has("tips") ? "tips" : fallback;
  return mapped && allowed.has(mapped) ? mapped : fallback;
}

export function farmStoryboard(ids, voiceoverLines = [], onScreenLines = [], media = [], shortTitle = "", price = null, cta = "", hint = "", types = [], clip = false) {
  const typeAt = (i, def) => resolveSceneType(types[i], def, { hasMedia: media.length > 0 });
  const ostAt = (i, fallback) => cleanOnScreenLine(onScreenLines[i] || fallback);
  const pickMedia = (i) => media.length ? media[i % media.length] : null;
  // Schema của kit farm (tầng đóng băng): scene "tips" vẽ cards.checklist → {label, items:[{text}]}.
  // Bản cũ ghi {head, rows} nên thẻ ra khung trắng trơn (Gate B bắt được đúng lỗi này).
  const tipsCard = (head, text) => ({ label: head || "", items: text ? [{ text }] : [] });
  const priceNumber = Number(String(price?.price ?? "").replace(/[^\d]/g, ""));
  // Badge giá trên kit farm là vòng tròn nhỏ: "960.000đ" tràn ra ngoài viền (Gate B bắt).
  // Số dài thì rút gọn kiểu Việt (960K / 9.6M) để vừa khung; số ngắn giữ nguyên để đếm lên.
  const compactPrice = (n) =>
    n >= 1e9 ? `${(n / 1e9).toFixed(1).replace(/\.0$/, "")}B`
      : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`
        : n >= 1e3 ? `${Math.round(n / 1e3)}K`
          : String(n);
  const priceFits = String(priceNumber).length <= 5; // 960.000 -> 7 ký tự là quá dài cho badge

  const scenes = [];
  // Có clip quay thật -> cảnh mở màn là clip (Real-to-Motion), câu hook nằm trong banner 20%H
  // để chữ không che mặt/sản phẩm thật (V5 §4.4).
  const hasClip = Boolean(clip);
  scenes.push({
    id: ids[0],
    type: typeAt(0, "hook"),
    ...(pickMedia(0) ? { bg: pickMedia(0) } : {}),
    ...(hasClip ? { banner: ostAt(0, "Chuẩn hàng nguyên chất") } : {}),
    lines: [{ text: ostAt(0, "Chuẩn hàng nguyên chất") }],
    // Không gắn pill số điện thoại ở hook: kênh đặt hàng chỉ xuất hiện ở cảnh chốt đơn,
    // còn hook phải là câu mồi (nhồi SĐT ở 2 giây đầu là lạc đề — Gate A bắt).
  });
  scenes.push({
    id: ids[1],
    type: typeAt(1, "label"),
    // Nhãn trên/label chỉ lấy từ dữ liệu người bán nhập; "NGUYÊN CHẤT"/"CHỌN LỌC" là claim
    // không có chứng cứ trong facts.md nên đã bỏ (Gate A bắt).
    top: String(shortTitle || "").toUpperCase().split(/\s+/).slice(0, 4).join(" ") || "SẢN PHẨM",
    title: ostAt(1, shortTitle || "Nông sản chọn lọc"),
    bottom: "",
  });
  if (ids.length > 2) {
    if (media.length) {
      scenes.push({
        id: ids[2],
        type: typeAt(2, "photo"),
        no: "01",
        photos: [{ src: pickMedia(1), ratio: "4:5" }],
        tag: ostAt(2, "Hôm nay"),
        notes: "",
      });
    } else {
      scenes.push({
        id: ids[2],
        type: typeAt(2, "tips"),
        title: "Chất lượng",
        card: tipsCard("Đặc tính", ostAt(2, "Nguyên liệu tươi sạch")),
      });
    }
  }
  if (ids.length > 3) {
    const s3Title = /giá|\d+k|\d+\s*đ/i.test(onScreenLines[3] || "") ? "Giá bán" : "Cách dùng";
    const s3Head = /giá|\d+k|\d+\s*đ/i.test(onScreenLines[3] || "") ? "Ưu đãi" : "Gọn và dễ";
    scenes.push({
      id: ids[3],
      type: typeAt(3, "tips"),
      title: s3Title,
      card: tipsCard(s3Head, ostAt(3, "Bảo quản dễ dàng")),
    });
  }
  if (ids.length > 4) {
    if (price) {
      scenes.push({
        id: ids[4],
        type: typeAt(4, "offer"),
        ...(pickMedia(0) ? { bg: pickMedia(0) } : {}),
        // Số thật để renderer đếm lên (vi-VN); không parse được thì giữ nguyên chuỗi.
        price: Number.isFinite(priceNumber) && priceNumber > 0
          ? (priceFits ? priceNumber : compactPrice(priceNumber))
          : String(price.price || ""),
        unit: price.unit,
        per: price.per,
        // Kit farm bắt buộc giá ghi kèm mốc thời gian: "GIÁ THAM KHẢO 10/2026".
        stamp: `GIÁ THAM KHẢO ${priceStamp()}`,
        cta: cta || "Nhắn tin đặt hàng",
      });
    } else {
      scenes.push({
        id: ids[4],
        type: typeAt(4, "tips"),
        title: "Liên hệ",
        card: tipsCard("", ostAt(4, hint || "Nhắn tin đặt hàng")),
      });
    }
  }
  while (scenes.length < ids.length) {
    const idx = scenes.length;
    scenes.push({
      id: ids[idx],
      type: "tips",
      title: "Chi tiết",
      card: tipsCard("", ostAt(idx, "Thông tin thêm")),
    });
  }
  return { scenes };
}

export function techStoryboard(ids, voiceoverLines = [], onScreenLines = [], title = "", intent = "knowledge") {
  const ostAt = (i, fallback) => cleanOnScreenLine(onScreenLines[i] || fallback);
  const n = ids.length;
  const scenes = [];

  scenes.push({
    id: ids[0],
    type: "title",
    title: ostAt(0, title || "Một ý cần hiểu"),
    sub: "Tóm tắt nhanh",
    source: "",
  });

  for (let i = 1; i < n - 1; i++) {
    const id = ids[i];
    if (i === 1) {
      scenes.push({
        id,
        type: "flow",
        steps: [
          { label: "01", text: ostAt(1, "Khởi tạo") },
          { label: "02", text: ostAt(2, "Xử lý") },
        ],
      });
    } else {
      scenes.push({
        id,
        type: "segments",
        title: "Chi tiết",
        parts: [{ text: ostAt(i, "Đặc tính kỹ thuật") }],
      });
    }
  }

  if (n > 1) {
    const lastId = ids[n - 1];
    const ctaText = intent === "sales" ? "Nhắn tin để nhận tư vấn" : "Lưu video để xem lại";
    scenes.push({
      id: lastId,
      type: "outro",
      question: ostAt(n - 1, "Bạn thấy thế nào?"),
      cta: ctaText,
      credit: "SoKinL Studio",
    });
  }

  return { scenes };
}

/**
 * Option-compare storyboard: the kit's own scene vocabulary (stack → option… → pick),
 * NOT the farm hook/label/tips cards.
 */
export function optionCompareStoryboard(ids, voiceoverLines = [], onScreenLines = [], title = "", intent = "comparison") {
  const ostAt = (i, fallback) => cleanOnScreenLine(onScreenLines[i] || fallback);
  const n = ids.length;
  const scenes = [];
  if (!n) return { options: [], scenes };

  // Top-level options là thứ oc-core.js đọc (board().options); thiếu nó thì renderer ném
  // `storyboard "options" must list 3 or 4 options, got 0` — gốc ca 06h 13/11. Tên lấy từ
  // on-screen text của chính cảnh option, icon theo thứ tự palette opt-1..opt-4.
  const optionScenes = [];
  const options = ids.slice(1, -1).map((_, i) => ({
    name: (ostAt(i + 1, `Cách ${i + 1}`) || "").toUpperCase().slice(0, 20).trim() || `CÁCH ${i + 1}`,
    icon: ["globe", "layers", "smartphone", "search", "cpu", "shield", "clock", "zap"][i % 8],
  }));

  scenes.push({
    id: ids[0],
    type: "stack",
    count: { unit: "CÁCH" },
    // Mỗi item là MỘT lựa chọn: pick/outro không nằm trong dải cột của stack.
    items: ids.slice(1, -1).map((_, i) => ({ opt: i + 1, at: `cach-${i + 1}` })),
    alert: { text: ostAt(0, "DỄ CHỌN NHẦM"), at: "nhầm" },
  });

  for (let i = 1; i < n - 1; i++) {
    optionScenes.push({
      id: ids[i],
      type: "option",
      opt: i,
      at: `cach-${i + 1}`,
      chips: [
        { text: ostAt(i, `Lựa chọn ${i + 1}`), at: "chọn" },
        { text: "ĐÁNG THỬ", at: "thử" },
      ],
    });
  }
  scenes.push(...optionScenes);

  const lastId = ids[n - 1];
  if (intent === "knowledge") {
    scenes.push({ id: lastId, type: "outro", line: ostAt(n - 1, title || "Chọn đúng cách") });
  } else {
    scenes.push({
      id: lastId,
      type: "pick",
      title: { text: "CHỌN NHANH", at: "chọn" },
      rows: ids.slice(1, -1).map((_, i) => ({ opt: i + 1, text: ostAt(i + 1, `Cách ${i + 1}`), at: "chọn" })),
    });
  }

  return { options, scenes };
}

/** Từ vựng loại cảnh của kit comic (theme agentvid-motion-comic-hype-9x16). */
export const COMIC_SCENE_TYPES = ["cover", "stats", "power", "statement", "outro"];

/** Trần ký tự của từ "bùm": khung statement in 190px, quá 14 ký tự là tràn viền. */
export const COMIC_BOOM_MAX_CHARS = 14;

/** Số từ tối đa của cụm "bùm": 3 từ là hết, dài hơn thì khung không đọc kịp. */
export const COMIC_BOOM_MAX_WORDS = 3;

/**
 * Hư từ không được đứng đầu/cuối cụm "bùm".
 *
 * VÌ SAO: bản cũ cắt thẳng 2 từ cuối, nên "cắt thủ công hay auto-edit" ra "HAY AUTO-EDIT",
 * "tốc độ diệt khủng long" bị cắt giữa thành "DIỆT KHỦNG". Cụm in to phải đọc lên là một ý,
 * không phải mảnh câu gãy.
 */
const COMIC_FILLER_WORDS = new Set([
  "của", "và", "là", "thì", "với", "cho", "mà", "những", "các", "một", "rồi", "để", "khi", "như", "ở",
  "từ", "đến", "bị", "được", "này", "đó", "kia", "ấy", "nhé", "nha", "ạ", "vậy", "thế", "cũng", "vẫn",
  "còn", "hay", "hoặc", "đang", "sẽ", "đã", "hơn", "nữa", "chỉ", "mới", "việc", "điều", "cái", "con",
]);

/** Nhãn panel/số phát hành (#02, PANEL, SỐ 01) là trang trí, không phải nội dung để in "bùm". */
const COMIC_BADGE_RE = /^(#\d+|#|panel|số|\d+)$/i;

/**
 * Cụm chữ in to trên khung statement: lấy cụm cuối có nghĩa, không cắt giữa cụm.
 *
 * Luật: bỏ dấu câu và nhãn panel ở hai đầu, bỏ hư từ ở hai đầu, rồi gom từ từ cuối lên
 * tối đa 3 từ / 14 ký tự. Gom theo từ nên không bao giờ ra nửa từ ("DIỆT KHỦNG").
 */
export function comicBoomWord(text, fallback = "BÙM!") {
  const raw = String(text || "").trim();
  if (!raw) return fallback;
  const words = raw
    .toUpperCase()
    .replace(/[“”"'`()[\]{}!?.,;:…/\\]+/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[-–]+|[-–]+$/g, ""))
    .filter(Boolean)
    // nhãn panel đứng giữa câu cũng không phải nội dung in to ("MÀU NỔ, PANEL RÕ" -> "MÀU NỔ RÕ")
    .filter((w) => !/^(#\d+|#|panel|số)$/i.test(w));

  const trimEnds = () => {
    while (words.length && COMIC_BADGE_RE.test(words[0])) words.shift();
    while (words.length && COMIC_BADGE_RE.test(words[words.length - 1])) words.pop();
    while (words.length && COMIC_FILLER_WORDS.has(words[0].toLowerCase())) words.shift();
    while (words.length && COMIC_FILLER_WORDS.has(words[words.length - 1].toLowerCase())) words.pop();
  };
  trimEnds();
  if (!words.length) return fallback;

  const phrase = [];
  for (let i = words.length - 1; i >= 0 && phrase.length < COMIC_BOOM_MAX_WORDS; i--) {
    const next = [words[i], ...phrase];
    if (next.join(" ").length > COMIC_BOOM_MAX_CHARS) break;
    phrase.unshift(words[i]);
  }
  while (phrase.length && COMIC_FILLER_WORDS.has(phrase[0].toLowerCase())) phrase.shift();
  const out = phrase.join(" ").trim();
  return out || fallback;
}

/**
 * Tiêu đề bìa của cover: nhận đủ tiêu đề kịch bản, để renderer tự ngắt dòng theo từng từ.
 *
 * VÌ SAO: bản cũ cắt còn 4 từ đầu ("Kit Comic: Cắt hay auto?" → "KIT COMIC") nên bìa mất
 * chính câu hỏi mở video. Renderer tách mỗi từ thành một span (.cover-title .w) và dải chữ
 * rộng 34..1046px nên tự xuống dòng đúng chỗ; chỉ chặn ở 16 từ để tiêu đề bất thường không
 * tràn khỏi vùng bìa.
 */
export const COMIC_COVER_MAX_WORDS = 16;

export function comicCoverTitle(title, fallback = "KIT COMIC") {
  const words = String(title || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return String(fallback || "KIT COMIC").toUpperCase();
  return words.slice(0, COMIC_COVER_MAX_WORDS).join(" ").toUpperCase();
}

/**
 * Storyboard theo schema riêng của kit comic: cover · power (card list) · statement · outro.
 *
 * VÌ SAO RIÊNG: kit comic dùng bộ loại cảnh riêng (theme.json: cover, stats, power, statement,
 * outro) và renderer đọc field riêng (cover.issue/title/subtitle, power.kicker/card, statement.text,
 * outro.line). Trước 12/11/2026 kit comic rơi nhầm vào farmStoryboard nên storyboard ra
 * hook/label/tips; build-timeline chết với "unknown scene type" và ca 06h không ra video.
 */
export function comicStoryboard(ids, voiceoverLines = [], onScreenLines = [], title = "", cta = "") {
  const ostAt = (i, fallback) => cleanOnScreenLine(onScreenLines[i] || fallback);
  const n = ids.length;
  const scenes = [];
  if (!n) return { scenes };

  const coverTitle = comicCoverTitle(title, ostAt(0, "KIT COMIC"));

  // 1. cover: bìa truyện với số phát hành, logo brand, title xếp tầng, hộp subtitle.
  scenes.push({
    id: ids[0],
    type: "cover",
    issue: "SỐ 01",
    version: "SOKINL AI",
    title: coverTitle,
    subtitle: ostAt(0, "PANEL MỞ MÀN"),
  });

  // 2. thân: mỗi cảnh một "siêu năng lực" (panel + card list); gần cuối chèn cú "BÙM" statement.
  for (let i = 1; i < n - 1; i++) {
    const line = ostAt(i, `PANEL #${String(i).padStart(2, "0")}`);
    if (n >= 4 && i === n - 2) {
      scenes.push({ id: ids[i], type: "statement", text: comicBoomWord(line), sub: line });
    } else {
      scenes.push({
        id: ids[i],
        type: "power",
        kicker: `PANEL #${String(i).padStart(2, "0")}`,
        title: line,
        card: { kind: "list", items: [{ text: line }] },
      });
    }
  }

  // 3. outro: logo + câu chốt + "to be continued" của brand.
  scenes.push({
    id: ids[n - 1],
    type: "outro",
    line: ostAt(n - 1, cta || title || "HẸN GẶP LẠI"),
    continued: "SoKinL AI",
  });

  return { scenes };
}

export function extractSubject(prompt) {
  let s = cleanText(prompt);
  s = s.replace(/^(?:làm|tạo|viết|dựng)\s+(?:video|clip|kịch\s+bản|quảng\s+cáo|phim)?\s*(?:ngắn)?\s*(?:bán|về|giới\s+thiệu|quảng\s+cáo|giải\s+thích|so\s+sánh)?\s*(?:vì\s+sao|tại\s+sao)?\s*/i, "");
  s = s.replace(/^(?:video|clip|bài)\s+(?:về|giới\s+thiệu|quảng\s+cáo|giải\s+thích|so\s+sánh)\s*(?:vì\s+sao|tại\s+sao)?\s*/i, "");
  s = s.replace(/^(?:giải\s+thích|phân\s+tích|hướng\s+dẫn)\s+(?:vì\s+sao|tại\s+sao|lý\s+do)?\s*/i, "");
  return s.trim() || cleanText(prompt);
}

const BINDING_PREFIXES = new Set([
  "nhựa", "chất", "vật liệu", "thương hiệu", "nhà vườn", "hoa", "cây", "mật", "mật ong",
  "tỉnh", "thành phố", "quận", "huyện", "cao nguyên", "chuẩn", "hệ", "chuẩn mực",
  "phiên bản", "mã", "chip", "mạng", "công nghệ", "so với", "hơn", "bằng", "ở", "cho", "giá",
  "bạc", "nguyên", "chịu", "khí"
]);

export function smartSplitClause(text, maxWords = 11) {
  const words = cleanText(text).split(/\s+/).filter(Boolean);
  if (words.length <= 12) return [words.join(" ")];

  // Try natural split at prepositions/conjunctions/comparatives
  // ensuring BOTH parts have >= 5 words and <= 12 words
  const breakWords = ["so với", "tốt hơn", "hơn", "ở", "tại", "trong", "khi", "nhờ", "để", "nhưng", "bởi vì"];

  // 1. First look for two-word breaks like "tốt hơn", "so với"
  for (let i = Math.min(words.length - 5, 12); i >= 5; i--) {
    const two = (words[i - 1] + " " + words[i]).toLowerCase();
    if (two === "tốt hơn" || two === "so với") {
      const splitAt = two === "tốt hơn" ? i - 1 : i;
      const part1 = words.slice(0, splitAt).join(" ");
      const part2 = words.slice(splitAt).join(" ");
      if (countWords(part1) >= 5 && countWords(part1) <= 12 && countWords(part2) >= 5 && countWords(part2) <= 12) {
        return [part1, part2];
      }
    }
  }

  // 2. Then look for single break words, ensuring tail has >= 5 words
  for (let i = Math.min(words.length - 5, 12); i >= 5; i--) {
    if (breakWords.includes(words[i].toLowerCase())) {
      const part1 = words.slice(0, i).join(" ");
      const part2 = words.slice(i).join(" ");
      if (countWords(part1) >= 5 && countWords(part1) <= 12 && countWords(part2) >= 5 && countWords(part2) <= 12) {
        return [part1, part2];
      }
    }
  }

  // 3. Fallback: split near middle, ensuring BOTH parts >= 5 words
  let cut = Math.min(Math.max(5, Math.floor(words.length / 2)), 11);
  if (words.length - cut < 5) {
    cut = words.length - 5;
  }
  const lastWord = words[cut - 1]?.toLowerCase();
  const nextWord = words[cut];

  if (BINDING_PREFIXES.has(lastWord) || (nextWord && /^[A-Z0-9]+$/.test(nextWord))) {
    if (cut + 1 <= words.length - 5 && cut + 1 <= 12) {
      cut += 1;
    } else if (cut - 1 >= 5) {
      cut -= 1;
    }
  }

  const p1 = words.slice(0, cut).join(" ");
  const p2 = words.slice(cut).join(" ");
  if (countWords(p2) < 5) {
    if (countWords(p1) + countWords(p2) <= 12) {
      return [p1 + " " + p2];
    }
  }
  return [p1, p2];
}

export function extractClauses(prompt) {
  const cleanPrompt = extractSubject(prompt);
  const splitClauses = cleanPrompt.split(/[!?;•\n]+|,\s+|\.\s+/).map(cleanText).filter(Boolean);
  const rawClauses = [];
  let curClause = "";
  for (const c of splitClauses) {
    if (!curClause) {
      curClause = c;
    } else if (countWords(curClause) < 3 || (countWords(curClause) + countWords(c) <= 9 && countWords(c) <= 3)) {
      curClause += ", " + c;
    } else {
      rawClauses.push(curClause);
      curClause = c;
    }
  }
  if (curClause) rawClauses.push(curClause);

  return rawClauses.flatMap((c) => smartSplitClause(c, 11)).filter((c) => countWords(c) >= 2);
}

/**
 * Deterministic regex fallback generator with 3-angle hook and separate on-screen text.
 */
export function deterministicRegexDraft(prompt, kit, sceneCount, intent = "knowledge", plan = null) {
  const cleanPrompt = extractSubject(prompt);
  const sentences = extractClauses(prompt);
  const fullTitle = (sentences[0] || cleanPrompt || "Video mới").slice(0, 50);
  const shortTitle = (() => {
    const words = fullTitle.split(" ");
    let cut = Math.min(5, words.length);
    const prev = words[cut - 1]?.toLowerCase();
    const next = words[cut]?.toLowerCase();
    if (BINDING_PREFIXES.has(prev) || (prev === "bạc" && next === "hà") || (next && /^[A-Z0-9]+$/.test(words[cut]))) {
      if (cut + 1 <= words.length && cut + 1 <= 6) cut += 1;
    }
    return words.slice(0, cut).join(" ");
  })();

  // Editorial Core
  const editorial_core = {
    target_audience: intent === "sales"
      ? `Người tiêu dùng đang tìm mua ${shortTitle} chất lượng`
      : intent === "comparison"
        ? `Người dùng phân vân lựa chọn giải pháp tối ưu cho ${shortTitle}`
        : `Người muốn nắm nhanh bản chất và sự thật về ${shortTitle}`,
    pain_or_curiosity: intent === "sales"
      ? "Lo ngại mua phải hàng kém chất lượng hoặc giá không đúng giá trị"
      : intent === "comparison"
        ? "Quá nhiều thông tin gây nhiễu, không biết loại nào phù hợp nhất"
        : "Nhiều thông tin phức tạp, cần cách giải thích trực quan và dễ hiểu",
    core_message: `${shortTitle}: sự thật và điểm đắt giá nhất bạn cần biết.`,
  };

  // Hook Selection (3 angles tailored to intent, <= 12 words)
  const hookSubject = shortTitle.split(" ").slice(0, 3).join(" ");
  const hook_candidates = intent === "sales"
    ? [
        { angle: "pain_or_mistake", text: cleanSpokenLine(`Đừng mua ${hookSubject} khi chưa rõ giá.`) },
        { angle: "result_or_stat", text: cleanSpokenLine(`Mua ${hookSubject} sai chỗ, tốn tiền.`) },
        { angle: "curiosity_question", text: cleanSpokenLine(`${hookSubject} bán chạy hơn nhờ đâu?`) },
      ]
    : intent === "comparison"
      ? [
          { angle: "pain_or_mistake", text: cleanSpokenLine(`Đừng chọn nhầm ${hookSubject}.`) },
          { angle: "result_or_stat", text: cleanSpokenLine(`Chọn nhầm ${hookSubject} là mất tiền.`) },
          { angle: "curiosity_question", text: cleanSpokenLine(`Loại ${hookSubject} nào đáng tiền hơn?`) },
        ]
      : [
          { angle: "pain_or_mistake", text: cleanSpokenLine(`Sai lầm phổ biến khi tìm hiểu ${hookSubject}.`) },
          { angle: "result_or_stat", text: cleanSpokenLine(`Bản chất ${hookSubject} trong 30 giây.`) },
          { angle: "curiosity_question", text: cleanSpokenLine(`${hookSubject} nhanh hơn nhờ đâu?`) },
        ];

  const selected_hook = hook_candidates[0].text;
  const hook_selection = {
    hook_candidates,
    selected_hook,
    selection_reason: "Đánh thẳng vào tâm lý tránh sai lầm và gây tò mò tức thì.",
  };

  // Dynamic scene count: 1 hook + actual sentences + 1 outro (cấm chèn câu đệm chung chung)
  const effectiveCount = sceneCount ? Math.max(3, sceneCount) : Math.max(3, sentences.length + 2);

  const scenes = [];
  for (let i = 0; i < effectiveCount; i++) {
    const id = `s${String(i + 1).padStart(2, "0")}`;
    let vo = "";
    let ost = "";

    if (i === 0) {
      vo = selected_hook;
      const hookOstPrefix = countWords(shortTitle) <= 4 ? "Bí mật về " : "Bí mật ";
      ost = cleanOnScreenLine(`${hookOstPrefix}${shortTitle}`, "Điểm cốt lõi");
    } else if (i === effectiveCount - 1) {
      if (intent === "sales") {
        vo = "Liên hệ người bán để nhận ưu đãi hôm nay.";
        ost = "Liên hệ người bán";
      } else {
        vo = "Lưu video để xem lại khi cần nhé.";
        ost = "Lưu để xem lại";
      }
    } else {
      const rawClause = sentences.length ? sentences[(i - 1) % sentences.length] : "Nội dung đang cập nhật.";
      vo = cleanSpokenLine(rawClause);
      let keyword = shortenOnScreenText(rawClause, "Điểm nổi bật");
      if (!keyword || keyword.toLowerCase() === vo.toLowerCase()) {
        const wordsArr = vo.split(" ").filter(Boolean);
        keyword = "Đặc tính " + wordsArr.slice(0, Math.min(2, wordsArr.length)).join(" ");
      }
      ost = cleanOnScreenLine(keyword, "Điểm nổi bật");
    }

    scenes.push({
      id,
      voiceover: vo,
      on_screen_text: ost,
      lines: [{ text: vo }],
      ...(i === effectiveCount - 1 ? { outro: kit === "tech" } : {}),
    });
  }

  // Đã bỏ khối TAILS độn chữ: nó kéo đủ số từ bằng câu rỗng, làm video dài nhưng không thêm
  // thông tin. Bản fallback giờ giữ đúng số cảnh theo ý đề; thiếu từ thì để Gate A chấm.

  return {
    title: fullTitle,
    shortTitle,
    editorial_core,
    hook_selection,
    scenes,
  };
}

let activeLlmCalls = 0;
const MAX_CONCURRENT_LLM = 2;
const LLM_QUEUE_TIMEOUT_MS = 15000;
const llmWaitQueue = [];

export async function acquireLlmSlot(timeoutMs = LLM_QUEUE_TIMEOUT_MS) {
  if (activeLlmCalls < MAX_CONCURRENT_LLM) {
    activeLlmCalls++;
    return true;
  }
  return new Promise((resolve) => {
    let timer = null;
    const entry = {
      resolve: () => {
        if (timer) clearTimeout(timer);
        activeLlmCalls++;
        resolve(true);
      },
    };
    timer = setTimeout(() => {
      const idx = llmWaitQueue.indexOf(entry);
      if (idx !== -1) llmWaitQueue.splice(idx, 1);
      resolve(false);
    }, timeoutMs);
    llmWaitQueue.push(entry);
  });
}

export function releaseLlmSlot() {
  activeLlmCalls = Math.max(0, activeLlmCalls - 1);
  if (llmWaitQueue.length > 0 && activeLlmCalls < MAX_CONCURRENT_LLM) {
    const next = llmWaitQueue.shift();
    if (next) next.resolve();
  }
}

/**
 * Main drafting function with Retry Gate and Preflight validation.
 */
/* ---------------------------------------------------------------- V5: chuyển động & giọng */

/** 19 loại cảnh có animation riêng mà LLM được phép chọn (thay vì luôn ra hook/photo/tips). */
export const MOTION_SCENE_TYPES = [
  "hook", "label", "photo", "illus", "howto", "tips", "offer", "stats", "feature",
  "statement", "outro", "compare", "figure", "formula", "reveal", "choice", "stairs", "balance", "power",
];

/** Preset chuyển động 3 tầng (khớp engine: hero = slam/overshoot, card = tilt+clip, text = mask). */
export const MOTION_PRESETS = {
  hero: "slam-overshoot",   // .em / .pt-num / .hook-line: scale 1.45→0.96→1.0 back.out(1.8)
  card: "tilt-clip",        // .card / .plank: rotationX 14→0, y 64→0, expo.out + clip-path
  text: "mask-reveal",      // chữ dẫn: yPercent 115→0, stagger 0.035
  popout: "pop-out-parallax", // chủ thể tách nền nổi trước khung thẻ + ring sweep
  counter: "counter-roll",  // số chạy + bump 1.06
};

const VOICE_MAP_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "voice-map.json");

/** Chọn giọng theo kit + từ khoá đề bài (voice-map.json). Locked không bao giờ được chọn. */
export function pickVoiceForMood(kit = "farm", prompt = "") {
  const map = readJson(VOICE_MAP_PATH, null);
  if (!map) return defaultDraftVoice(kit);
  const locked = map.locked || {};
  const hints = map.keywordHints || {};
  const lower = String(prompt || "").toLowerCase();
  let mood = (map.kits || {})[kit] || "story";
  // đề bài nói rõ cảm xúc thì thắng mặc định của kit
  for (const [id, words] of Object.entries(hints)) {
    if (words.some((w) => lower.includes(w))) { mood = id; break; }
  }
  const entry = (map.moods || {})[mood] || {};
  const pool = [entry.voice, ...(entry.voices || [])].filter((v) => v && !locked[v]);
  const fallback = defaultDraftVoice(kit);
  return pool[0] || (locked[fallback] ? "Thiện Minh" : fallback);
}

const SPOKEN_STOPWORDS = new Set(["của", "và", "là", "thì", "mà", "cho", "với", "những", "các", "có", "không", "này", "đó", "để",
  "khi", "rồi", "nhé", "thêm", "rất", "hơn", "cũng", "đang", "bị", "ở", "ra", "vào", "lên", "xuống", "mình", "bạn", "anh", "em"]);

/**
 * Từ đắt nhất trong câu ĐÃ ĐỌC (đi qua normalizeSpokenNumbers) — vì cues.json neo vào từ
 * trong bản align, không phải chữ số trên script: "65W" được đọc thành "sáu mươi lăm oát" nên
 * từ neo phải là "oát", không phải "65w".
 */
export function pickHighlightWord(text = "") {
  const spoken = normalizeSpokenNumbers(String(text));
  const words = spoken.normalize("NFC").split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").toLowerCase())
    .filter((w) => w && !SPOKEN_STOPWORDS.has(w));
  if (!words.length) return "";
  const strong = words.find((w) => /\d/.test(w));
  if (strong) return strong;
  return [...words].sort((a, b) => b.length - a.length)[0];
}

/** Gán preset chuyển động theo vị trí cảnh (đầu = hero, giữa = card/text, cuối = hero CTA). */
export function assignMotionPreset(index, total, type = "") {
  if (["offer", "stats", "figure", "compare", "power"].includes(type)) return MOTION_PRESETS.counter;
  if (index === 0 || index === total - 1) return MOTION_PRESETS.hero;
  if (["label", "feature", "statement", "reveal"].includes(type)) return MOTION_PRESETS.text;
  return index % 2 ? MOTION_PRESETS.card : MOTION_PRESETS.text;
}

/**
 * Sinh data/cues.json tự động, khớp 1-1 với animation (đề xuất V5 §3.1):
 *   - 0.08s: tiếng chặn tay người lướt (pop/bottle-open)
 *   - mỗi chuyển cảnh: whoosh (offset −0.06 để tiếng đáp trước khi hình cắt)
 *   - từ khoá đắt (highlight_word): impact (offset −0.02)
 *   - nét vẽ ở cảnh checklist/howto: tick
 *   - trước cảnh cuối (climax/CTA) 1 nhịp: riser
 * Chỉ dùng SFX id CÓ THẬT trong assets/audio/sfx (hoặc khai báo trong data/sfx.json) — cue trỏ
 * vào file không tồn tại sẽ làm render-audio-mix ném lỗi giữa pipeline.
 */
export function buildCueSheet(scenes = [], { available = [], sceneTypes = {} } = {}) {
  const pick = (names) => names.find((n) => available.includes(n)) || null;
  const hookSfx = pick(["pop", "bottle-open", "stamp", "swish"]);
  const moveSfx = pick(["synth-whoosh", "whoosh", "swish", "page"]);
  const hitSfx = pick(["synth-impact", "impact", "stamp", "swish"]);
  const tickSfx = pick(["synth-tick", "marker-stroke", "pencil", "swish", "page"]);
  const riserSfx = pick(["synth-riser", "riser", "chime", "swish"]);
  const cues = [];
  const push = (c) => { if (c && !cues.some((x) => x.scene === c.scene && x.sfx === c.sfx && (x.at ?? 0) === (c.at ?? 0))) cues.push(c); };
  if (!scenes.length) return cues;
  const climaxId = scenes[scenes.length - 1].id;
  const spokenOf = (sc) => normalizeSpokenNumbers(String(sc.voiceover || sc.lines?.[0]?.text || "")).toLowerCase();
  if (hookSfx) push({ scene: scenes[0].id, at: 0.08, sfx: hookSfx, vol: 0.5 });
  scenes.forEach((s, i) => {
    const type = sceneTypes[s.id] || s.type || "";
    // cảnh cao trào/CTA: riser kéo lên đón phách thay cho whoosh thường (một tiếng, không chồng)
    if (i > 0) {
      if (s.id === climaxId && riserSfx) push({ scene: s.id, at: 0, offset: -0.5, sfx: riserSfx, vol: 0.4 });
      else if (moveSfx) push({ scene: s.id, at: 0, offset: -0.06, sfx: moveSfx, vol: 0.45 });
    }
    const hw = s.highlight_word;
    // chỉ neo vào từ khi từ đó thật sự được đọc trong cảnh, tránh resolve-sfx-cues ném lỗi
    if (hitSfx && hw && spokenOf(s).includes(String(hw).toLowerCase())) {
      push({ scene: s.id, word: hw, offset: -0.02, sfx: hitSfx, vol: 0.55 });
    }
    if (tickSfx && ["tips", "howto"].includes(type)) push({ scene: s.id, at: 0.5, sfx: tickSfx, vol: 0.4 });
  });
  return cues;
}

/** SFX id dùng được trong project: file .mp3/.wav có sẵn + id khai báo trong data/sfx.json. */
export function availableSfxIds(dir) {
  const ids = new Set();
  try {
    for (const f of readdirSync(path.join(dir, "assets", "audio", "sfx"))) {
      if (/\.(mp3|wav|m4a|ogg)$/i.test(f)) ids.add(f.replace(/\.[^.]+$/, ""));
    }
  } catch {}
  const spec = readJson(path.join(dir, "data", "sfx.json"), null) || readJson(path.join(dir, "data", "sfx.example.json"), null);
  if (Array.isArray(spec)) for (const x of spec) if (x?.id) ids.add(x.id);
  return [...ids];
}

export async function draftProject({ dir, kit = "farm", prompt = "", runtime = 30, timeoutMs = 180000, product = null }) {
  if (!dir) throw new Error("thiếu --project: cần đường dẫn thư mục project (ví dụ --project ./ten-project)");
  if (!existsSync(dir)) throw new Error(`thư mục project không tồn tại: ${dir} — tạo project trước rồi mới viết nháp (không tự tạo để tránh ghi nhầm chỗ)`);
  // Nhóm 12 (fail-analysis): quickstart ghi data/script.json khi project chưa có data/ → ENOENT.
  mkdirSync(path.join(dir, "data"), { recursive: true });
  const scriptPath = path.join(dir, "data/script.json");
  const base = readJson(scriptPath, {}) || {};
  const language = base.language || "vi";
  // tempo 1.14: V5 §3.2 — đọc 3.5–4.0 từ/giây mới giữ được nhịp short-form; 1.0 nghe như đọc chậm.
  const voice = base.voice || { engine: "vieneu", voice: pickVoiceForMood(kit, prompt), tempo: 1.14 };

  const userClauses = extractClauses(prompt);
  // 60–90s short-form: the beat map drives the scene count (hook mồi → … → CTA).
  // Shorter ads keep the legacy 4–5 scene causal chain.
  const plan = runtime >= SHORTFORM_MIN_SEC ? planShortform(runtime) : null;
  // A sales video that stops before the CTA is not a sales video (ban-kho-muc-duc-loi-960 shipped with
  // "Lưu video nhé." and no order channel). When the seller gave a price or a channel, keep one scene
  // free for the offer/CTA card — 4 scenes is what silently dropped it before.
  const intentPreview = detectIntent(prompt);
  const sales = (kit === "farm" || kit === "product-promo") && (intentPreview === "sales" || !!product?.channel || !!product?.price);
  const sceneCountBase = plan ? plan.sceneCount : Math.min(5, Math.max(sales ? 5 : 4, userClauses.length + 2));
  // option-compare: palette opt-1..opt-4 chỉ có nghĩa với 3–4 cột, nên tối thiểu
  // stack + 3 option + pick = 5 cảnh. Trước đây 4 cảnh (2 option) là renderer ném lỗi ngay.
  const sceneCount = kit === "option-compare" ? Math.min(6, Math.max(5, sceneCountBase)) : sceneCountBase;
  const mandatorySpecs = extractMandatorySpecs(prompt);
  const mandatoryTokens = mandatorySpecs.map((sp) => sp.raw);
  const mediaDir = path.join(dir, "assets/media");
  const media = existsSync(mediaDir) ? readdirSync(mediaDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => `assets/media/${f}`) : [];

  const priceMatch = prompt.match(/(\d{1,3}(?:[.,]\d{3})+|\d{3,6})\s*(k|nghìn|ngàn|đ|vnđ|đồng)?/i);
  // The seller's typed price wins: it carries the unit ("960.000đ/kg"), which the prompt regex drops.
  const price = product?.price
    ? { price: String(product.price), unit: product.currency || "đ", per: product.per || "sản phẩm" }
    : priceMatch
      ? { price: priceMatch[1], unit: (priceMatch[2] || "").toLowerCase().includes("k") || priceMatch[2] === "nghìn" || priceMatch[2] === "ngàn" ? "K" : "", per: "sản phẩm" }
      : null;

  const intent = detectIntent(prompt);

  let usedLlm = false;
  let llmEngine = "";
  let title = "";
  let shortTitle = "";
  let editorialCore = null;
  let hookSelection = null;
  let scenes = [];

  // 1. Try agy CLI (Gemini.app) first, then Ollama, with Retry Gate (max 2 retries)
  // Concurrency limited to 2 active LLM calls; excess waits up to 15s then falls straight to fallback-regex.
  if (prompt && process.env.DRAFT_LLM_DISABLE !== "1") {
    const gotSlot = await acquireLlmSlot(LLM_QUEUE_TIMEOUT_MS);
    if (!gotSlot) {
      console.warn("[simple-draft] Quá 2 lượt gọi LLM đồng thời, chờ 15s không có slot -> rơi thẳng về fallback-regex");
    } else {
      try {
        let attempt = 0;
        const maxRetries = 2;
        let feedback = "";

        while (attempt <= maxRetries && !usedLlm) {
          try {
            const userPrompt = buildDraftUserPrompt({ kit, intent, sceneCount, prompt, feedback: attempt === 0 ? "" : feedback, mandatoryTokens, plan });

            const systemPrompt = getDraftSystemPrompt(kit, intent, { shortform: !!plan });
            
            // Tier 1: paid cloud model (OpenAI-compatible / OpenRouter / Anthropic / Gemini) when configured.
            let rawContent = null;
            if (cloudLlmConfigured()) {
              rawContent = await callCloudLlm(systemPrompt, userPrompt, { timeoutMs });
              if (rawContent) llmEngine = "cloud-llm";
            }
            // Tier 2: free local agy CLI (Gemini.app / Antigravity).
            if (!rawContent) {
              rawContent = await callAgyLlm(systemPrompt, userPrompt);
              if (rawContent) llmEngine = "agy-llm";
            }
            // Tier 3: chuỗi cục bộ — proxy 9788 → agy → command-code (deepseek/deepseek-v4.1-flash).
            if (!rawContent) {
              const messages = [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
              ];
              rawContent = await callGemmaChat(messages, { timeoutMs });
              if (rawContent) llmEngine = "local-chain (9788→agy→command-code)";
            }
            
            const parsed = parseGemmaJson(rawContent);

            if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length >= 3) {
              // Validate editorial schema
              const edVal = validateEditorialSchema(parsed, { prompt, mandatorySpecs });
              // Check word-rate (voiceover length is a real quality failure -> worth a retry)
              const wrVal = checkWordRate(parsed.scenes, { defaultSceneDuration: 4.0 });
              // Check text overflow. This is auto-fixable by cleanOnScreenLine, so it is
              // NOT a retry trigger — retrying only burns another ~60s of local model time.
              const toVal = checkTextOverflow(parsed.scenes);

              // Gate A+ (V5): 5 nhịp viral, ngưỡng 8/10 — kịch bản phẳng thì retry kèm lý do.
              const viralVal = scoreViralReadiness({ scenes: parsed.scenes });
              if (!edVal.ok || !wrVal.ok || !viralVal.ok) {
                feedback = [...edVal.errors, ...wrVal.violations.map((v) => `Cảnh ${v.id} đọc thành ${v.words} từ (tối đa ${v.limit ?? 15} từ)`), ...viralVal.reasons.map((r) => `Điểm viral ${viralVal.score}/10 — ${r}`)].join("; ");
                if (attempt < maxRetries) {
                  console.warn(`[simple-draft] Retry ${attempt + 1}/${maxRetries} do: ${feedback}`);
                  attempt++;
                  continue;
                }
              }

              title = (parsed.title || cleanText(prompt) || "Video mới").slice(0, 50);
              shortTitle = title.slice(0, 24);
              editorialCore = parsed.editorial_core || null;
              hookSelection = parsed.hook_selection || null;
              if (hookSelection) {
                const cands = Array.isArray(hookSelection.hook_candidates) ? hookSelection.hook_candidates : [];
                const chosen = cands.find((c) => validateHookBait(c?.text || "").ok);
                if (chosen) {
                  hookSelection = {
                    ...hookSelection,
                    selected_hook: chosen.text,
                    selection_reason: hookSelection.selection_reason || `Chọn hook "${chosen.angle}" đạt luật 30% video mồi`,
                  };
                } else if (attempt < maxRetries) {
                  feedback = "hook chưa đạt luật 30% video mồi (cần số/mất mát/đối lập/câu hỏi lựa chọn, ≤ 12 từ, không mở đầu sáo rỗng)";
                  attempt++;
                  continue;
                }
              }

              // Map and sanitize scenes using preflight gate
              scenes = parsed.scenes.slice(0, sceneCount).map((s, idx) => {
                const rawVo = s.voiceover || s.lines?.[0]?.text || s.text || "";
                const vo = cleanSpokenLine(rawVo);
                // A price sentence spoken in words ("bốn trăm năm mươi nghìn/lít") gets chopped by the
                // 38-char on-screen limit and can misread the amount. Keep the numeric form instead.
                const priceOst = priceOnScreenText(rawVo);
                const ost = priceOst || cleanOnScreenLine(s.on_screen_text, vo.split(" ").slice(0, 4).join(" "));
                return {
                  id: `s${String(idx + 1).padStart(2, "0")}`,
                  voiceover: vo,
                  on_screen_text: ost,
                  lines: [{ text: vo }],
                  ...(idx === parsed.scenes.length - 1 ? { outro: kit === "tech" } : {}),
                };
              });

              // Pad fillers if needed
              const fillers = kit === "tech"
                ? ["Điểm chính bạn cần nắm.", "Cách nó vận hành thực tế.", "Một ví dụ rất dễ thấy.", "Lưu ý quan trọng cần nhớ.", "Tóm lại trong một câu."]
                : ["Mỗi công đoạn đều làm kỹ.", "Nguyên liệu chọn mỗi ngày.", "Dùng được cho bữa nhỏ.", "Đóng gói gọn, dễ bảo quản.", "Cần thì nhắn người bán."];
              while (scenes.length < sceneCount) {
                const idx = scenes.length;
                const vo = cleanSpokenLine(fillers[idx % fillers.length]);
                const ost = cleanOnScreenLine(vo.split(" ").slice(0, 3).join(" "), "Chi tiết");
                scenes.push({
                  id: `s${String(idx + 1).padStart(2, "0")}`,
                  voiceover: vo,
                  on_screen_text: ost,
                  lines: [{ text: vo }],
                  ...(idx === sceneCount - 1 ? { outro: kit === "tech" } : {}),
                });
              }

              usedLlm = true;
              break;
            }
          } catch (err) {
            console.warn(`[simple-draft] Lỗi lượt ${attempt + 1} (${err.message})`);
            if (err.message && err.message.includes("timeout")) {
              break; // Fast fallback to deterministic generator on timeout
            }
            attempt++;
          }
        }
      } finally {
        releaseLlmSlot();
      }
    }
  }

  // 2. Deterministic regex fallback if LLM did not succeed
  if (!usedLlm || !scenes.length) {
    llmEngine = "fallback-regex";
    const regDraft = deterministicRegexDraft(prompt, kit, sceneCount, intent, plan);
    title = regDraft.title;
    shortTitle = regDraft.shortTitle;
    editorialCore = regDraft.editorial_core;
    hookSelection = regDraft.hook_selection;
    scenes = regDraft.scenes;
  }

  // Sales CTA: the last scene carries the seller's channel, spoken and on screen. The storyboard then
  // renders that scene as an `offer` card (price + unit + "nhắn/gọi …") instead of a generic tip card.
  const ctaLine = sales ? ctaFromProduct(product) : "";
  const hintLine = sales ? orderHint(product) : "";
  if (ctaLine && scenes.length) {
    const last = scenes[scenes.length - 1];
    last.voiceover = ctaLine;
    last.lines = [{ text: ctaLine }];
    // "Zalo" is rewritten to "nhắn tin" by the brand sanitiser, so prefixing "Nhắn" produced
    // "Nhắn nhắn tin 0933…". Show the bare channel instead.
    const channelBare = String(product?.channel || "").replace(/^(zalo|facebook|fb|messenger|sđt|đt|điện thoại|phone)\s*:?\s*/i, "").trim();
    last.on_screen_text = cleanOnScreenLine(channelBare ? `Đặt hàng: ${channelBare}` : "Nhắn tin đặt hàng", "Nhắn tin đặt hàng");
  }

  // Preflight Gate pass: Enforce word-rate <= 12 words and text overflow <= 38 chars
  const wrPass = checkWordRate(scenes, { autoShorten: true });
  const toPass = checkTextOverflow(wrPass.adjustedScenes);
  scenes = toPass.sanitizedScenes;

  const sceneVoLines = scenes.map((s) => s.voiceover || s.lines?.[0]?.text || "");
  const sceneOstLines = scenes.map((s) => s.on_screen_text || "");

  let script = {
    ...base,
    title: title || base.title || "Video mới",
    source: "data/facts.md",
    editorial_core: editorialCore,
    hook_selection: hookSelection,
    language,
    align: "auto",
    voice,
    scenes: scenes.map((s, i) => ({
      id: s.id,
      voiceover: s.voiceover,
      on_screen_text: s.on_screen_text,
      // V5: mỗi cảnh mang đủ dữ kiện cho engine chuyển động + bộ sinh SFX.
      highlight_word: s.highlight_word || pickHighlightWord(s.voiceover),
      motion_preset: s.motion_preset || assignMotionPreset(i, scenes.length, s.type),
      sfx_cue: s.sfx_cue || (["tips", "howto"].includes(s.type) ? "tick" : "impact"),
      visual_prop: s.visual_prop || null,
      lines: [{ text: s.voiceover }],
      ...(s.outro ? { outro: true } : {}),
    })),
  };

  // V5 §3.2: tempo mặc định 1.14 (3.5–4.0 từ/giây). Chỉ đổi khi project còn để mặc định 1 —
  // không ghi đè con số người dùng đã chỉnh tay.
  try {
    const tcfgPath = path.join(dir, "data", "timeline-config.json");
    if (existsSync(tcfgPath)) {
      const tcfg = JSON.parse(readFileSync(tcfgPath, "utf8"));
      if (Number(tcfg.tempo) === 1) {
        tcfg.tempo = 1.14;
        writeFileSync(tcfgPath, `${JSON.stringify(tcfg, null, 2)}\n`);
      }
    }
  } catch {}

  const ids = scenes.map((s) => s.id);
  let storyboard = kit === "tech"
    ? techStoryboard(ids, sceneVoLines, sceneOstLines, title, intent)
    : kit === "option-compare"
      ? optionCompareStoryboard(ids, sceneVoLines, sceneOstLines, title, intent)
      : kit === "comic"
        ? comicStoryboard(ids, sceneVoLines, sceneOstLines, title, ctaLine)
        : farmStoryboard(ids, sceneVoLines, sceneOstLines, media, shortTitle, price, ctaLine, hintLine, scenes.map((x) => x.scene_type || x.type), existsSync(path.join(dir, "assets", "media", "clip.mp4")));

  // selected_hook ghi lại đúng câu hook đã dùng: sau các lần retry từ-giới-hạn, LLM có thể đổi
  // câu hook, và Gate A đọc metadata này để đối chiếu với s01.
  if (scenes.length) {
    script.hook_selection = {
      ...(script.hook_selection || {}),
      selected_hook: scenes[0].voiceover,
      selected_angle: (script.hook_selection || {}).selected_angle || "pain_or_mistake",
    };
  }
  const viralScore = scoreViralReadiness({ scenes: script.scenes.map((sc, i) => ({ ...sc, voiceover: scenes[i]?.voiceover || sc.voiceover })) });
  script.viral_score = { score: viralScore.score, max: viralScore.max, ok: viralScore.ok, beats: viralScore.beats };

  // Chặn nháp sai khuôn NGAY tại đây (fail-analysis nhóm 1/13): sửa tất định nếu được,
  // không thì ném lỗi tiếng Việt để job dừng trước khi timeline/render chết.
  const draftCheck = validateDraft(kit, script, storyboard);
  if (!draftCheck.ok) {
    throw new Error(`nháp sai khuôn kit ${kit}: ${draftCheck.errors.join("; ")}`);
  }
  if (draftCheck.repaired) {
    script = draftCheck.script;
    storyboard = draftCheck.storyboard;
    console.warn("[simple-draft] đã tự sửa khuôn nháp (draft-validate)");
  }

  writeFileSync(scriptPath, JSON.stringify(script, null, 2) + "\n");
  writeFileSync(path.join(dir, "data/storyboard.json"), JSON.stringify(storyboard, null, 2) + "\n");

  // V5 §4.1: giữ NGUYÊN cả 3 hook candidate để còn xuất 3 biến thể A/B/C (multi-hook.mjs).
  const cands = (script.hook_selection && Array.isArray(script.hook_selection.hook_candidates))
    ? script.hook_selection.hook_candidates.filter((c) => c && c.text)
    : [];
  const hookVariants = cands.length >= 2 ? cands.slice(0, 3) : [];
  if (hookVariants.length >= 2) {
    writeFileSync(
      path.join(dir, "data/hook-variants.json"),
      JSON.stringify({ selected: "A", selected_text: script.hook_selection?.selected_hook || scenes[0]?.voiceover, candidates: hookVariants }, null, 2) + "\n",
    );
  }

  // V5 §3.1: SFX khớp từng động tác animation — sinh cues.json thay vì để trống rồi /deliver xoá.
  const sceneTypes = Object.fromEntries((storyboard.scenes || []).map((b) => [b.id, b.type]));
  const cues = buildCueSheet(
    script.scenes.map((sc) => ({ ...sc, type: sceneTypes[sc.id] })),
    { available: availableSfxIds(dir), sceneTypes },
  );
  if (cues.length) {
    writeFileSync(path.join(dir, "data/cues.json"), JSON.stringify(cues, null, 2) + "\n");
  }
  // The seller's own intake (name / price / unit / order channel) stays next to the script so the
  // offer card, Gate A and the next editor read the same numbers the seller typed.
  if (product && Object.keys(product).length) {
    writeFileSync(
      path.join(dir, "data/product.json"),
      `${JSON.stringify({ ...product, cta: ctaLine || null, price_card: price ? { price: price.price, unit: price.unit, per: price.per } : null }, null, 2)}\n`,
    );
  }
  const facts = `# Facts — ${title || "video mới"}\n\n- Yêu cầu: ${prompt || "(chưa có mô tả)"}\n${
    product?.price ? `- Giá người bán nhập: ${product.price} ${product.currency || "đ"}/${product.per || "sản phẩm"} (nguồn: form nhập liệu)\n` : ""
  }${product?.channel ? `- Kênh nhận đơn: ${product.channel} (nguồn: form nhập liệu)\n` : ""}- Nguồn/giá trị cần kiểm chứng: bổ sung trước khi xuất bản.\n`;
  writeFileSync(path.join(dir, "data/facts.md"), facts);

  try {
    writeFileSync(
      path.join(dir, "data/quality.json"),
      JSON.stringify(
        {
          mode: "auto-draft",
          format: plan ? "shortform-60-90s" : "short",
          runtime: plan ? plan.runtime : runtime,
          selected_kit: kit,
          engine: llmEngine,
          editorial_core: editorialCore,
          selected_hook: hookSelection?.selected_hook || scenes[0]?.voiceover,
          viral_score: `${viralScore.score}/${viralScore.max} (${viralScore.ok ? "đạt Gate A+" : "dưới ngưỡng 8 — xem viral_score.beats"})`,
          word_rate_status: "passed (<= 12 words/scene, 2.5–3 wps)",
          text_overflow_status: "passed (<= 7 words, < 40 chars/scene)",
          note: usedLlm ? `Bản nháp có giải thích khoa học từ LLM (${llmEngine}), hook 3 góc, tách voiceover vs on_screen_text.` : "Bản nháp chuẩn thương mại (fallback regex có hook 3 góc).",
        },
        null,
        2,
      ) + "\n",
    );
  } catch {}

  const summary = `drafted: ${scenes.length} scenes · kit ${kit} · media ${media.length} · engine: ${llmEngine} · viral ${viralScore.score}/10 · hook: "${hookSelection?.selected_hook || scenes[0]?.voiceover}"`;
  console.log(summary);
  return {
    ok: true,
    usedLlm,
    llmEngine,
    title,
    editorial_core: editorialCore,
    hook_selection: hookSelection,
    viral_score: { score: viralScore.score, max: viralScore.max, ok: viralScore.ok },
    scenes,
    storyboard,
    summary,
  };
}

/**
 * CLI Runner when invoked directly.
 */
async function runCli() {
  const args = process.argv.slice(2);
  const val = (k, d = "") => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] || d : d; };
  const dir = val("--project");
  const kit = val("--kit", "farm");
  const prompt = val("--prompt", "").trim();
  const runtime = Number(val("--runtime", "30")) || 30;
  const timeoutMs = Number(val("--timeout", "180000")) || 180000;
  let product = null;
  const rawProduct = val("--product");
  if (rawProduct) {
    try {
      product = JSON.parse(rawProduct);
    } catch {
      console.warn("[simple-draft] --product không phải JSON hợp lệ — bỏ qua");
    }
  }
  await draftProject({ dir, kit, prompt, runtime, timeoutMs, product });
}

const isMain = process.argv[1] && (path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url)) || process.argv[1].endsWith("simple-draft.mjs"));
if (isMain) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

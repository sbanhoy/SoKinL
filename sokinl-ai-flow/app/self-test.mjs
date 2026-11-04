// Offline self-test: no gflow, no Flow session, no file writes.
// Proves the planning / guard / gate logic is deterministic and honest.
// Run: node app/self-test.mjs   → exit 0 when every test passes.
import {
  APP_VERSION, PLAN_VERSION, VIDEO_MODELS, MODEL_IDS, EDITOR_URL, MAX_CLIP_COUNT,
  ROLE_IDS, IMAGE_MODEL, estimateCredits, guardBudget, normalizeRole,
} from "./config.mjs";
import { planBrief, buildStoryboard, commandScript, RUNTIMES } from "./planner.mjs";
import { evaluateAuthGate, NEED_LOGIN_COMMAND } from "./auth-gate.mjs";
import { describeAuth } from "./gflow.mjs";
import { buildHandoff, HANDOFF_DEFS } from "./handoff.mjs";

let pass = 0;
const failures = [];
function test(name, fn) {
  try {
    fn();
    pass += 1;
    console.log(`PASS ${name}`);
  } catch (err) {
    failures.push({ name, message: err.message });
    console.log(`FAIL ${name} — ${err.message}`);
  }
}
const ok = (cond, msg) => { if (!cond) throw new Error(msg || "assertion failed"); };
const eq = (a, b, msg) => ok(a === b, `${msg || "eq"}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
const re = (text, pat, msg) => ok(pat.test(String(text)), `${msg || "regex"}: ${pat}`);

const BRIEF = {
  title: "Self-test brief",
  format: "product",
  runtime: 30,
  aspect: "9:16",
  model: "veo-fast",
  budgetCredits: 100,
  tone: "warm cinematic, soft window light",
  subject: "a ceramic coffee cup on a wooden table",
  location: "a sunlit kitchen",
  detail: "matte glaze, gentle steam, no text",
  refs: [
    { name: "cup", role: "product", path: "assets/refs/product/cup.png" },
    { name: "barista", role: "character", path: "assets/refs/character/barista.png" },
    { name: "mood", role: "style", path: "assets/refs/style/mood.png" },
    { name: "kitchen", role: "location", path: "assets/refs/background/kitchen.png" },
  ],
};
const stable = (v) => JSON.stringify(v);

/* ------------------------------------------------------------------ tests */

test("version constants are v4", () => {
  eq(APP_VERSION, "4.0.0");
  eq(PLAN_VERSION, "v4");
  eq(MAX_CLIP_COUNT, 1, "one generation per clip");
  eq(IMAGE_MODEL, "nano-pro");
});

test("model matrix matches real gflow limits", () => {
  ok(MODEL_IDS.includes("veo-lite") && MODEL_IDS.includes("veo-fast") && MODEL_IDS.includes("omni-flash"), "known models present");
  eq(stable(VIDEO_MODELS["veo-lite"].durations), stable([4, 6, 8]));
  eq(stable(VIDEO_MODELS["veo-fast"].durations), stable([4, 6, 8]));
  ok(VIDEO_MODELS["omni-flash"].durations.includes(10), "omni-flash supports 10s");
  eq(stable(VIDEO_MODELS["veo-quality"].durations), stable([8]), "quality is 8s only");
  eq(VIDEO_MODELS["veo-quality"].r2v, false, "quality has no r2v");
  eq(VIDEO_MODELS["omni-flash"].refCap, 7);
  eq(VIDEO_MODELS["veo-fast"].refCap, 3);
  for (const id of MODEL_IDS) ok(VIDEO_MODELS[id].credits >= 0, `${id} credits >= 0`);
});

test("planner is deterministic (same brief → identical plan)", () => {
  const a = planBrief(BRIEF);
  const b = planBrief({ ...BRIEF });
  const c = planBrief(JSON.parse(JSON.stringify(BRIEF)));
  ok(stable(a) === stable(b), "two runs differ");
  ok(stable(a) === stable(c), "JSON round-trip differs");
  eq(a.planVersion, PLAN_VERSION);
  eq(a.appVersion, APP_VERSION);
  ok(a.segments.length > 0, "segments produced");
});

test("every segment duration is valid for its model", () => {
  for (const model of MODEL_IDS) {
    const allowed = VIDEO_MODELS[model].durations;
    for (const runtime of Object.keys(RUNTIMES).map(Number)) {
      const plan = planBrief({ ...BRIEF, model, runtime });
      for (const seg of plan.segments) {
        ok(allowed.includes(seg.duration), `${model}/${runtime}s: ${seg.id} duration ${seg.duration}s not in ${allowed.join("/")}`);
        eq(seg.model, model);
      }
      if (plan.plannedSeconds < runtime) ok(plan.warnings.some((w) => w.includes("không phủ đủ")), `${model}/${runtime}s: short plan must warn`);
    }
  }
});

test("duration allocation covers the runtime when feasible", () => {
  for (const runtime of [15, 20, 30]) {
    const plan = planBrief({ ...BRIEF, runtime });
    ok(plan.plannedSeconds >= runtime, `${runtime}s plan only covers ${plan.plannedSeconds}s`);
    ok(plan.overshoot <= 8, `overshoot ${plan.overshoot}s too large at ${runtime}s`);
  }
});

test("credit estimate ≥ 0 and respects rate overrides", () => {
  const plan = planBrief(BRIEF);
  const credits = plan.credits;
  ok(credits.total >= 0 && credits.videoCredits >= 0 && credits.imageCredits === 0, "credits sane");
  eq(credits.perSegment.length, plan.segments.length);
  eq(credits.total, plan.segments.length * VIDEO_MODELS["veo-fast"].credits);
  eq(plan.creditsEstimate, credits.total);
  const cheap = planBrief({ ...BRIEF, creditRates: { "veo-fast": 7 } });
  eq(cheap.credits.total, cheap.segments.length * 7, "creditRates override");
  const zero = estimateCredits({ model: "veo-fast", segments: [], brief: {} });
  eq(zero.total, 0);
});

test("budget guard blocks at 0 and when estimate exceeds budget", () => {
  eq(planBrief({ ...BRIEF, budgetCredits: 0 }).budgetGuard.code, "budget_zero");
  eq(planBrief({ ...BRIEF, budgetCredits: 10 }).budgetGuard.code, "budget_exceeded");
  const within = planBrief({ ...BRIEF, budgetCredits: 200 }).budgetGuard;
  eq(within.code, "within_budget");
  const free = guardBudget({ total: 0 }, 0, { zeroCreditOk: true, action: "dry-pack" });
  ok(free.ok && free.code === "zero_credit", "zero-credit action allowed at budget 0");
  const blocked = guardBudget({ total: 0 }, 0, { action: "generate" });
  ok(!blocked.ok && blocked.code === "budget_zero", "generate blocked when total is 0 and budget is 0");
});

test("auth gate returns needs_login with the exact login command", () => {
  const expired = evaluateAuthGate({ installed: true, auth: { checked: true, needsLogin: true, reason: "expired" } });
  eq(expired.code, "needs_login");
  ok(!expired.ok);
  ok(String(expired.command).includes("gflow auth login"), "command names gflow auth login");
  eq(NEED_LOGIN_COMMAND, "gflow auth login --browser chrome");
  const ready = evaluateAuthGate({ installed: true, auth: { checked: true, needsLogin: false } });
  ok(ready.ok, "signed-in session passes");
  eq(evaluateAuthGate({ installed: false, auth: { checked: true, needsLogin: true } }).code, "gflow_missing");
  eq(evaluateAuthGate(null).code, "auth_unknown");
  eq(evaluateAuthGate({ installed: true, auth: { checked: false } }).code, "auth_unknown");
});

test("describeAuth correctly distinguishes verified session from slow network banner", () => {
  const verified = describeAuth({
    code: 0,
    stdout: "Probing Flow session (may take up to ~45s on a slow network)...\nFlow session verified as test@gmail.com.",
    stderr: '{"source": "status", "level": "warning"}'
  });
  eq(verified.checked, true);
  eq(verified.needsLogin, false);
  eq(verified.reason, "ok");

  const locked = describeAuth({
    code: 1,
    stdout: "Could not verify the Flow session.",
    stderr: '{"source": "status", "error": "ProfileLockedError"}'
  });
  eq(locked.needsLogin, true);
  eq(locked.reason, "locked");

  const networkErr = describeAuth({
    code: 1,
    stdout: "Could not verify the Flow session. Check network connectivity and retry; re-login is only needed if the session is actually dead.",
    stderr: ""
  });
  eq(networkErr.needsLogin, true);
  eq(networkErr.reason, "network");

  const expired = describeAuth({
    code: 1,
    stdout: "Authentication expired. Run gflow auth login.",
    stderr: ""
  });
  eq(expired.needsLogin, true);
  eq(expired.reason, "expired");
});

test("still + clip prompts follow the Flow scripting contract", () => {
  const plan = planBrief(BRIEF);
  for (const seg of plan.segments) {
    ok(seg.imagePrompt.startsWith("GENERATE THE STORYBOARD IMAGE NOW."), `${seg.id} still prompt must start with the generate command`);
    re(seg.imagePrompt, /One image, single 9:16 frame/, `${seg.id} still declares one 9:16 frame`);
    re(seg.imagePrompt, /NO TEXT IN THE IMAGE/, `${seg.id} still forbids text`);
    ok(seg.videoPrompt.startsWith("NO TEXT IN THE IMAGE"), `${seg.id} clip prompt opens with the text ban`);
    re(seg.videoPrompt, /ONE SHOT, \d+s, 9:16\./, `${seg.id} clip declares one shot + duration`);
    ok(["i2v", "r2v", "t2v"].includes(seg.mode), `${seg.id} mode is real`);
  }
  const wide = planBrief({ ...BRIEF, aspect: "16:9" });
  re(wide.segments[0].imagePrompt, /single 16:9 frame/, "aspect honoured in stills");
  re(wide.segments[0].videoPrompt, /, 16:9\./, "aspect honoured in clips");
});

test("ref roles normalize and handles stay unique", () => {
  const plan = planBrief(BRIEF);
  eq(plan.refs.length, 4);
  ok(plan.refs.every((r) => ROLE_IDS.includes(r.role)), `roles must be ${ROLE_IDS.join("/")}`);
  ok(plan.refs.some((r) => r.role === "environment" && r.name === "kitchen"), "legacy location → environment");
  eq(normalizeRole("location"), "environment");
  const handles = plan.refs.map((r) => r.handle);
  ok(handles.every((h) => h.startsWith("@")), "handles use @PascalCase form");
  eq(new Set(handles.map((h) => h.toLowerCase())).size, handles.length, "handles unique");
  for (const seg of plan.segments) {
    ok(seg.refs.length <= VIDEO_MODELS[seg.model].refCap, `${seg.id} exceeds refCap`);
    ok(seg.videoPrompt.includes("REFERENCES") || seg.refs.length === 0, `${seg.id} references line present`);
  }
});

test("storyboard pack is free and needs login", () => {
  const plan = planBrief(BRIEF);
  const sb = buildStoryboard(plan);
  eq(sb.model, IMAGE_MODEL);
  eq(sb.credits, 0, "stills cost 0 video credits");
  eq(sb.requiresLogin, true);
  re(sb.loginCommand, /gflow auth login/, "storyboard names the login command");
  eq(sb.prompts.length, plan.segments.length);
  eq(sb.prompts[0].file, "storyboard/s01.png");
});

test("command script uses verified gflow flags and never batches", () => {
  const plan = planBrief(BRIEF);
  const script = commandScript(BRIEF, plan, { slug: "self-test" });
  re(script, /gflow image t2i .+ --aspect 9:16 --model nano-pro -o storyboard\/s01\.png/, "still command");
  re(script, /gflow video i2v -i storyboard\/s\d+\.png/, "i2v command");
  re(script, /gflow instructions apply flow-pack\/agent-brief\.toml/, "agent brief applied");
  re(script, /gflow auth login --browser chrome/, "login guidance");
  const runs = (script.match(/gflow video i2v/g) || []).length;
  eq(runs, plan.segments.length, "exactly one video command per segment");
  eq((script.match(/--count 1/g) || []).length, plan.segments.length, "count is always 1");
  ok(!/--count(?:=|\s+)["']?[2-9]/.test(script), "no multi-count flags");
  ok(!script.includes("--duration 10 ") || plan.model === "omni-flash" || !plan.segments.some((s) => s.duration === 10), "10s only where allowed");
});

test("handoff tracks the six steps in order", () => {
  eq(HANDOFF_DEFS.length, 6);
  eq(HANDOFF_DEFS.map((d) => d.id).join(","), "brief,storyboard,hero,batch,qc,master");
  const fresh = buildHandoff({ hasBrief: false, segments: 0 });
  eq(fresh.total, 6);
  eq(fresh.next, "brief");
  eq(fresh.readyForEditor, false);
  const briefed = buildHandoff({ hasBrief: true, subject: "cup", segments: 5 });
  eq(briefed.next, "storyboard");
  const warn = buildHandoff({ hasBrief: true, subject: "cup", storyboardImages: 0, storyboardApprovedAt: "2026-10-27T00:00:00Z", segments: 5 });
  eq(warn.steps.find((s) => s.id === "storyboard").status, "warn");
  ok(warn.warnings.length === 1, "approved-but-empty storyboard warns");
  const done = buildHandoff({
    hasBrief: true, subject: "cup", storyboardImages: 5, storyboardApprovedAt: "2026-10-27T00:00:00Z",
    segments: 5, heroClips: 1, clips: 5, hasQc: true, hasMaster: true,
  });
  ok(done.steps.every((s) => s.status === "done"), "all six steps done");
  eq(done.doneCount, 6);
  eq(done.next, null);
  eq(done.readyForEditor, true);
  eq(done.editorUrl, EDITOR_URL);
});

test("empty brief still yields a usable plan", () => {
  const plan = planBrief({});
  ok(plan.segments.length > 0, "default plan has segments");
  ok(plan.credits.total >= 0, "default credits sane");
  ok(plan.instructions.length > 0, "instruction cards present");
  ok(Array.isArray(plan.warnings), "warnings array present");
});

/* --------------------------------------------------------------- summary */

console.log("");
if (failures.length) {
  console.log(`RESULT FAIL ${pass} passed, ${failures.length} failed`);
  for (const f of failures) console.log(`  - ${f.name}: ${f.message}`);
  process.exit(1);
}
console.log(`RESULT PASS ${pass}/${pass} tests`);
process.exit(0);

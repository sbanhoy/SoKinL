// Which voice a new project starts with: the theme's voice for the language
//   < a video-type profile (theme.json "voiceProfile", or new-project --profile=), read from
//     ds-tao-video/scripts/voice-map.json — one Vietnamese voice per kind of video (tech-brief, comic-hype, ...)
//   < the user's ~/.agentvid/voice.json (shared with the explainer skills)
//   < new-project flags --engine= --voice= --region=bac|trung|nam.
// voice.json: {"engine": "vieneu", "voice": "Thùy Dung"} (applies to Vietnamese, the explainer format) or per language
// {"vi": {"engine": "vieneu", "voice": "Thùy Dung"}, "en": {"engine": "gemini", "voice": "Puck"}}.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { agentvidHome } from "./vieneu-env.mjs";

const defined = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v != null && v !== ""));
export const PROJECT_VOICE_ENGINES = ["gemini", "elevenlabs", "soniox", "vieneu"];
export const VIENEU_REGIONS = ["bac", "trung", "nam"];
// the video-type -> voice table lives once, next to the Vietnamese TTS pipeline ($STUDIO_VOICE_MAP overrides it)
export const VOICE_MAP_PATH = process.env.STUDIO_VOICE_MAP || join(homedir(), ".claude", "skills", "ds-tao-video", "scripts", "voice-map.json");

/** ~/.agentvid/voice.json (or $AGENTVID_HOME), {} when missing or unreadable. */
export function readVoicePrefs() {
  const file = join(agentvidHome(), "voice.json");
  try {
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  } catch {
    console.warn(`voice: ${file} is not valid JSON, ignored`);
    return {};
  }
}

/** The voice-map.json of video-type profiles, {} when missing or unreadable. */
export function readVoiceMap() {
  const file = VOICE_MAP_PATH;
  try {
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  } catch {
    console.warn(`voice: ${file} is not valid JSON, ignored`);
    return {};
  }
}

/**
 * profile (kind of video: tech-brief, explainer, comic-hype, ...) -> VieNeu preset name.
 * null when the profile deliberately has no TTS voice ("(giữ giọng người nói)": talking-head footage).
 */
export function profileVoice(profile, map = readVoiceMap()) {
  const profiles = map.profiles || {};
  if (!Object.keys(profiles).length)
    throw new Error(`voice profile "${profile}": no profiles in ${VOICE_MAP_PATH} (point $STUDIO_VOICE_MAP at ds-tao-video/scripts/voice-map.json)`);
  const entry = profiles[profile];
  if (!entry) throw new Error(`unknown voice profile "${profile}" (available: ${Object.keys(profiles).join(", ")})`);
  const name = typeof entry === "string" ? entry : entry.voice;
  if (!name || name.startsWith("(")) return null;
  return name;
}

/**
 * themeVoice: theme.json voices[language]; prefs: voice.json; profile: video-type name (may come from theme.json
 * voiceProfile); flags: { engine, voice, region }; catalog: vieneu voices; voiceMap: preloaded voice-map.json.
 * -> { voice, from } where `from` names what decided it.
 */
export function resolveProjectVoice({ themeVoice, prefs = {}, language, flags = {}, catalog = [], profile = "", voiceMap }) {
  if (flags.engine && !PROJECT_VOICE_ENGINES.includes(flags.engine))
    throw new Error(`unknown voice engine "${flags.engine}" (use ${PROJECT_VOICE_ENGINES.join(", ")})`);
  if (flags.region && !VIENEU_REGIONS.includes(flags.region))
    throw new Error(`unknown VieNeu region "${flags.region}" (use ${VIENEU_REGIONS.join(", ")})`);
  // the flat explainer format carries only a VieNeu preset name ("engine": "vieneu" is written by its setup, not a
  // choice), so it only renames the voice of a theme that already reads Vietnamese with VieNeu
  const flat = language === "vi" && themeVoice.engine === "vieneu" ? { voice: prefs.voice } : {};
  const pref = defined(prefs[language] ?? flat);
  const over = { ...pref, ...defined({ engine: flags.engine, voice: flags.voice }) };
  // a profile only names a VieNeu voice (the catalog is Vietnamese) and never overrides an explicit choice
  // kill switch: STUDIO_VOICE_PROFILE=off -> bo qua profile, quay lai dung giong theme (hanh vi truoc 2026-11-01)
  const profilesOff = /^(off|0|none|no)$/i.test(process.env.STUDIO_VOICE_PROFILE || "");
  const profileName = profile && !profilesOff ? profileVoice(profile, voiceMap ?? readVoiceMap()) : null;
  const engineNow = over.engine || themeVoice.engine;
  const profiled = profileName && language === "vi" && engineNow === "vieneu" && !over.voice ? { voice: profileName } : {};
  const want = { ...profiled, ...over };
  let from = "theme";
  if (flags.engine || flags.voice) from = "flags";
  else if (pref.voice) from = "~/.agentvid/voice.json";
  else if (profiled.voice) from = `profile=${profile}`;
  else if (Object.keys(pref).length) from = "~/.agentvid/voice.json";
  // another engine: the theme's model / style / tempo belong to its own engine, start from that engine's defaults
  let voice = want.engine && want.engine !== themeVoice.engine ? { engine: want.engine, tempo: 1.0, ...want } : { ...themeVoice, ...want };
  if (!PROJECT_VOICE_ENGINES.includes(voice.engine))
    throw new Error(`unknown voice engine "${voice.engine}" (use ${PROJECT_VOICE_ENGINES.join(", ")})`);
  if (voice.engine === "vieneu" && language !== "vi")
    throw new Error(`VieNeu supports language "vi", not "${language}"; choose another --engine`);
  if (flags.region && flags.voice) throw new Error("use either --voice or --region, not both");
  if (flags.region && voice.engine !== "vieneu") throw new Error("--region is only valid with the VieNeu engine");
  if (flags.region && voice.engine === "vieneu" && !flags.voice) {
    const gender = catalog.find((v) => v.name === voice.voice)?.gender;
    const pick = [...catalog]
      .filter((v) => v.region === flags.region)
      .sort((a, b) => (b.gender === gender) - (a.gender === gender) || !!b.starred - !!a.starred)[0];
    if (!pick) throw new Error(`no VieNeu voice for region "${flags.region}" (use bac, trung or nam)`);
    voice = { ...voice, voice: pick.name };
    return { voice, from: `--region=${flags.region}` };
  }
  if (voice.engine === "vieneu" && (!catalog.length || !catalog.some((v) => v.name === voice.voice)))
    throw new Error(`"${voice.voice}" is not a known VieNeu preset (run node <skill>/scripts/new-project.mjs --list-voices)`);
  return { voice, from };
}

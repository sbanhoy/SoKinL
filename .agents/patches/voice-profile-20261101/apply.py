#!/usr/bin/env python3
"""Wire the video-type voice profile (voice-map.json) into the 8 AgentVid kits.

What it changes, per kit in ~/.claude/skills/agentvid-motion-*:
  1. scripts/lib/resolve-project-voice.mjs  <- canonical copy from this directory (keeps the file's own EOL)
  2. scripts/new-project.mjs                <- --profile= flag, --list-profiles, theme.json voiceProfile passthrough
  3. theme.json                             <- "voiceProfile": "<kind>" (narrated kits only)
  4. scripts/tests/resolve-project-voice.test.mjs <- one test for the profile precedence
Every touched file is copied to .agents/backup/kits-voice-profile-20261101/ first (read-only in the frozen tier).

Usage: python3 apply.py [--write]     (default = dry run, prints every change)
"""
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILLS = Path.home() / ".claude" / "skills"
WS = HERE.parents[2]  # .agents/patches/voice-profile-20261101 -> workspace root
BACKUP = WS / ".agents" / "backup" / "kits-voice-profile-20261101"
CANON = HERE / "resolve-project-voice.mjs"
WRITE = "--write" in sys.argv

PROFILE = {
    "agentvid-motion-tech-brief-9x16": "tech-brief",
    "agentvid-motion-big-canvas-mindmap-9x16": "big-canvas",
    "agentvid-motion-comic-hype-9x16": "comic-hype",
    "agentvid-motion-farm-market-9x16": "farm-market",
    "agentvid-motion-option-compare-basic-9x16": "option-compare",
    "agentvid-motion-option-compare-pro-9x16": "option-compare",
}
# narrated kits only: these two themes are music-only ("narration": "none"), no voice to name
NO_VOICE_THEME = ["agentvid-motion-product-promo-9x16", "agentvid-motion-profile-intro-16x9"]

PLAYBOOK = {
    "sokinl-kit-tech-brief": ("tech-brief", '`Hải Đăng`'),
    "sokinl-kit-big-canvas": ("big-canvas", None),
    "sokinl-kit-comic-hype": ("comic-hype", None),
    "sokinl-kit-farm-market": ("farm-market", '`Ngọc Huyền`'),
    "sokinl-kit-option-compare": ("option-compare", '`Hải Đăng`'),
}

TEST_ADDITION = '''
test("a video-type profile names the VieNeu voice, below --voice and voice.json", () => {
  const voiceMap = { profiles: { "tech-brief": { voice: "Mai Anh" } } };
  const { voice, from } = resolveProjectVoice({ themeVoice: vi, language: "vi", catalog, profile: "tech-brief", voiceMap });
  assert.equal(voice.voice, "Mai Anh");
  assert.equal(voice.tempo, vi.tempo); // only the name changes, the theme's pace stays
  assert.equal(from, "profile=tech-brief");
  // an explicit choice always wins, and a profile never renames a non-VieNeu engine
  assert.equal(resolveProjectVoice({ themeVoice: vi, language: "vi", catalog, profile: "tech-brief", voiceMap, flags: { voice: "Quang Sơn" } }).voice.voice, "Quang Sơn");
  assert.equal(resolveProjectVoice({ themeVoice: vi, language: "vi", catalog, profile: "tech-brief", voiceMap, prefs: { voice: "Thùy Dung" } }).voice.voice, "Thùy Dung");
  assert.equal(resolveProjectVoice({ themeVoice: en, language: "en", catalog, profile: "tech-brief", voiceMap }).voice.voice, "Fenrir");
  assert.throws(() => resolveProjectVoice({ themeVoice: vi, language: "vi", catalog, profile: "bogus", voiceMap }), /unknown voice profile/);
});
'''


def eol_of(raw: bytes) -> str:
    return "\r\n" if b"\r\n" in raw[:4000] else "\n"


def edit(path: Path, pairs, label):
    """Exact-once string replacements, preserving the file's line endings."""
    raw = path.read_bytes()
    eol = eol_of(raw)
    text = raw.decode("utf8").replace("\r\n", "\n")
    changed = 0
    for old, new in pairs:
        n = text.count(old)
        if n != 1:
            raise SystemExit(f"ANCHOR ERROR {label} {path}: {n} match(es) for {old[:70]!r}")
        text = text.replace(old, new)
        changed += 1
    out = text.replace("\n", eol).encode("utf8")
    if out != raw:
        backup(path)
        if WRITE:
            path.write_bytes(out)
        print(f"  patched {label}: {path.relative_to(SKILLS)}")
    return out


def backup(path: Path):
    rel = path.relative_to(SKILLS)
    dst = BACKUP / rel
    if not WRITE:
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists():
        shutil.copy2(path, dst)


NP_PAIRS = [
    (
        "//                                        [--voice=<name>] [--engine=gemini|vieneu|soniox|elevenlabs] [--region=bac|trung|nam]",
        "//                                        [--voice=<name>] [--engine=gemini|vieneu|soniox|elevenlabs] [--region=bac|trung|nam]\n"
        "//                                        [--profile=<video-type>]  # voice-map.json: tech-brief, explainer, comic-hype, ...",
    ),
    (
        "//   node <skill>/scripts/new-project.mjs --list-voices        # Vietnamese VieNeu presets by region",
        "//   node <skill>/scripts/new-project.mjs --list-voices        # Vietnamese VieNeu presets by region\n"
        "//   node <skill>/scripts/new-project.mjs --list-profiles      # kinds of video -> starting voice (voice-map.json)",
    ),
    (
        "// Voice: theme default for the language < ~/.agentvid/voice.json < --engine/--voice/--region (lib/resolve-project-voice.mjs).",
        "// Voice: theme default for the language < the video-type profile (--profile= or theme.json \"voiceProfile\", mapped\n"
        "//        through ds-tao-video/scripts/voice-map.json) < ~/.agentvid/voice.json < --engine/--voice/--region\n"
        "//        (lib/resolve-project-voice.mjs).",
    ),
    (
        'import { readVoicePrefs, resolveProjectVoice } from "./lib/resolve-project-voice.mjs";',
        'import { readVoiceMap, readVoicePrefs, resolveProjectVoice } from "./lib/resolve-project-voice.mjs";',
    ),
    (
        "const target = args.mode && resolve(args.mode);",
        "// --list-profiles: the kinds of video voice-map.json knows, with the VieNeu voice each one speaks in\n"
        'if (args.has("--list-profiles")) {\n'
        '  const profiles = readVoiceMap().profiles || {};\n'
        "  for (const [name, p] of Object.entries(profiles))\n"
        '    console.log(`  ${name.padEnd(18)} ${String(typeof p === "string" ? p : p.voice || "-").padEnd(18)} ${typeof p === "string" ? "" : p.why || ""}`);\n'
        '  console.log("pick one: --profile=tech-brief (a theme.json voiceProfile is the kit\'s own default)");\n'
        "  process.exit(0);\n"
        "}\n"
        "const target = args.mode && resolve(args.mode);",
    ),
    (
        '  flags: { engine: args.value("engine"), voice: args.value("voice"), region: args.value("region") },',
        '  profile: args.value("profile") || theme.voiceProfile,\n'
        '  flags: { engine: args.value("engine"), voice: args.value("voice"), region: args.value("region") },',
    ),
]


def patch_theme_json(kit: str, profile: str):
    path = SKILLS / kit / "theme.json"
    text = path.read_text("utf8")
    if '"voiceProfile"' in text:
        print(f"  skip theme.json (already has voiceProfile): {kit}")
        return
    anchor = '  "voices": {'
    if text.count(anchor) != 1:
        raise SystemExit(f"ANCHOR ERROR theme.json {kit}: no single {anchor!r}")
    new = text.replace(anchor, f'  "voiceProfile": "{profile}",\n' + anchor)
    json.loads(new)  # must stay valid JSON
    backup(path)
    if WRITE:
        path.write_text(new, "utf8")
    print(f"  patched theme.json: {kit} -> voiceProfile={profile}")


def patch_playbook(name: str, profile: str, old_voice):
    path = SKILLS / name / "SKILL.md"
    if not path.exists():
        print(f"  skip playbook (missing): {name}")
        return
    text = path.read_text("utf8")
    if "--profile=" in text:
        print(f"  skip playbook (already has --profile): {name}")
        return
    lines = text.split("\n")
    touched = False
    for i, line in enumerate(lines):
        if "new-project.mjs" in line and "$PWD" not in line and " --language" in line:
            # big-canvas/...: append the flag at the end of the command
            lines[i] = line.rstrip() + f" --profile={profile}"
            touched = True
        elif "new-project.mjs" in line and " --language" in line:
            if "[--voice=" in line:
                lines[i] = line.replace("[--voice=", f"[--profile={profile}] [--voice=", 1)
            else:
                lines[i] = line.rstrip() + f" [--profile={profile}]"
            touched = True
        elif old_voice and line.startswith("- Voice") and old_voice in line:
            lines[i] = f"- Voice theo profile `{profile}` trong `voice-map.json` (đổi bằng `--profile`/`--voice`/`--region`); xem bảng: `new-project.mjs --list-profiles`."
            touched = True
    if not touched:
        print(f"  skip playbook (no new-project line): {name}")
        return
    backup(path)
    if WRITE:
        path.write_text("\n".join(lines), "utf8")
    print(f"  patched playbook: {name} -> {profile}")


def main():
    if not CANON.exists():
        raise SystemExit(f"missing canonical resolver {CANON}")
    canon = CANON.read_bytes()
    kits = sorted(p for p in SKILLS.glob("agentvid-motion-*") if p.is_dir())
    print(f"{'WRITING' if WRITE else 'DRY RUN'} — {len(kits)} kits, backup -> {BACKUP}")
    for kit in kits:
        print(f"[{kit.name}]")
        resolver = kit / "scripts" / "lib" / "resolve-project-voice.mjs"
        if resolver.exists():
            eol = eol_of(resolver.read_bytes())
            out = canon.decode("utf8").replace("\r\n", "\n").replace("\n", eol).encode("utf8")
            if out != resolver.read_bytes():
                backup(resolver)
                if WRITE:
                    resolver.write_bytes(out)
                print(f"  replaced resolver (eol={'CRLF' if eol == chr(13) + chr(10) else 'LF'})")
        np = kit / "scripts" / "new-project.mjs"
        if np.exists():
            edit(np, NP_PAIRS, "new-project.mjs")
        if kit.name in PROFILE:
            patch_theme_json(kit.name, PROFILE[kit.name])
        test = kit / "scripts" / "tests" / "resolve-project-voice.test.mjs"
        if test.exists():
            t = test.read_text("utf8")
            if "video-type profile" not in t:
                raw = test.read_bytes()
                eol = eol_of(raw)
                out = (t.rstrip("\n") + "\n" + TEST_ADDITION.strip() + "\n").replace("\n", eol)
                backup(test)
                if WRITE:
                    test.write_bytes(out.encode("utf8"))
                print("  appended profile test")
    for name, (profile, old_voice) in PLAYBOOK.items():
        patch_playbook(name, profile, old_voice)
    print("done (dry run: nothing written)" if not WRITE else "done — run the tests next")


if __name__ == "__main__":
    main()

# 02 — gflow-cli operator reference

`gflow` drives Google Flow through a headed Chrome using the user's own session.
It is **unofficial alpha** (not Google), and every video generation bills the
account's Flow credits. Treat it as account-risk tooling: one account, no spam.

## Install / auth

```bash
uv tool install gflow-cli
gflow --version

# one-time: opens real Chrome; sign in AND wait until the Flow editor loads
gflow auth login --browser chrome --profile default

gflow auth status
gflow credits user
gflow models
```

If auth says "No sign-in detected":
1. `gflow auth login --browser chrome --profile default`
2. Complete Google login, including "Confirm it's you".
3. Wait until the Flow editor (prompt box/projects) loads, not just Google.
4. Re-run `gflow auth status`.

Profiles live under `~/Library/Application Support/gflow-cli/` on macOS.
Do not copy cookies/profiles between accounts.

## Credits (Google AI Pro, 2026)

- Pro: **1,000 Flow credits/month + 50/day**.
- Veo 3.1 Lite: **10**/clip (4/6/8s).
- Veo 3.1 Fast: **20**/clip (4/6/8s).
- Veo 3.1 Quality: **100**/clip (8s only).
- Gemini Omni Flash: **7 / 10 / 12 / 15** for 4/6/8/10s (720p); **4/5/6/7** (360p).
- Extend: Lite 10, Fast 20, Quality 100.

A 20s ad built as 8+8+4 on Fast ≈ **60 credits**. 1,000/month ≈ 20 such ads
before daily credits. Images/composition are generally free; verify in the UI.

## Commands

```bash
# text to video
gflow video t2v "PROMPT" \
  --model veo-fast --duration 8 --aspect 9:16 \
  --project-name "client-20s" --out-dir out/clips --json

# image to video (product packshot, first/last frame)
gflow video i2v --initial-frame packshot.png "MOTION PROMPT" \
  --model veo-fast --duration 8 --aspect 9:16 \
  --out-dir out/clips --json

# first + last frame
gflow video i2v --initial-frame start.png --end-frame end.png "MOTION PROMPT" \
  --model omni-flash --duration 10 --aspect 9:16 --out-dir out/clips --json

# reference / ingredients
gflow video r2v "PROMPT" \
  --ref product.png --ref location.png \
  --model veo-fast --duration 8 --aspect 9:16 --out-dir out/clips --json

# storyboard images
gflow image t2i --prompts-file storyboard-prompts.txt \
  --model nano-pro --aspect 9:16 --out storyboard/

# character consistency
gflow character create --project PROJECT_ID --name "Mai" \
  --face-prompt "..." --body-prompt "..."

# multi-scene manifest
gflow movie template movie.toml
gflow movie run movie.toml --dry-run
gflow movie run movie.toml --out-dir out/film --stitch   # stitch = preview only

# prompt rewrite tool (needs an OpenAI-compatible LLM key)
gflow tools run creative-director "a cat on a couch" --style product
gflow video t2v "..." --tool creative-director:style=product
```

`gflow` flags commonly used:
- `--model omni-flash|veo-lite|veo-fast|veo-quality|veo-lite-lp`
- `--duration 4|6|8|10` (10 only Omni)
- `--aspect 9:16|16:9`
- `--count 1..4` (multiplies credits)
- `--project ID` / `--project-name NAME`
- `--out-dir DIR` / `-o FILE`
- `--json` for parseable output
- `--profile NAME` after the subcommand

## Batch from a prompt pack

```bash
while IFS= read -r f; do
  gflow video t2v "$(cat "$f")" \
    --model veo-fast --duration 8 --aspect 9:16 \
    --out-dir out/clips --json | tee "out/clips/$(basename "$f" .txt).json"
  sleep 8
done < <(ls flow-pack/clip-*.txt | sort)
```

Pace submissions (8–20s) and do not parallelize aggressively; Flow's WAF and
credit ledger are not a load test.

## JSON / logs

- `--json` prints one parseable object; keep it beside the clip as provenance.
- `GFLOW_CLI_LOG_FORMAT=json` for structured logs.
- `gflow data list videos` / `gflow data media <id>` for local catalog.
- Output lands in `--out-dir` or `GFLOW_CLI_OUTPUT_DIR`.

## Exit codes / failures

- **23** — selector drift / Flow UI changed; update gflow, then manual fallback.
- **28** — classic editor unreachable; no credits spent; retry later or use UI.
- **11** — cohort/model control missing (duration/resolution); no credits spent.
- Auth/security marker errors — re-run `gflow auth login --browser chrome`.
- If a run fails mid-batch, check the JSON/log before resubmitting; credits may
  already have been spent.

## Safety

- Use only the user's own Google account and quota.
- Do not use proxies/fingerprint spoofing or multi-account evasion.
- Do not generate real people's likeness/endorsement without rights.
- Do not generate named competitor comparisons or false claims.
- Disclose AI generation where required; keep SynthID/watermark intact.

## Migrated host (`flow.google.com`)

Google has moved some accounts from `labs.google/fx/tools/flow` to an
**agent-only** `flow.google.com` composer. Check with `gflow auth status` and the
run logs (`migrated.agent_only_composer`).

What changes:
- `gflow video t2v` **works**.
- `gflow image t2i` **works**.
- `gflow video i2v` can fail with exit 36 / `FlowHostMigratedError` ("i2v is not
  ported to it yet"). Do not retry; use `t2v`, `r2v` if supported, or the manual
  Flow UI.
- `gflow credits user` can fail with `aisandbox-pa authentication failed` even
  though generation works; check the balance in Flow's profile menu.
- Output is commonly **720×1280, 24fps, H.264 + AAC**. Upscale to 1080×1920 and
  convert to 30fps in post if the platform requires it.
- Downloads can fail after the clip is ready. Keep the `media_id` from `--json`
  and download from the Flow project UI if needed.

Invocation notes:
- Pass `--project <id>` for every clip on a migrated account; scratch project
  creation may 401.
- Keep one Flow project per video so clips, images and media IDs stay together.
- If a run exits 36/23/28, stop and inspect; do not burn credits retrying.

### Recover a finished clip whose download failed

If the JSON/log says `video_ready` but no local file appears:

1. Free recovery by media ID:
   ```bash
   gflow data download <MEDIA_ID> --out out/clips
   ```
2. If that reports "no signed media URL", open the Flow project, click the clip,
   click the download icon (`aria-label="Tải nội dung nghe nhìn xuống"`), and
   choose **720p / Kích thước gốc**. Save it into `out/clips/`.
3. Do not regenerate just to fix a download; the generation was already billed.

The UI download modal offers 270p GIF, 720p original, 1080p upscale, 4K upscale
(paid upgrade). Use 720p for the master; upscale in post if needed.

> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Auto-edit footage dài (P1) — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Một lệnh biến footage dài thành bản dài đã gọt (bỏ lặng, từ đệm, câu nói lại, câu bỏ dở, patch đoạn quay lại), giữ 60fps, có EDL JSON sửa được, và QC bằng số.

**Architecture:** Python 3.9 stdlib + ffmpeg/whisper CLI. Pipeline tất định: probe → transcribe (cache) → rules sinh `Cut` → edl hợp nhất + guard → render một lượt `filter_complex` → qc. LLM và short để P2, không có trong plan này.

**Tech Stack:** Python 3.9 (unittest, không thư viện ngoài), ffmpeg 9.0.2, `whisper` CLI (model `medium`, `--word_timestamps True`).

**Spec:** `docs/superpowers/specs/2026-11-02-auto-edit-long-cut-design.md`

## Global Constraints

- Python 3.9, chỉ stdlib + `subprocess`. Không `cv2`, không `numpy`, không `pip install`.
- Mọi module nằm trong `tools/auto-edit/`, wrapper `tools/auto-edit.sh`.
- Giữ **60fps** và kích thước gốc của nguồn.
- Loudness đích **−14 LUFS, TP −1.0 dBTP**, encode `libx264 -crf 19 -preset veryfast`, AAC 192k, `+faststart`.
- Render phải giữ `agentvid-kits-2026-10/.claims/render` (mkdir atomic), nhả trong `finally` kể cả khi lỗi; chờ tối đa 1800s.
- Guard cứng: không cắt trong khoảng `[s,e]` của một từ; đoạn giữ ≥ 1.20s; cắt cách nhau < 0.30s thì gộp; không cắt 1.5s đầu và 1.0s cuối; tổng bỏ ≤ 45%.
- Tất định: cùng input + cùng cờ → `edl.json` giống từng byte (không dùng dict ordering ngẫu nhiên, không timestamp trong nội dung).
- Workspace **không phải git repo** → không có bước commit; thay bằng chạy test.
- Test đặt ở `tools/auto-edit/tests/`, chạy bằng `python3 -m unittest discover -s tools/auto-edit/tests -v`.
- Fixture dùng file thật: `du-an-01/Quay/A002.mp4` (175.235s, 1920×1080@60). Test nhanh dùng `footage-in/words.json` làm words mẫu.

## Review Focus

1. **Footage không có tiếng / chỉ có nhạc**: transcript gần rỗng, luật "lặng" sẽ xoá sạch video. Phải từ chối chạy và báo, không xuất file rỗng.
2. **Transcript sai nhiều** (giọng vùng miền, ồn): guard trần 45% phải chặn và thoát khác 0, không render.
3. **Nguồn VFR hoặc fps lẻ**: cắt video/audio lệch mốc → phải chuẩn hoá fps khi render và kiểm A/V lệch < 1 frame.
4. **Patch khớp 2 chỗ**: phải để nguyên, ghi `warnings`, không tự chọn chỗ.
5. **Footage dài, nhiều cắt** (300+ đoạn): `filter_complex` quá lớn làm ffmpeg lỗi; phải render theo lô rồi concat.

---

### Task 1: Khung thư mục + probe + tách audio

**Files:**
- Create: `tools/auto-edit/__init__.py` (rỗng), `tools/auto-edit/probe.py`
- Test: `tools/auto-edit/tests/test_probe.py`

**Interfaces:**
- Produces: `MediaInfo(path: Path, duration: float, fps: float, width: int, height: int,
  audio_rate: int, audio_channels: int)`, `probe(path: Path) -> MediaInfo`,
  `extract_audio(src: Path, dst: Path) -> Path`

- [ ] **Step 1: Viết test fail**

```python
def test_probe_reads_real_footage(self):
    info = probe(Path("du-an-01/Quay/A002.mp4"))
    self.assertAlmostEqual(info.duration, 175.235, delta=0.1)
    self.assertEqual((info.width, info.height), (1920, 1080))
    self.assertAlmostEqual(info.fps, 60.0, delta=0.01)
    self.assertGreater(info.audio_channels, 0)

def test_extract_audio_is_16k_mono(self):
    out = extract_audio(Path("du-an-01/Quay/A002.mp4"), Path(tmp))
    self.assertTrue(out.exists())
    self.assertGreater(probe(out).duration, 170)
```

- [ ] **Step 2: Chạy test, phải fail** — `python3 -m unittest tools.auto-edit.tests.test_probe -v` → `ModuleNotFoundError: probe`

- [ ] **Step 3: Viết `probe.py`** — `ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate,sample_rate,channels -of json`, parse `r_frame_rate` dạng `"60/1"`; `extract_audio` dùng `-vn -ac 1 -ar 16000 -c:a pcm_s16le`.

- [ ] **Step 4: Chạy test, phải pass**

- [ ] **Step 5: Ghi `README.md` của `tools/auto-edit/`** (3 dòng: mục đích, cách chạy test, cách chạy tool).

### Task 2: Transcribe + chia câu + cache

**Files:**
- Create: `tools/auto-edit/transcribe.py`
- Test: `tools/auto-edit/tests/test_transcribe.py`

**Interfaces:**
- Consumes: `extract_audio` (Task 1)
- Produces: `Word(w: str, s: float, e: float, p: float)` (dataclass),
  `Sentence(text: str, start: float, end: float, word_ids: list[int])`,
  `segment_sentences(words: list[Word], pause: float = 0.35) -> list[Sentence]`,
  `transcribe(audio: Path, model: str, language: str, cache_dir: Path) -> tuple[list[Word], list[Sentence]]`

- [ ] **Step 1: Viết test fail** — dùng `footage-in/words.json` (định dạng `{"words":[{"w","s","e","p"}]}`) nạp vào list `Word`, kiểm:
  - `segment_sentences` cắt câu khi gap ≥ 0.35s và khi từ kết thúc bằng `.?!`
  - ghép lại mọi `Sentence.word_ids` phủ đúng toàn bộ words, không trùng, không thiếu
  - `transcribe` lần 2 trên cùng file không gọi lại whisper (kiểm bằng `mock.patch` trên `subprocess.run`)

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết `transcribe.py`** — chạy `whisper <wav> --model <m> --language vi --word_timestamps True --output_format json --output_dir <cache>`; đọc `<cache>/<stem>.json` mục `segments[].words[]` (field `word`, `start`, `end`, `probability`); cache key = sha256(file size + mtime + model + language), ghi `transcript.json` gồm `{"words": [...], "sentences": [...]}`.

- [ ] **Step 4: Test pass** — và chạy thật 30s đầu của A002 để chắc parse đúng: in ra 5 câu đầu.

### Task 3: Luật cắt — lặng và từ đệm

**Files:**
- Create: `tools/auto-edit/rules.py`
- Test: `tools/auto-edit/tests/test_rules_silence_filler.py`

**Interfaces:**
- Consumes: `Word`, `Sentence` (Task 2)
- Produces: `Cut(start: float, end: float, reason: str, text: str)`,
  `find_silences(words, min_gap=0.60, head=0.12, tail=0.18) -> list[Cut]`,
  `find_fillers(words, fillers: frozenset[str] = VI_FILLERS, isolated=0.25) -> list[Cut]`
  với `VI_FILLERS = frozenset({"ừ","ừm","ờ","ờm","à","ơ","hử","ư","à ừ"})`

- [ ] **Step 1: Viết test fail**
  - gap 1.0s giữa hai từ → 1 `Cut` dài 0.70s (bỏ 0.12 trước từ sau, 0.18 sau từ trước), `reason == "silence"`
  - gap 0.4s → không cắt
  - từ `"ừm"` đứng một mình (không từ nào trong ±0.25s) → `Cut` phủ đúng từ, `reason == "filler"`
  - từ `"thì"` và `"mà"` → **không** cắt
  - `"ừm"` nằm sát từ khác (`"ừm rồi"`, cách 0.1s) → không cắt

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết `rules.py`** (2 hàm trên, chưa có repeat/stumble).

- [ ] **Step 4: Test pass**

### Task 4: Luật cắt — nói lại, câu bỏ dở, từ lặp

**Files:**
- Modify: `tools/auto-edit/rules.py`
- Test: `tools/auto-edit/tests/test_rules_repeat.py`

**Interfaces:**
- Produces: `find_repeats(sentences, threshold=0.72) -> list[Cut]`,
  `find_false_starts(sentences, pause=0.5) -> list[Cut]`,
  `find_stumbles(words, max_gap=0.08) -> list[Cut]`,
  `token_similarity(a: str, b: str) -> float`

- [ ] **Step 1: Viết test fail**
  - hai câu giống nhau 0.8 → cắt **câu trước**, `reason == "repeat"`, giữ câu sau
  - hai câu giống 0.5 → không cắt
  - câu kết `"tức là"` + gap 0.6s + câu sau bắt đầu cùng 2 token đầu → `reason == "false_start"`
  - từ lặp liền `"cái cái"` (gap 0.05s) → cắt lần đầu, `reason == "stumble"`
  - `token_similarity("Nói lại câu này", "nói lại câu này") == 1.0` (bỏ dấu, lower)

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết** — `token_similarity` = Jaccard trên token đã bỏ dấu bằng `unicodedata.normalize("NFD")` + xoá combining; `find_repeats` chỉ xét 2 câu **liền nhau**; `find_false_starts` chỉ cắt câu cụt, không cắt câu sau.

- [ ] **Step 4: Test pass**

### Task 5: EDL — hợp nhất, guard, tất định, ghi đĩa

**Files:**
- Create: `tools/auto-edit/edl.py`
- Test: `tools/auto-edit/tests/test_edl.py`

**Interfaces:**
- Consumes: `Cut`, `Word`, `Sentence`, `MediaInfo`
- Produces: `build_edl(words, sentences, cuts, info, max_removed_ratio=0.45, min_keep=1.20,
  merge_gap=0.30, guard_head=1.5, guard_tail=1.0) -> dict`,
  `write_edl(edl: dict, out_dir: Path) -> None`,
  `load_edl(path: Path) -> dict`, `format_edl_md(edl: dict) -> str`

- [ ] **Step 1: Viết test fail**
  - `keep` + `cuts` phủ kín `[0, duration]`, không chồng, không hở (kiểm bằng tổng)
  - mốc cắt rơi vào giữa một từ → bị đẩy ra khe gần nhất (test với từ `s=10.0,e=10.4`, cut `start=10.2`)
  - hai cắt cách 0.2s → gộp thành một
  - đoạn giữ 0.8s → bị gộp vào đoạn bên
  - bỏ 50% → raise `ValueError("removed ratio 0.50 > 0.45")`
  - chạy `build_edl` 2 lần với cùng input → `json.dumps(..., sort_keys=True)` giống nhau
  - `format_edl_md` có dòng `| # | 00:12.400 → 00:13.100 | silence |`

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết `edl.py`** — sắp xếp cut theo `start`, gộp, kẹp vào `[guard_head, duration-guard_tail]`, snap mốc ra khe từ gần nhất, dựng `keep` từ phần bù, tính `removed_total`, ghi `edl.json` (sort_keys=True) + `edl.md`.

- [ ] **Step 4: Test pass**

### Task 6: Patch — quay lại đoạn hỏng

**Files:**
- Create: `tools/auto-edit/takes.py`
- Test: `tools/auto-edit/tests/test_takes.py`

**Interfaces:**
- Consumes: `Sentence`, `build_edl` output, `token_similarity`
- Produces: `PatchMatch(base_start: float, base_end: float, score: float)`,
  `match_patch(patch_sentences, base_sentences, threshold=0.50) -> PatchMatch | None`,
  `apply_patch(edl: dict, patch_media: MediaInfo, match: PatchMatch) -> dict`

- [ ] **Step 1: Viết test fail**
  - patch 3 câu, base có cụm giống 0.8 → trả `PatchMatch` đúng mốc
  - base có **hai** cụm cùng ≥ 0.50 → trả `None` + `edl["warnings"]` có `"patch-ambiguous"`
  - patch lệch hẳn (0.2) → `None` + `"patch-not-found"`
  - `apply_patch` thay cụm cũ bằng một entry `keep` mới có `source: "<patch file>"` và `reason: "patch:<file>"`

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết `takes.py`** — gom câu patch thành 1 block, so với cửa sổ trượt 1..n câu của base, lấy max score.

- [ ] **Step 4: Test pass**

### Task 7: Render bản dài (lock + filtergraph + encoder auto)

**Files:**
- Create: `tools/auto-edit/render.py`
- Test: `tools/auto-edit/tests/test_render.py`

**Interfaces:**
- Consumes: EDL dict, `MediaInfo`
- Produces: `render_lock(timeout=1800)` (contextmanager), `build_filtergraph(edl, mode: str) -> str`,
  `render_long(edl, src: Path, out: Path, mode="hard", encoder="auto") -> Path`

- [ ] **Step 1: Viết test fail**
  - `build_filtergraph` với 3 đoạn `hard` chứa 3 `trim=start=` + `atrim=start=` và `concat=n=3:v=1:a=1`
  - `mode="dissolve"` chứa `xfade` và `acrossfade`
  - `render_lock` tạo `agentvid-kits-2026-10/.claims/render` và xoá sau khi ra khỏi `with`, kể cả khi body raise
  - `render_long` trên 3 đoạn 2s của A002 (tổng ~6s) ra file có duration 6±0.1, fps 60±0.01

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết `render.py`** — mỗi đoạn `trim`/`setpts` + `atrim`/`asetpts`, `concat`; sau concat chạy loudnorm 2 lượt (`print_format=json` lấy measured, rồi `linear=true`), `-r <fps gốc>`; `encoder` chọn `libx264 -crf 19 -preset veryfast` hoặc `h264_videotoolbox -q:v 55`; > 60 đoạn thì render theo lô 60 đoạn ra file tạm rồi `concat` demuxer.

- [ ] **Step 4: Test pass**

### Task 8: QC + CLI + wrapper + chạy thật

**Files:**
- Create: `tools/auto-edit/qc.py`, `tools/auto-edit/cli.py`, `tools/auto-edit.sh`
- Test: `tools/auto-edit/tests/test_qc.py`, `tools/auto-edit/tests/test_cli.py`

**Interfaces:**
- Consumes: tất cả trên
- Produces: `qc(out_video: Path, edl: dict, words: list[Word], info: MediaInfo) -> dict` (dict có `checks`, `pass: bool`), CLI `run|edl|render|qc`

- [ ] **Step 1: Viết test fail**
  - `qc` pass trên bản render 6s của Task 7
  - `qc` fail (có `"duration_mismatch"`) khi EDL sửa tổng thời lượng lệch 0.2s
  - `qc` fail `"cut_inside_word"` khi thêm một cut nằm trong một từ
  - `qc` fail `"loudness_out_of_range"` khi bản render to/nhỏ bất thường (dùng file test tạo bằng `volume=+12dB`)
  - `cli run` với `--dry-run` in ra `edl.md` và **không** tạo file MP4

- [ ] **Step 2: Chạy test, fail**

- [ ] **Step 3: Viết `qc.py` + `cli.py` + `auto-edit.sh`** — qc gọi `ffprobe` (duration, fps) + `loudnorm print_format=json`; CLI thoát mã 0/1/2 rõ; wrapper `auto-edit.sh` gọi `python3 -m` với `PYTHONPATH=tools`.

- [ ] **Step 4: Test pass**

- [ ] **Step 5: Chạy end-to-end có kiểm chứng**

```bash
bash tools/auto-edit.sh run du-an-01/Quay/A002.mp4 --out out/auto-edit/A002/ --dry-run
bash tools/auto-edit.sh run du-an-01/Quay/A002.mp4 --out out/auto-edit/A002/
bash tools/auto-edit.sh qc out/auto-edit/A002/
```
Expected: `edl.json`, `edl.md`, `long.mp4` (60fps, 1920×1080), `qc.json` với `"pass": true`; thời gian chạy < 3× 175s.

- [ ] **Step 6: Ghi `out/auto-edit/A002/RESULT.md`** ≤ 15 dòng: thời gian chạy, tổng bỏ bao nhiêu %, số cắt theo từng `reason`, 5 mốc cắt để anh nghe thử, và mọi `warnings`.

## Ghi chú cho người thi công

- `whisper` CLI mặc định `turbo`; plan này dùng `medium` vì tiếng Việt. Nếu `medium` chậm quá 25 phút cho 30 phút footage, báo lại, đừng tự đổi model.
- Không tự thêm tính năng ngoài spec (short, judge, caption, reframe). Chúng ở P2.
- Nếu ffmpeg báo lỗi filtergraph, giảm số đoạn mỗi lô (60 → 20) rồi chạy lại, ghi lại con số đã dùng.

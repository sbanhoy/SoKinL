# skill-pack — minimal talking-head (gom từ lượt 2, 30/11/2026)

## Chạy trên VPS (30/12/2026, cách đang dùng)
```bash
S=~/sokinl-ws/skills/minimal-talking-head; J=~/kho-mac/work/<ngày>-<tên>      # cần J/raw/raw_clip.mp4
bash $S/scripts/chay.sh $J nghe                 # chép lời, 2 lượt; ~10 phút mỗi lượt cho clip 94 giây, chạy nền
# người/Opus: soát lời, viết work/p1/keep_<lượt>.json + nhip_<lượt>.json
bash $S/scripts/chay.sh $J cat <lượt>           # dò lặng, mặt, cắt, dựng 9:16
bash $S/scripts/chay.sh $J kiem-cat <lượt>        # trượt nhịp N1/N4/N6 thì: chay.sh $J chinh-nhip <lượt>
# Opus: kế hoạch cảnh; anh chốt D1 (work/look.md) và D2; viết mã cảnh
bash $S/render/dung.sh --job $J --comp <Id> --nhan v1 [--khung a-b] [--bare] [--manifest]
bash $S/scripts/chay.sh $J tieng video/<hình đã khoá>.mp4 v1 <nhạc.mp3> <bảng cue .py> [giây bắt đầu nhạc]
```
- Mã cảnh riêng của job đặt ở `J/remotion/src/index.ts` thì `dung.sh` tự dùng; tệp có JSX phải là `.tsx`.
- Bảng cue là riêng từng video (tệp `.py` gồm các dòng `add(...)`, mẫu `work/2026-12-30-minimal-chay-vps/work/p4/cues.py`); thiếu thì `chay.sh` dừng, không dùng nhầm bảng của lượt 2.
- Soi nhanh khung tĩnh: `remotion/khung.mjs`. Ca thử bộ kiểm chữ: `python checks/test_check_mth_chu.py`.
- Chữ hiện ≥ 1 giây (L9): `python checks/check-chu-1s.py J/remotion/src/plan.json`; ca thử `checks/test_check_chu_1s.py`.

Phần dưới là ghi chép 30/11 (PC/Mac), giữ để tra ý nghĩa từng bước.

> **Nơi đặt:** bản trong repo xưởng = Mac `$WS/skills/minimal-talking-head/{scripts,checks,render}`; bản chạy trên PC = `E:\AI\Claude\cau-mac\mth\skill-pack\` (cùng nội dung, chép 30/11). Script Python chạy bằng venv PC `.vfx-pc` **hoặc trên Mac từ 30/11: `source ~/mth-env/env.sh`** (Python 3.11 + gói ghim theo PC, whisper large-v3 + face_landmarker offline; `MTH_VFX=~/mth-env`; việc nặng chạy Mac, PC chỉ điều khiển). Mẫu chạy trọn trên Mac: `$WS/work/2026-11-30-dsh-talking-head-the/` (bài thử DSH).
> **Thêm 30/11 (điều phối):** `scripts\build_plan_json.py` (P2 → `plan.json`, còn đường dẫn footage `luot2/…` dòng ~252 và mặc định `--job` theo vị trí file: video mới truyền `--job` + sửa khối footage) · `scripts\make_p2_table.py` (MẪU: đọc `rows_<lượt>.py` + `head_<lượt>.md` cạnh file — chép cả 2 file đó từ `luot2\work\p2\` rồi sửa cho video mới) · `checks\check-mth-chu.py` (preset chữ v2: nét/chữ x ≤ 0,13 · bề ngang · số khung nhoè ≥ 3; `--help`).

Một thư mục dùng cho MỌI video. Script không còn nằm trong thư mục việc; việc nào cũng trỏ vào đây bằng `MTH_JOB`.

```
scripts\  16 file (bản hiện hành của luot2\pipeline)     checks\  12 file (bộ kiểm + nghe-nhip + 2 FORMAT.md)
render\   p3l2_render.sh (chép nguyên, chạy trên Mac)    _thu\     kết quả thử (có thể xoá)
```

## Chuẩn bị mỗi video
```
$env:MTH_JOB = "E:\AI\Claude\jobs\<ngày>-minimal-talking-head\<lượt>"   # BẮT BUỘC; thiếu thì script báo lỗi rõ
$py = "E:\AI\Claude\.vfx-pc\venv\Scripts\python.exe"; cd E:\AI\Claude\cau-mac\mth\skill-pack\scripts   # gõ  & $py -X utf8 <script>
```
Thư mục việc cần: `raw\raw_clip.mp4` (+ `work\`, `qc\` tự tạo). Hằng số công cụ (VFX, FACE_MODEL, CHECKS) ở đầu `scripts\common.py`.

**File riêng từng video — người dựng PHẢI tạo (mẫu = lượt 2 `E:\AI\Claude\jobs\2026-11-15-minimal-talking-head\luot2\`):**
| File | Mẫu lượt 2 | Dùng bởi | Ghi chú |
|---|---|---|---|
| `work\p1\keep_luot2.json` (đổi tên bằng `MTH_KEEP`) | cùng đường dẫn | p1d | danh sách đoạn giữ + chữ đã soát; dạng + cách đặt mép (năng lượng, không theo whisper): SKILL.md P1 bước 2 |
| `work\p1\nhip_luot2.json` (đổi tên bằng `MTH_NHIP`; `--luat` với nghe-nhip) | cùng | p1i, nghe-nhip | luật nhịp — **điều phối viết, người dựng không sửa**; chỉ khai chỗ nguồn có khe thật ≥ 120 ms (SKILL.md P1 bước 2) |
| `work\.tmp\gap_adjust.json` | tuỳ chọn | p1d | khe thật chỉnh tay/do p1i; thiếu thì coi như rỗng |
| `work\.tmp\audio48k.wav` (mono 48k s16) + `audio16k.wav` (p2a tự tạo) | — | p1b, p1d | audio48k tách từ `raw_clip.mp4` bằng ffmpeg; KHÔNG có script trong gói (lượt 2 làm tay) |
| `work\planning_document.md` (bảng dòng `\| 01 \| t0 \| t1 \| ... \| mã \|`) | cùng | p4c | kế hoạch cảnh |
| `work\p3\plan.json` | do `work\p3\build_plan_json.py` của lượt 2 (nằm trong việc, KHÔNG gom vào gói) | p4*, check-p3 | |
| `work\remotion\scene_manifest.json` | render P3 xuất | check-p3, sync | |
| nhạc: `work\audio\src\music_*.mp3` + `work\p4\nhac10.json` | lượt 2 lấy của luot1 | p4d | lượt 2: `MTH_MUSIC_DIR=<luot1>\work\audio\src`, `MTH_NHAC10=<luot1>\work\p4\nhac10.json` |

**Lưu ý:** `p4c_cues.py` còn BẢNG CUE gắn cứng theo mã cảnh/từ của lượt 2 (dòng `add("08","vat-bat",say("08","tin")…`) và `DB`; video mới phải sửa khối này. Tương tự `p1f_map_vi.py`/`p1e_preprocess.py` có hằng số riêng lượt 2 (đọc đầu file). Chưa tổng quát hoá.

## Thứ tự chạy (cwd = `scripts\`; thời gian = ước, chưa đo lại trong gói)
**P2 (chữ từ tiếng)** — `p2a_asr_vi.py` (large-v3 → `asr_raw_large-v3.json`, `transcript_ms.json`, `.tmp\audio16k.wav`; vài phút) → `p2b_asr_prompt.py` (ASR có prompt → `asr_raw_large-v3_prompt.json`; vài phút).
**P1 (cắt + dựng 9:16)** — vào: raw + `keep`:
1. `p1b_silence.py` → `.tmp\silence.json` (~10 s)
2. `p1c_face.py` → `.tmp\face_raw_v5.json` (MediaPipe, vài phút)
3. `p1d_auto.py` → `.tmp\cutplan.json`, `.tmp\dialogue_out.wav`, `p1\cat_bao_cao.md` (~1 phút). Env chỉnh: `P1D_THR` (mặc định 6,5 từ 30/11, khớp Rule Book luật 12; trước là 5,0), `P1D_IN_KEEP`, `P1D_IN_SHRINK`
4. `p1e_preprocess.py` → `work\preprocessed_9x16.mp4` (ffmpeg/cv2, ~vài–10 phút; việc DÀI). Env: `P1E_Z_ONLY`, `P1E_TEST`, `P1E_Z_DX`
5. `p1f_map_vi.py` → `work\transcript_ms.json`, `work\cut_log.json`
6. (vòng chỉnh) `& $py -X utf8 p1i_n6.py [--manual]` → ghi `.tmp\gap_adjust.json` rồi chạy lại bước 3–5. GHI THẲNG vào job. Sàn khe 0,25 s (luật 13). **Bẫy:** p1i tìm khe bằng cách so `t1` của chữ với mép đảo trong 3 ms → chỉ chạy với `p1f_map_vi.py` gốc; sửa p1f (vd chia chữ theo đoạn có tiếng) thì p1i "không ánh xạ được" (bài thử DSH 30/11).
7. Kiểm mốc chữ: `checks/check-mth-moc-chu.py --job J` (4/4) — p1f gốc chia chữ theo tỉ lệ độ dài đảo, đảo có lặng bên trong (mảnh `cat_giua`) sẽ lệch.
**P3 (hình, trên Mac)** — `render\p3l2_render.sh <nhãn>`: tham số 1 = nhãn bản (mặc định `v1`); ra `remotion/out/luot2/visual_render_1080p.<nhãn>.mp4` + `.bare.mp4` + `scene_manifest.json` (~3,5 phút/lần); cứng: `SID=pc-mth-l2-3011` (claim `skills/minimal-talking-head` phải do phiên này giữ), khoá `/tmp/mth-render.lock`, cần ổ > 3 GB, `Luot2` = id composition. Đổi SID/Luot2 cho lượt khác.
**P4 (âm thanh + master)**
1. `p4a_voice.py` → `work\audio\voice.wav`, `work\p4\voice_do.json`
2. `p4_sfx.py` → `work\audio\src\sfx_*.wav`, `work\p4\sfx_do.json`
3. `p4c_cues.py [--music audio/src/music_XX.mp3] [--bo row:event,..] [--out <file thử>]` → `work\sfx_cues.json`
4. `p4d_master.py --music audio/src/music_05_beauty_flow.mp3 --locked video/visual_render_1080p.v6.mp4 --out v2 [--rel 16.4 --lvl 3 --start s --sfx dB]` → `output\final_master_1080x1920.vN.mp4`, `work\p4\master_vN.json` (~vài phút; `--rel` = giọng − nhạc dB, mặc định 18; cờ khác: `--thu`, `--giu-cues`, `--outdir`; `--nhac` là cờ cũ, mặc định 0)
**P5** — soạn `RESULT.md` trong việc rồi chạy `check-mth-p5.py`.

## Đã sửa so với bản lượt 2
- `common.py`: `JOB` lấy từ `MTH_JOB` (thiếu → thoát kèm hướng dẫn); thêm hằng số `VFX`, `FACE_MODEL`, `PACK`, `CHECKS`.
- `p2a_asr_vi.py`, `p2b_asr_prompt.py`: thôi lấy `parents[1]`, dùng `common.JOB`.
- `p4_common.py`: `L` từ `MTH_JOB`; bỏ cứng `luot1` → `MTH_MUSIC_DIR` / `MTH_NHAC10` (mặc định nằm trong việc).
- `p4c_cues.py`: thêm `--out` (ghi chỗ khác để thử). Logic cue giữ nguyên.
- `p4d_master.py`: `c.L/"pipeline"/"p4a_voice.py"` → `Path(__file__).with_name(...)` (script không còn ở `<việc>\pipeline`).
- `p1d_auto.py`: tên file keep qua `MTH_KEEP` (mặc định `keep_luot2.json`).
- `p1i_n6.py`: đường dẫn nghe-nhip lấy `common.CHECKS` (bản trong gói); tên luật nhịp qua `MTH_NHIP`.
- Không sửa: `dimwin.py dsp.py p1b p1c p1e p1f p4a p4_sfx` (đã đi qua `common`/`p4_common`). `checks\*` chép nguyên (đã nhận `--job`; từ 30/11 `check-mth-sync.py`/`tamdau`/`nghe-nhip`/`check-mth-p1` lấy đường dẫn model từ `MTH_VFX`, chạy được trên Mac).
- Không chép: `p1g_calib.py` (đo khe một lần cho lượt 2), `p1h_zcalib.py` (hiệu chuẩn tâm đầu 110/120 % một lần), `p1j_t5diff.py` (bảng lệch chữ một lần), `x_grid.py` (lưới ảnh xem tay); và mọi `.vN`/`.v1_luot1`. `p1d_auto` vẫn đọc `gap_adjust.json` mà p1g từng sinh — dùng p1i hoặc tạo tay.

## Bộ kiểm (cwd tuỳ ý; `$c = ...\skill-pack\checks`; bỏ `--job` thì lỗi)
- `check-mth-p1.py --job $j` (lượt 2: kèm `--dur-min/--dur-max` theo độ dài; log `luot2\logs\check_p1.v3.log`) · `check-mth-p2.py --job $j [--sau-d2]` (xem `check-mth-p2.FORMAT.md`)
- `check-mth-p3.py --job $j --video video/visual_render_1080p.v6.mp4 --bare …v6.bare.mp4 --dur-max 110` (lượt 2: 29/32; log `luot2\qc\p3\check_v6.txt`; từ 02/01/2027 là 33 mục, thêm Q35 thẻ trống, ca thử `checks/test_the_trong.py`)
- `check-mth-p4.py --job $j --master output/final_master_1080x1920.v2.mp4 --locked video/visual_render_1080p.v6.mp4 --nhac 18 --sfx-nghe` (8/8; xem `check-mth-p4.FORMAT.md`)
- `check-mth-sync.py --job $j --manifest work/remotion/scene_manifest.json` (4/4) · `check-mth-p5.py --job $j [--result RESULT.md]` (8/8)
- `check-mth-moc-chu.py --job $j` (mốc chữ theo năng lượng; lượt 2: 4/4) · `nghe-nhip.py --job $j [--luat work/p1/nhip_luot2.json]` (lượt 2: 5/7, `qc\p1\nghe_nhip.md`; lượt 2 có khe chỉnh tay 0,04–0,10 s, nay luật 13 cấm < 0,25 s) · `check-mth-tamdau.py --video <mp4>` · `check-mth-p0-refs.py`, `check-mth-p0-breakdown.py` (dùng `sys.argv`, đọc đầu file)
- Cờ chính xác của từng lần chạy lượt 2: đối chiếu `luot2\RESULT.md`, `luot2\work\p*\RESULT_p*.md`, `luot2\logs\`. Cờ ở đây là chép từ các file đó + `--help`, chưa chạy lại hết.

## Thử (30/11)
Mọi script/bộ kiểm nạp được với `MTH_JOB`=luot2; chạy thật: `p4c_cues.py --out _thu\` ra JSON giống `luot2\work\sfx_cues.json`; `check-mth-p5.py` cho kết quả y hệt bản gốc. Chưa chạy thật các script nặng (p1c/p1d/p1e/p1f, p2, p4a/p4_sfx/p4d, nghe-nhip) vì ghi vào job hoặc chạy lâu.

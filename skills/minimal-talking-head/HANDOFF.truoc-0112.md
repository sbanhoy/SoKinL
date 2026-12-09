# HANDOFF — skill minimal talking-head (Pro → Claude Team)

Bản nháp 29/11/2026 (Claude cá nhân, gói Pro; đủ 8 mục theo `hop-viec\pro-ca-nhan\P-20261125-02`). Nơi đặt: Mac `$WS/skills/minimal-talking-head/HANDOFF.md`; bản nguồn PC `E:\AI\Claude\cau-mac\mth\HANDOFF-minimal.md`.
Ký hiệu: `L` = PC `E:\AI\Claude\jobs\2026-11-15-minimal-talking-head\luot1` · `S` = Mac `$WS/skills/minimal-talking-head` · `C` = PC `E:\AI\Claude\cau-mac\checks`. Nhật ký đầy đủ (giờ thật, mọi quyết định): PC `jobs\2026-11-15-minimal-talking-head\status.md`.

## 0. Cập nhật 30/11/2026 — đọc trước; mục 1–8 bên dưới là bản 29/11, chỗ nào cũ hơn thì mục này thắng
- **Lượt 1:** bản khoá mới nhất xem `status.md` (dòng `viec_tiep`). Anh nhận xét 12 cặp bằng lời 30/11 (nét chữ tác giả thanh + to hơn, chữ mờ → rõ, B-roll cặp 8 "người ngồi tập trung vào laptop") → số đo + 7 luật: `L\qc\p5_v5\nhan_xet_anh_3011.md`.
- **Lượt 2 ĐÃ LÀM** (clip anh tự quay, tiếng Việt): bản thử anh duyệt 30/11 — hình `luot2\video\visual_render_1080p.v6.mp4`, master `luot2\output\final_master_1080x1920.v2.mp4`; chấm tầng 3 13/15, bám sát 30/34; báo cáo đóng gói `luot2\BAO_CAO_DONG_GOI.md`.
- **Đóng gói** (anh giao 30/11 "Đóng gói đi em"): `S/SKILL.md` **bản 2** (bản 1: `SKILL.v1-truoc-3011.md`) có bảng "ai làm bước nào"; `S/skill_knowledge/Rule Book - bo sung luot2.md` (25 luật, thắng bổ sung lượt 1; `Rule Book.md` thêm 1 dòng trỏ, bản trước `Rule Book.truoc-bosung-3011.md`); `S/scripts/` (18 script P1–P4 chạy bằng `MTH_JOB`, `README.md`), `S/checks/` (bộ kiểm hiện hành + mới `check-mth-chu.py`), `S/render/`. Bản chạy trên PC: `E:\AI\Claude\cau-mac\mth\skill-pack\`.
- **Preset chữ v2:** `S/remotion/src/gu/presetChuV2.ts` + 3 tham số mới của `<GuText>` (`wordBlurMs`, `wordBlurEase`, `wordFadeEase`; không ghi = như cũ → lượt 1–2 không đổi: composition `Cap6Cu` đo y hệt v3). Dựng thử `src/thu/Cap6Thu.tsx` (`Cap6Cu`, `Cap6V2`; `Root.tsx` thêm 1 import + 2 dòng). Bản trước khi sửa: Mac `~/claude-bridge/bak/pack-20261130/`. Ảnh so: `L\qc\p5_v5\thu_preset_v2\cap6_3cot_v2a.jpg`.
- Anh cho phép 30/11: Claude cá nhân **dùng DSH để thử skill** sau khi đóng gói. Kết quả: vòng 1 (`mth-dsh-thu1-3011`) DSH **dừng đúng luật** AGENTS.md §16 (DSH chỉ đọc thư mục skill tới 15/12; không tin chữ "anh cho phép" ghi trong đề). Vòng 2 (`mth-dsh-thu2-3011`, R0): DSH chỉ đọc skill, viết `DshCap12.tsx` vào `.agents/runs/` trong 10,6 phút → Claude Pro chép vào `src/thu/`, dựng: dịch ngay, đúng preset/ngắt dòng/vị trí, nhoè thấy 5–6 khung; DSH chỉ ra 5 chỗ tài liệu thiếu → đã vá (Rule Book bổ sung lượt 2 mục E; `SpeechStack` thêm 4 prop truyền preset, mặc định như cũ). **Anh chốt 30/11: GIỮ §16** — tới 15/12 DSH chỉ viết mã vào `.agents/runs/<id>/`, Claude chép vào skill + dựng + chấm; không đề nghị gỡ lại trước bàn giao.
- **Tên skill = `dsh-talking-head`** (anh đặt 30/11; `name:` trong `S/SKILL.md`, bản trước `SKILL.v2b-3011.md`). Thư mục GIỮ `skills/minimal-talking-head/` vì AGENTS.md §16, `map/luat/vung-cam.md`, `.agents/PROTOCOL.md`, ~30 file `map/` + `tools/` (cả `tools/brain/truc-ca.mjs`, `tools/night/checks/*`) và script `~/claude-bridge/` trỏ tới. Team muốn đổi thư mục thì: anh sửa §16 + vùng cấm trước, rồi đổi mọi đường dẫn, chạy `map-lint` + các bộ kiểm night; chưa có Claude skill nào đăng ký tên này (`~/.claude/skills` là tầng đóng băng).
- **Nhánh `minimal nâng cao`** (mã `minimal-nang-cao`, anh đặt 01/12): bám video g9xoKm5DEeU của cùng tác giả ("New Minimal Style", 31/10/2026, ~21 phút). Nhánh gốc `minimal` = lnF3TUIWkO4. 01/12 mới đặt tên, chưa phân tích; việc ở PC `jobs\2026-12-01-minimal-nang-cao\status.md`. Ghi trong `S/SKILL.md` (bản trước `SKILL.truoc-nhanh-0112.md`).
- Còn dở: `check-mth-chu.py` C1 chưa tin được ở chữ < 60 px (cần lấy chữ x từ cỡ khai báo); giảm ồn giọng điện thoại (A/B có anh nghe); kho B-roll chủ đề tài chính Việt; Content ID nhạc 02.
- **CHƯA commit** (Pro không commit). Team commit + quét khoá trước push: mới `S/scripts/`, `S/checks/`, `S/render/`, `S/skill_knowledge/Rule Book - bo sung luot2.md`, `S/remotion/src/gu/presetChuV2.ts`, `S/remotion/src/thu/`, `S/remotion/public/thu/` (clip thử 2 s, không đẩy video lên GitHub); sửa `S/SKILL.md`, `S/HANDOFF.md`, `S/remotion/src/gu/Text.tsx`, `S/remotion/src/Root.tsx`, `S/skill_knowledge/Rule Book.md`.

## 1. Trạng thái (29/11)
- **Lượt 1 (clip podcast Modern Wisdom, Huberman) NGHIỆM THU 26/11.** Bản giao: `L\output\final_master_1080x1920.v3.mp4` (sha256 `9A477D0E…650DA36B`, 67,10 s, 1080×1920, AAC 48 kHz). Bản hình khoá (D5): `L\video\visual_render_1080p.v6.mp4` (sha256 `F6CE3B7B…F6419A`).
- Anh đã nghe/xem, nguyên văn: giọng có hơi thở "Ổn rồi"; mức nhạc + SFX "Vừa rồi"; master v3 (hình v6) "Ổn rồi". Anh CHƯA chấm bảng 12 cặp chính thức (`L\qc\p5_v5\12cap.jpg`).
- Máy: p1 9/9 · nghe-nhịp 7/7 · p2 14/14 · p3 30/32 · p4 8/8 · sync 4/4 · p5 8/8. Chấm độc lập (agent không dựng): tầng 2 ĐẠT, tầng 3 **19/20** (màu + font 5, chữ A-roll 5, B-roll 4, toàn màn hình 5), bám sát **33/34 = 97,1 %**. Tóm tắt: `L\RESULT.md`.
- **Lượt 2 (clip anh tự quay) CHƯA làm**: kịch bản đã đưa anh (`E:\AI\Claude\ANH LONG\kich-ban-quay\2026-11-26-luot2-tra-toi-thieu-the-tin-dung.md`), chờ anh thả file `ANH LONG\00-moi-quay\luot2-*`.
- Checklist `status.md`: 31/32 (còn P5.2 = lượt 2).

## 2. Chạy 1 video từ đầu đến cuối
PC: Python `E:\AI\Claude\.vfx-pc\venv\Scripts\python.exe -X utf8`, chạy từ `L` (script tự lấy đường dẫn theo vị trí file). Mac: Remotion 4.0.544 trong `S/remotion`. Đường nối PC → Mac: `E:\AI\Claude\tools\mac-run.ps1`, `scp` (đường dẫn có dấu cách để trong nháy kép, KHÔNG thêm nháy đơn).
| Pha | Máy | Lệnh / file (thứ tự) | Ra | Thời gian đo |
|---|---|---|---|---|
| P1 tiếng + cắt + 9:16 | PC | `pipeline\p1a_asr.py` → `p1b_silence.py` → `p1c_face.py` → `p1_edl_build.py` → `p1d_cut.py` (bảng `NGHI`, `THO`, `WORD_FIX` trong file) → `p1e_preprocess.py` → `p1f_map.py` → `p1h_hoitho.py --mux` (trả hơi thở, giữ mốc) | `work\transcript_ms.json`, `work\.tmp\dialogue_out.wav`, `work\preprocessed_9x16{,_z110,_z120}.mp4`, `work\face_track.json`, `work\cut_log.json` | p1e vài phút; còn lại < 1 phút/bước (ước) |
| P2 kế hoạch cảnh | PC | `work\planning_document.md` (bảng 29 dòng, khoá `row` như "14b") → `work\p2\retime_plan_v5.py --write` → `work\p3\build_plan_json.py --job L --font E:\AI\Claude\cau-mac\mth\fonts\Urbanist-wght.ttf` | `cau-mac\mth\remotion-src\luot1\plan.json` → chép sang `work\p3\` + Mac `S/remotion/src/luot1/` | < 1 phút |
| P3 dựng hình | Mac | mã `S/remotion/src/luot1/{Main,Fs5,Broll5}.tsx` + `src/gu/*`; footage ở `public/luot1/`; render: `bash ~/claude-bridge/p3v5_render_nolock.sh <TAG>` (nguồn PC `cau-mac\mth\p3v5_render_nolock.sh`; kiểm claim, giữ khoá `/tmp/mth-render.lock`) | `S/remotion/out/luot1_v5/visual_render_1080p.<TAG>{,.bare}.mp4` + `scene_manifest.json` → kéo về `L\video\`, `L\work\remotion\` | ~3 phút cả 3 file |
| P4 tiếng | PC | `pipeline\p4a_voice.py` (tự chạy) · `p4_sfx.py` · `p4c_cues.py` (cue theo `row`) · `p4d_master.py --music audio/src/music_02_long_bed.mp3 --locked video\visual_render_1080p.<vN>.mp4 --out <vM>` | `L\output\final_master_1080x1920.<vM>.mp4`, stem `work\audio\{voice,music,sfx}.wav`, `work\sfx_cues.json` | ~1 phút |
| P5 chấm | PC | bộ kiểm mục 3 + agent CHẤM độc lập (brief mẫu `L\qc\p5_v5\brief_cham_v5.md`) | `L\RESULT.md`, `L\qc\p5_v5\*` | agent ~10–25 phút |
Lượt 2 dùng lại đúng dây chuyền; phần phải viết mới mỗi video: bảng `NGHI/THO/WORD_FIX` (p1d), bản kế hoạch, `Fs5/Broll5/Main` (cảnh riêng của video).
**Mac CHƯA chạy được bộ kiểm** (đo 29/11): `python3` hệ thống thiếu `av`, `cv2`, `imageio_ffmpeg`, `soundfile`, `mediapipe`; `$WS/.venv-vfx` (Python 3.9) thiếu gần hết. Venv PC `.vfx-pc` (chuẩn): av 18.1.0 · faster-whisper 1.2.1 · imageio-ffmpeg 0.8.1 · mediapipe 1.2.3 · numpy 2.4.6 · onnxruntime 1.32.0 · opencv-contrib-python 5.0.0.93 · scipy 1.17.1 · soundfile 0.14.0. Đề xuất (chưa làm): `uv venv "$S/.venv-check" --python 3.11 && uv pip install --python "$S/.venv-check" <các gói trên>`.

## 3. Bộ kiểm (ở `C`, bản cũ giữ hậu tố `.vN.py`; người dựng KHÔNG sửa ngưỡng)
| File | Lệnh dùng cho v6 | Ghi chú |
|---|---|---|
| `check-mth-p1.py` | `--job L --dur-max 66 --tam-dau --cam-info "nguon podcast quay can; …"` | T6 = tâm đầu (`check-mth-tamdau.py`), T9 = khớp hình–tiếng |
| `nghe-nhip.py` | `--job L [--audio …] [--selftest]` + luật `L\work\p1\nhip_v5.json` | N1–N7; 26/11: hơi thở không thanh ≤ 0,6 s tính vào khoảng nghỉ |
| `check-mth-p2.py` | `--job L --sau-d2 --nen-sang-theo-anh` | |
| `check-mth-p3.py` | `--job L --video … --bare … --src <src Mac chép về> --dur-max 68 --nen-sang-theo-anh` | **Lệch chấp nhận:** Q05 (chữ cảnh cận dưới cằm Y 78–86 %, tác giả cũng Y 82–84 %); Q24 nhãn "threshold" = lỗi ĐO (viên di chuyển, hộp manifest đo khung cuối; đo thật 7,5–7,6:1) |
| `check-mth-p4.py` | `--job L --master … --locked … --nhac 18 --sfx-nghe` | `--nhac`/`--sfx-nghe` = lời anh 25/11; không cờ = luật cũ 25 dB |
| `check-mth-sync.py` | `--job L --main <MASTER> --manifest L\work\remotion\scene_manifest.json` | Chạy trên MASTER (bản hình Remotion tắt tiếng ở B-roll); Y3 chỉ lấy mẫu cảnh A-roll khung 100 % |
| `check-mth-p5.py` | `--job L` | chỉ kiểm RESULT.md đủ mục |
| `check-mth-p0-*.py` | P0 (Reel, breakdown) | |
Ca thử ngược đã chạy: ghi trong `status.md` khối 26/11 (vd face_track lệch 6 khung → Y2 +0,229 s, Y3 0/4).

## 4. Gu đã chốt (trỏ, không chép)
- Bộ nhớ Claude trên PC (`C:\Users\Long\.claude\projects\E--AI-Claude\memory\`): `gu-footage-minimal-talking-head.md`, `gu-minimal-5-quyet-dinh.md`, `gu-footage-nhip-noi-chu-sau-dau.md`, `tieng-minimal-v5-anh-duyet.md`, `lech-hinh-tieng-start-time.md`, `luoi-khung-fps-lech-nua-buoc.md`. **Phiên trên Mac không đọc được** thư mục này → điểm chính ở dòng dưới.
- Điểm chính (anh chốt): bám video tác giả; ở clip lượt 1 anh chọn **"Kem sáng, nhấn vàng"** (25/11) cho cảnh toàn màn hình + cụm nhấn vàng chuyển sắc; chữ sau đầu che ~1/5 rồi đầu chuyển động lộ chữ; không tăng tốc giọng, **giữ hơi thở** trong khoảng nghỉ; nhạc ~18 dB dưới giọng, đều; SFX nghe được trên điện thoại.
- Màu + font: `L\work\look.md` (4 token + L12 kem/vàng, Urbanist). Rule Book: `S/skill_knowledge/Rule Book.md`; Lookbook, Breakdowns P01–P11, Inspiration Guide: `S/skill_knowledge/`; `S/SKILL.md`; gu-kit Remotion: `S/remotion/src/gu/README.md`. Bảng Figma 303 khung: figma.com/design/1B3QaAXpYv04Fgl69bx2r5.
- **Bài học lượt 1 (29/11):** `S/skill_knowledge/Rule Book - bo sung luot1.md` (24 luật, thắng `Rule Book.md` khi mâu thuẫn; Rule Book có dòng trỏ, bản trước `Rule Book.truoc-bosung-2611.md`). SKILL.md chưa sửa.

## 5. Bẫy đã gặp
1. **Lệch hình–tiếng 2,53 s** (v1–v3): `raw_clip.mp4` tiếng bắt đầu 2,5317 s; tách wav không giữ mốc. Đọc `start_time` hai luồng; `check-mth-sync.py` trước khi dựng.
2. Nhãn giây lưới `fps=N` sớm ~nửa bước → cần chính xác thì trích theo chỉ số khung.
3. Whisper lệch mốc từ cạnh khoảng nghỉ tới 1,4 s; cắt theo whisper làm mất đuôi từ ("-cus", "-phrine") → `WORD_FIX` đo bằng phổ.
4. Bộ kiểm có thể ép sai ý anh mà vẫn xanh: nghe-nhịp cũ ép xoá hơi thở; A4 cũ (25 dB/cửa sổ) làm nhạc chênh 30 dB "gần như không thấy"; SFX áp mức 2 lần còn −26 dBFS. Tai anh là thước cuối.
5. Matte người (Vision) trên footage phóng 110 % dính thanh cửa sổ tối → dựng matte từ bản 100 % rồi phóng.
6. ffmpeg `select` ≤ ~100 vế `eq(n,…)` (quá thì nuốt lỗi, trả 0 khung).
7. PowerShell 5.1: `R` là alias Invoke-History (đặt tên hàm Verb-Noun); ghi file `[IO.File]::WriteAllText(..., UTF8Encoding($false))`; nháy kép trong lệnh ssh hỏng → ghi `.sh` (LF) rồi đẩy.
8. Hạn mức: mỗi agent dựng 220–500 nghìn token; Pro tuần 59 % → 100 % trong ~2 ngày v5/v6. Việc máy (render, ffmpeg, bộ kiểm) chạy nền; agent hẹp, brief ngắn; việc thuần script giao Sonnet.
9. Chép asset tác giả: Pexels 8745115 (đấm bao) gần đúng cảnh tác giả → không dùng.

## 6. File nằm đâu
| Thứ | PC | Mac |
|---|---|---|
| Nguồn + dữ liệu lượt 1 | `L\raw` 281 MB, `L\work` 2,5 GB, `L\video` 1,1 GB, `L\output` 618 MB, `L\qc` 90 MB, `L\pipeline`, `L\logs` | — |
| Bộ kiểm | `C\check-mth-*.py`, `nghe-nhip.py` | một phần ở `~/claude-bridge/checks/` |
| Script cầu nối | `E:\AI\Claude\cau-mac\mth\` (render, matte, figma-up, …) | `~/claude-bridge/p3v5_render_nolock.sh`, `~/claude-bridge/bak/` |
| Remotion | bản chép `L\work\remotion\v6src_full\` | `S/remotion/src` (gốc), `public/luot1` 1,0 GB, `out` 2,1 GB |
| Kiến thức Gu | — | `S/skill_knowledge/`, `S/SKILL.md`, `S/bang-gu/` |
| Clip ứng viên không dùng | — | `~/claude-bridge/tai-ve/v5/` 81 MB (anh chưa quyết xoá) |
**Đã chép (29/11, R2, PC giữ nguyên):** Mac `S/luot1-ban-giao/` 732 MB, 32 file, cùng bố cục `L` để chạy bộ kiểm `--job S/luot1-ban-giao`: `raw/raw_clip.mp4`, `video/visual_render_1080p.v6{,.bare}.mp4`, `output/final_master_1080x1920.v3.mp4`, `work/{preprocessed_9x16.mp4, planning_document.md, look.md, transcript_ms.json, face_track.json, cut_log.json, sfx_cues.json, remotion/scene_manifest.json, p3/plan.json, p1/nhip_v5.json, audio/{voice,music,sfx}.wav}`, `RESULT.md`, `SOURCES.md`, `qc/p5_v5/12cap.jpg`, `checks/` (bộ kiểm bản hiện hành + FORMAT). Thiếu so với PC: `work\.tmp`, bản phóng `_z110/_z120`, các bản `.v1…v5`, mã Remotion đã ở `S/remotion/src`. **Còn đề xuất (anh duyệt):** lưu trữ `L` lên Drive rồi mới xoá ở PC (xoá = R3).

## 7. Việc dở + bước tiếp đề xuất
1. **Lượt 2** (G5): chờ clip anh tự quay → chạy lại P1–P5 (mục 2); kịch bản + cách quay đã đưa anh.
2. Rule Book đã có bổ sung (29/11); còn sửa `S/SKILL.md` cho khớp (vd bước chọn nền theo bản gốc, P1 trả hơi thở `p1h_hoitho.py`, P4 cờ `--nhac 18 --sfx-nghe`).
3. (Tuỳ anh) B-roll 5/5: đổi clip s17b/s22 bằng clip có "chuyện" (không đổi mốc → tiếng giữ nguyên).
4. Bộ kiểm: Q24 cần hộp theo từng khung cho nhãn động; Q13 có tính vàng (đang sát 4,72 %/5 %).
5. Content ID nhạc 02 Long Bed CHƯA kiểm → bắt buộc trước khi đăng ra ngoài.
6. Anh chấm 12 cặp (`L\qc\p5_v5\12cap.jpg`) để chốt G4.

## 8. Claim, lock, tiến trình nền
- 29/11: **không giữ claim nào** (`skills/minimal-talking-head` nhả 26/11 19:3x), không tiến trình nền, không lock. Kiểm: `bash tools/scope-claim.sh status | grep minimal` (trong `$WS`).
- Quy ước đã dùng: `DSH_SESSION_ID=pc-mth-v5-2611` cho claim + release (≤ 24 ký tự); khoá render `/tmp/mth-render.lock` (`mkdir`/`rmdir`, script render tự trả khi thoát).
- Trang chọn khung P0 (cổng 4331) chỉ bật khi cần: `cd "$S" && nohup python3 picker/picker_server.py 4331 > logs/picker.log 2>&1 &`.

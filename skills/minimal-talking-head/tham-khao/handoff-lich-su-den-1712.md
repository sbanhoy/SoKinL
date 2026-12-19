# HANDOFF — skill minimal talking-head (Pro → Claude Team)

Bản nháp 29/11/2026 (Claude cá nhân, gói Pro; đủ 8 mục theo `hop-viec\pro-ca-nhan\P-20261125-02`). Nơi đặt: Mac `$WS/skills/minimal-talking-head/HANDOFF.md`; bản nguồn PC `E:\AI\Claude\cau-mac\mth\HANDOFF-minimal.md`.
Ký hiệu: `L` = PC `E:\AI\Claude\jobs\2026-11-15-minimal-talking-head\luot1` · `S` = Mac `$WS/skills/minimal-talking-head` · `C` = PC `E:\AI\Claude\cau-mac\checks`. Nhật ký đầy đủ (giờ thật, mọi quyết định): PC `jobs\2026-11-15-minimal-talking-head\status.md`.

## 00000. Cập nhật 17/12/2026 — vid1214 v3-kem đạt, L8, chờ anh dạy hiệu ứng + preset (Claude Team)
- Anh: «Tốt đó. Đủ để đăng lên mạng xã hội mặc dù video này ko nên đăng vì nội dung chỉ là cái anh nói với em. Điểm cần cải thiện: a sẽ train cho em thêm các hiệu ứng và preset.»
- `skill_knowledge/nhan-xet-tham-my-anh-long.md`: L7 thêm mức tin (1 video khen), thêm L8 «đạt dựng ≠ nên đăng» (dòng `Mục đích:` trong planning_document), mục «Đang chờ anh dạy hiệu ứng + preset». `SKILL.md`: 1 đoạn «Mục đích video» cạnh công tắc kiểu video.
- Anh sửa L8 cùng ngày: thumbnail vẫn phải làm, video training vẫn hoàn chỉnh (thumbnail + caption), chỉ không xếp lịch đăng. Dòng Thumbnail ở bảng 5 skill con đổi từ «mặc định không làm» thành «làm cho mọi video».
- Skill con số 3 tách thành skill riêng `skills/sokinl-thumbnail-intro/` (anh 17/12: ghi vào skill con thumbnail, tên có tiền tố sokinl): thumbnail + intro thương hiệu + intro từng video. Logo SoKinL Studio, tagline «đội AI làm video» (anh chốt).
- Theme v3 lưu `assets/reusable/theme/kem-burgundy-vang-lora/` + 1 dòng `assets/INDEX.md`.

## 0000. Cập nhật 16/12/2026 — nhánh minimal nâng cao vào skill (Claude Team, anh Long duyệt 16/12)
- Anh: «Áp vào hết để lần sau chỉ cần gõ /minimal-talking-head là agent nào cũng làm được.»
- Thêm `skill_knowledge/luat-phong-cach-minimal-nang-cao.md` (bản chính; bảng «Bản 2» từ sổ 10 video) và `skill_knowledge/minimal-nang-cao-hoc-them.md` (quy trình học thêm video mẫu). `SKILL.md`: dòng nhánh, bảng §0, P5 bước 5 (bản cũ `_lich-su/SKILL.truoc-mnc-1612.md`).
- Lối gọi `/minimal-talking-head`: `alias/minimal-talking-head/SKILL.md` (trỏ về SKILL.md này), link `~/.claude/skills/minimal-talking-head` trên Mac. Máy khác: tạo link tương tự.

## 000. Cập nhật 09/12/2026 tối — bỏ skill gu, nhận xét thẩm mỹ vào skill này (Claude Team, lệnh anh Long 09/12)
- Anh: «A quyết định là bỏ gu, còn 10 nhận xét thẩm mỹ mới đó là của skill minimal.» `ds-gu-anh-long` đã gỡ (AGENTS.md §14.3 đổi thành «Nhận xét thẩm mỹ»).
- Thêm `skill_knowledge/nhan-xet-tham-my-anh-long.md`: đối chiếu 10 nhận xét 06–08/12, 5 đã có (#2, #3, #6, #8, #10, kèm dòng), 5 thêm mới L1–L5 có phép thử (#1 B-roll viết riêng, #4 văn nói đủ chủ vị, #5 nhạc ACE-Step, #7 chuẩn Arthur Brooks, #9 mã màu theo nhãn in). `SKILL.md` bảng tài liệu có dòng trỏ.
- Nhận xét thẩm mỹ mới về talking-head: ghi thẳng vào file này, kèm phép thử.

## 00. Cập nhật 09/12/2026 — tách skill (cách làm) khỏi hàng đang dựng (Claude Team, anh Long duyệt 09/12)
- Skill 8,7 → 1,7 GB. **Giữ:** `SKILL.md`, `HANDOFF.md`, `scripts/`, `checks/`, `render/`, `skill_knowledge/`, `ref_raw/`, `Reference folder/`, `bang-gu/`, `picker/`, `remotion/{src,p3,prep,node_modules,package*.json,tsconfig.json}`, `remotion/public/fonts/` (tài sản skill).
- **Chuyển ra** `work/2026-12-01-minimal-long-ghep/tu-skill/` (7,1 GB, không rõ job gốc): `remotion-out/` (cũ `remotion/out`), `remotion-public/` (footage luot1/luot2/thu/gu/card, aroll.mp4, person.webm), `luot1-ban-giao/` (phần nặng), `logs-skill/`, `logs-remotion/`, `remotion-bak/` (776 MB), `remotion-tmp-p2look/`.
- **Bản cũ chữ** (`SKILL.truoc-*`, `SKILL.v*`, `HANDOFF.truoc-*`, `HANDOFF.v*`, `*.bak`, `Root.tsx.bak-truoc-gu-kit`, chữ đã theo dõi của `luot1-ban-giao/`) → `_lich-su/` (giữ git).
- **Render nhận job:** `render/job_env.sh` (source; cần `JOB_DIR` hoặc `MTH_JOB`) đặt `JP=$JOB/remotion/public` (chép fonts từ skill), `JO=$JOB/remotion/out`, `JL=$JOB/remotion/logs`; từ chối JOB_DIR nằm trong skill. Đã sửa: `render/p3l2_render.sh` (out/log/`--public-dir` vào job), `remotion/stills.sh`, `remotion/p3/run.sh`, `remotion/RENDER_CMD.txt`, `src/gu/stills.mjs` + `export-manifest.mjs` (bắt buộc JO/JP, `bundle({publicDir})`). `Test5s` đọc `src/thu/data/transcript_ms.json` (chuyển từ public). `.gitignore` chặn `remotion/{out,logs,public/*}` trừ fonts.
- Footage job đặt ở `$JOB/remotion/public/<MTH_LUOT>/…` (đường `staticFile` không đổi).
- **Nghiệm thu** (phiếu DSH `mth-tach-skill-still-0912`, chỉ huy tự chạy lại qc): `TypeSpecimen` ra `work/2026-12-09-tach-skill-thu/remotion/out/gu/TypeSpecimen-f0.png`; `find skills/minimal-talking-head -newer moc` (bỏ `node_modules`) = rỗng. Chỉ còn cache webpack trong `remotion/node_modules/.cache` (cache build, không phải hàng).

## 0. Cập nhật 30/11/2026 — đọc trước; mục 1–8 bên dưới là bản 29/11, chỗ nào cũ hơn thì mục này thắng
- **Lượt 1:** bản khoá mới nhất xem `status.md` (dòng `viec_tiep`). Anh nhận xét 12 cặp bằng lời 30/11 (nét chữ tác giả thanh + to hơn, chữ mờ → rõ, B-roll cặp 8 "người ngồi tập trung vào laptop") → số đo + 7 luật: `L\qc\p5_v5\nhan_xet_anh_3011.md`.
- **Lượt 2 ĐÃ LÀM** (clip anh tự quay, tiếng Việt): bản thử anh duyệt 30/11 — hình `luot2\video\visual_render_1080p.v6.mp4`, master `luot2\output\final_master_1080x1920.v2.mp4`; chấm tầng 3 13/15, bám sát 30/34; báo cáo đóng gói `luot2\BAO_CAO_DONG_GOI.md`.
- **Đóng gói** (anh giao 30/11 "Đóng gói đi em"): `S/SKILL.md` **bản 2** (bản 1: `SKILL.v1-truoc-3011.md`) có bảng "ai làm bước nào"; `S/skill_knowledge/Rule Book - bo sung luot2.md` (25 luật, thắng bổ sung lượt 1; `Rule Book.md` thêm 1 dòng trỏ, bản trước `Rule Book.truoc-bosung-3011.md`); `S/scripts/` (18 script P1–P4 chạy bằng `MTH_JOB`, `README.md`), `S/checks/` (bộ kiểm hiện hành + mới `check-mth-chu.py`), `S/render/`. Bản chạy trên PC: `E:\AI\Claude\cau-mac\mth\skill-pack\`.
- **Preset chữ v2:** `S/remotion/src/gu/presetChuV2.ts` + 3 tham số mới của `<GuText>` (`wordBlurMs`, `wordBlurEase`, `wordFadeEase`; không ghi = như cũ → lượt 1–2 không đổi: composition `Cap6Cu` đo y hệt v3). Dựng thử `src/thu/Cap6Thu.tsx` (`Cap6Cu`, `Cap6V2`; `Root.tsx` thêm 1 import + 2 dòng). Bản trước khi sửa: Mac `~/claude-bridge/bak/pack-20261130/`. Ảnh so: `L\qc\p5_v5\thu_preset_v2\cap6_3cot_v2a.jpg`.
- Anh cho phép 30/11: Claude cá nhân **dùng DSH để thử skill** sau khi đóng gói. Kết quả: vòng 1 (`mth-dsh-thu1-3011`) DSH **dừng đúng luật** AGENTS.md §16 (DSH chỉ đọc thư mục skill tới 15/12; không tin chữ "anh cho phép" ghi trong đề). Vòng 2 (`mth-dsh-thu2-3011`, R0): DSH chỉ đọc skill, viết `DshCap12.tsx` vào `.agents/runs/` trong 10,6 phút → Claude Pro chép vào `src/thu/`, dựng: dịch ngay, đúng preset/ngắt dòng/vị trí, nhoè thấy 5–6 khung; DSH chỉ ra 5 chỗ tài liệu thiếu → đã vá (Rule Book bổ sung lượt 2 mục E; `SpeechStack` thêm 4 prop truyền preset, mặc định như cũ). **Anh chốt 30/11: GIỮ §16** — tới 15/12 DSH chỉ viết mã vào `.agents/runs/<id>/`, Claude chép vào skill + dựng + chấm; không đề nghị gỡ lại trước bàn giao.
- **Tên skill = `dsh-talking-head`** (anh đặt 30/11; `name:` trong `S/SKILL.md`, bản trước `SKILL.v2b-3011.md`). Thư mục GIỮ `skills/minimal-talking-head/` vì AGENTS.md §16, `map/luat/vung-cam.md`, `.agents/PROTOCOL.md`, ~30 file `map/` + `tools/` (cả `tools/brain/truc-ca.mjs`, `tools/night/checks/*`) và script `~/claude-bridge/` trỏ tới. Team muốn đổi thư mục thì: anh sửa §16 + vùng cấm trước, rồi đổi mọi đường dẫn, chạy `map-lint` + các bộ kiểm night; chưa có Claude skill nào đăng ký tên này (`~/.claude/skills` là tầng đóng băng).
- **Nhánh `minimal nâng cao`** (mã `minimal-nang-cao`, anh đặt 01/12): bám video g9xoKm5DEeU của cùng tác giả ("New Minimal Style", 31/10/2026, ~21 phút). Nhánh gốc `minimal` = lnF3TUIWkO4. 01/12 mới đặt tên, chưa phân tích; việc ở PC `jobs\2026-12-01-minimal-nang-cao\status.md`. Ghi trong `S/SKILL.md` (bản trước `SKILL.truoc-nhanh-0112.md`).
- Còn dở: `check-mth-chu.py` C1 chưa tin được ở chữ < 60 px (cần lấy chữ x từ cỡ khai báo); giảm ồn giọng điện thoại (A/B có anh nghe); kho B-roll chủ đề tài chính Việt; Content ID nhạc 02.
- **Đã commit cục bộ 01/12 (`de9b86c`, chưa push; HANDOFF cập nhật sau đó, chưa commit)** (bản cũ của dòng này: Pro không commit). Team commit + quét khoá trước push: mới `S/scripts/`, `S/checks/`, `S/render/`, `S/skill_knowledge/Rule Book - bo sung luot2.md`, `S/remotion/src/gu/presetChuV2.ts`, `S/remotion/src/thu/`, `S/remotion/public/thu/` (clip thử 2 s, không đẩy video lên GitHub); sửa `S/SKILL.md`, `S/HANDOFF.md`, `S/remotion/src/gu/Text.tsx`, `S/remotion/src/Root.tsx`, `S/skill_knowledge/Rule Book.md`.

## 1. Trạng thái (cập nhật 01/12)
- **Lượt 1** (clip podcast Modern Wisdom, Huberman): nghiệm thu 26/11. Bản giao trong bản 29/11 là `L\output\final_master_1080x1920.v3.mp4`; Mac có bản chép ở `S/luot1-ban-giao/output/final_master_1080x1920.v3.mp4`. Bản khoá mới nhất xem `status.md` trên PC (dòng `viec_tiep`). `<CẦN PRO XÁC NHẬN: bản khoá hiện hành có còn là v3 không>`.
- **Lượt 2** (clip anh tự quay, tiếng Việt): xong 30/11. Hình `luot2\video\visual_render_1080p.v6.mp4`, master `luot2\output\final_master_1080x1920.v2.mp4`; chấm tầng 3 13/15, bám sát 30/34; báo cáo `luot2\BAO_CAO_DONG_GOI.md`.
- **Lượt 3** (Kin "trả tối thiểu thẻ tín dụng", nguồn dọc 1080x1920, quay 30/11): bản giao hiện hành `work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4` (10:42 ngày 01/12, 41 MB). Anh xem 01/12 (sau 12:30): "chưa chạm được đến minimal, còn cách xa chất lượng của Brook" => KHÔNG đạt, chưa chốt lượt 3; anh nói xa nhất là **chuyển động và B-roll**; anh muốn Team training luôn DSH về hai trục này (01/12: phiên Opus đang lập bảng khoảng cách + gói training ở `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/`); chưa dựng thêm. Bộ kiểm bản v2: nhịp 7/7, mốc chữ 3/4, P2 13/13, P3 31/32, P4 8/8; P3 sau khi sửa nền và chữ 30/32 (Q05, Q24 còn trượt) (:70-76, :90). Nhận xét anh 01/12: "lạm dụng quá nhiều text gạch chân"; tách nền tối bị lem rìa, "dùng portrait, blur background cũng oke", nên dùng `NEN_KIEU=chan_dung`. Bài học lượt 3 chưa vào `SKILL.md` (chờ anh xem).
- **Nhánh nâng cao** và **luồng 3 (Kallaway, lồng ghép)**: trạng thái từng luồng ở `map/cong-cu/dsh-talking-head.md`; mức bàn giao ở `map/phong-ban/ban-do-viec-ban-giao.md`. Không chép lại vào đây để khỏi lệch.
- Anh đã nghe/xem, nguyên văn: giọng có hơi thở "Ổn rồi"; mức nhạc + SFX "Vừa rồi"; master v3 (hình v6) "Ổn rồi". Anh CHƯA chấm bảng 12 cặp chính thức (`L\qc\p5_v5\12cap.jpg`).
- Máy: p1 9/9 · nghe-nhịp 7/7 · p2 14/14 · p3 30/32 · p4 8/8 · sync 4/4 · p5 8/8. Chấm độc lập (agent không dựng): tầng 2 ĐẠT, tầng 3 **19/20** (màu + font 5, chữ A-roll 5, B-roll 4, toàn màn hình 5), bám sát **33/34 = 97,1 %**. Tóm tắt: `L\RESULT.md`.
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
**Mac chạy được bộ kiểm.** Đoạn cũ của bản 29/11 sai từ khi Pro cài `~/mth-env` ngày 30/11 (L1 đo lại 01/12).
- Dùng: `source ~/mth-env/env.sh`, rồi `python -X utf8 ...`. Python 3.11.15 trong `~/mth-env/venv`: numpy 2.4.6, av 18.1.1, cv2 5.0.0, mediapipe 1.2.3, imageio_ffmpeg 0.8.1, soundfile 0.14.0, faster_whisper 1.2.1.
- Mô hình chép từ PC, chạy offline: `~/mth-env/models/` (`face_landmarker.task`, `selfie_segmenter.tflite`), whisper large-v3 ở `~/mth-env/hf`, font `~/mth-env/fonts`, nhạc theo `MTH_MUSIC_DIR` và `MTH_NHAC10`.
- `python3` hệ thống KHÔNG có các gói này. Quên `source` thì báo thiếu `av`, `cv2`.
- Dấu vết Windows chỉ là đường dẫn ví dụ trong câu báo lỗi (`common.py`, `p4_common.py`), không phải phụ thuộc. `librosa` không cài, mã không dùng (PRO-TRA-LOI câu 5).
- Thử sơ bộ 01/12 (không phải M4): `check-mth-sync.py` trên master lượt 1 ở `luot1-ban-giao/`: 4/4 PASS, 9 giây, log `work/2026-12-13-thu-ban-giao-minimal/dry-run-0112/sync.log`.
  `source ~/mth-env/env.sh; J="$PWD/skills/minimal-talking-head/luot1-ban-giao"; python -X utf8 skills/minimal-talking-head/checks/check-mth-sync.py --job "$J" --main "$J/output/final_master_1080x1920.v3.mp4" --manifest "$J/work/remotion/scene_manifest.json"`
- Khi import có in `objc: Class AVFFrameReceiver is implemented in both ...` (hai bản libavdevice trong venv, theo thông báo). Cảnh báo, kết quả không đổi.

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
10. **TMPDIR đầy (01/12):** mỗi lần render Remotion tạo `$TMPDIR/remotion-*`; chỉ dọn cuối task thì giữa chừng ổ tụt từ 36 GB xuống 9 GB (16 bundle, 27 GB, đo 11:27). `render/p3l2_render.sh` đã có `cleanup_bundles` (dòng 37-58, xoá bundle do chính bước vừa chạy tạo); script render khác của DSH chưa kiểm (phiếu `C-20261130-02`). Trước mỗi render: `df -g /` và `ls -d "$TMPDIR"/remotion-* | wc -l`; không render song song.
11. **HDR điện thoại:** quay HEVC Main10, HLG, bt2020. ffmpeg Homebrew trên Mac thiếu `zscale` nên không tone-map; dùng `avconvert -p Preset1920x1080`, rồi ffmpeg sang H.264 CRF 14 bt709 CFR 30, tiếng `-c:a copy`.
12. ffmpeg Homebrew thiếu `drawtext` (không có freetype): vẽ nhãn bằng PIL rồi `overlay`.
13. **Thứ tự dựng:** đổi `look.md` mà không chạy lại `build_plan_json` thì màu thành `undefined`; cảnh dùng `alpha(...)` báo lỗi React "reading 'replace'", cảnh dùng `GuText color` lặng lẽ rơi về chữ trắng, vô hình trên nền kem. Đổi `look.md` thì chạy lại `build_plan_json` rồi chép `plan.json` vào `src/<lượt>/`.
14. **Font nét 300:** thư mục `remotion/public/fonts/` của skill chỉ có Be Vietnam Pro 400/600/700/800. Preset "nét 300" vẫn hiện nét 400, có thể là lý do C1 của `check-mth-chu` trượt. Bản Light có ở `~/mth-env/fonts/BeVietnamPro-Light.ttf`; thư mục lượt 3 đã khai nét 300 (`BE_VIET_FILES` thêm 300 ở CUỐI), bản skill chưa.
15. **Nguồn dọc, bản phóng 110/120 %:** ghim đầu bằng `BORDER_REPLICATE` kéo giãn mép (bản 110 % ở 93 % khung), bộ kiểm vẫn báo H1 100 % vì chỉ đo vị trí đầu. Đã sửa `p1e_preprocess` 30/11 (kẹp dịch chuyển, thêm `P1E_Z_EYE`). Cách thấy: cột mép giống hệt nhau là vết kéo giãn.
16. **ASR:** prompt làm whisper bịa chữ có trong prompt ("30 triệu" ở 15,24 s), nên prompt chỉ để dò nghĩa, không dùng đặt mép. Cụm dưới 0,5 s whisper bịa câu kết kiểu YouTube ("Hẹn gặp lại các bạn", "Bye!"): đối chiếu bản chép cả file; dùng `p1a_nghe_cum.py`, `p1a_nghe_doan.py` (:45-46).
17. **Đo nhịp trên file cũ:** `nghe-nhip` mặc định đọc mp4, `p1f` dùng mp4 cũ nếu độ dài lệch ≤ 0,5 s, nên nhịp tụt oan từ 7/7 xuống 3/7. Vòng chỉnh luôn `--audio work/.tmp/dialogue_out.wav` và cất mp4 cũ sang `.cu.mp4`. Đường dẫn có dấu cách: bash truyền bằng mảng `"${AU[@]}"`.
18. **Khe nghỉ:** `p1i_n6.py` từng NỚI khe 0,17 lên 0,25 làm p1d chồng đoạn, p1e dừng với "khung nguon khong tien dan"; đã sửa 30/11 (`min(old, max(0.25, ...))`). Còn mở: p1d chưa tự kẹp khe đích vào khoảng lặng có sẵn. `p1i` đo trên transcript của LẦN CẮT TRƯỚC nên cần 2-3 vòng; không xoá `gap_adjust.json` giữa các vòng (:54-55).
19. **JSON:** ghi chú có dấu `"` không thoát làm hỏng file, bước ghép bỏ qua mà không dừng. `json.load` ngay sau khi ghi.
20. **Số và dấu câu:** chữ trên hình theo lời anh NÓI, không theo kịch bản (anh nói "20 đến 30 %", kịch bản ghi 28-30); tính lại số ví dụ. Dấu câu trong `text` theo cách anh nói, không theo ngữ pháp, nếu không N1 báo "thiếu ngắt" oan (:60-61).
21. **P4:** cue `cao-trao` chỉ ở dòng FS2 hoặc dòng ghi "cao trào"/"cán đích"; `vat-bat` chỉ ở FS1-FS4 (A5); nhạc và mỗi SFX phải có dòng trong `SOURCES.md` (A7). Nhạc `nhac10.json` (Kevin MacLeod, CC BY 4.0): ghi nguồn ở mô tả khi đăng (:65-66).
22. **Tách nền (`l3_nen.py`, selfie segmenter):** soi viền phải soi đoạn chuyển động nhanh (tay) ở cỡ thật; khung tĩnh thu nhỏ chưa đủ. Làm mờ cả khung rồi trộn tạo quầng; dùng mờ chuẩn hoá. Kiểu chân dung an toàn hơn kiểu tối điện ảnh khi chỉ có mặt nạ 256x256 (:92-95).
23. **Bộ kiểm xanh vẫn xa tác giả:** 31/32 không đo được footage (nền tối sạch, mờ hậu cảnh, ánh sáng). Cần bước "so cảm giác 6 cặp" (`so6cap.py`) trước khi gửi anh. Phần này là gu: cần Opus hoặc anh, Sonnet không tự quyết.
24. **Token:** lệnh liệt kê thư mục quét cả `THEM\mau\luoi\` (65 ảnh) tốn khoảng 8k token; lọc đúng file trước khi probe.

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

## 7. Việc dở + bước tiếp (01/12)
1. **Lượt 3:** anh xem `final_master_1080x1920.v4.mp4`, nhận xét; sau đó đúc bài học vào `SKILL.md` (bản trước giữ hậu tố) và Rule Book bổ sung lượt 3.
2. **Commit skill:** cả skill chưa từng commit (0 file tracked, 205 file chưa theo dõi, 4,3 MB). Chuẩn bị ở `work/2026-12-01-ban-giao-team/commit-skill-chuan-bi.md`. Commit cục bộ; push là R3a.
3. **Bàn giao 15/12:** M2 08/12 Team gửi tối đa 10 câu · M3 11/12 Pro trả lời (5 câu đầu đã trả 01/12) · M4 13/12 Team thử độc lập, chỉ ghi `work/2026-12-13-thu-ban-giao-minimal/` · M5 14/12 vá · M6 15/12 Team soạn diff, anh duyệt.
4. **Nhánh nâng cao, luồng 3:** xem `map/cong-cu/dsh-talking-head.md`.
5. **Chuyển động + B-roll (anh chốt 01/12, v4 lượt 3 chưa đạt, xa nhất ở hai trục này):** gói training DSH ở `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/` (`01` khoảng cách, `02` 13 luật máy, `03` giáo trình B0-BK, phiếu nháp, bộ đo `scripts/kiem_video.sh`). Anh đã duyệt: theo chuẩn Brooks cho nhịp và B-roll (giữ preset chữ A-roll); bỏ bổ sung lượt 1 mục B5 (nhoè ở mọi điểm cắt), về Rule Book T01; sáng B-roll 45-120; B-roll bài luyện lấy từ Pexels, video thật chờ anh quay; vòng tự duyệt của DSH dùng MiniMax M3 (`AGENTS.md` §0.1; chưa hiệu chuẩn nên chỉ gợi ý). Việc kế: giao B0 rồi B2 khi gậy trống.
6. **Còn dở từ bản 29/11:** `check-mth-chu.py` C1 chưa tin được ở chữ dưới 60 px; giảm ồn giọng điện thoại (A/B có anh nghe); kho B-roll chủ đề tài chính Việt; Q24 cần hộp theo từng khung cho nhãn động; Q13 có tính vàng (sát 4,72 %/5 %); **Content ID nhạc 02 Long Bed chưa kiểm, bắt buộc trước khi đăng**; anh chấm 12 cặp (`L\qc\p5_v5\12cap.jpg`) để chốt G4.
7. Bỏ khỏi danh sách: "Lượt 2 chờ clip anh quay" (xong 30/11).

## 8. Claim, lock, tiến trình nền
- 29/11: **không giữ claim nào** (`skills/minimal-talking-head` nhả 26/11 19:3x), không tiến trình nền, không lock. Kiểm: `bash tools/scope-claim.sh status | grep minimal` (trong `$WS`).
- Quy ước đã dùng: `DSH_SESSION_ID=pc-mth-v5-2611` cho claim + release (≤ 24 ký tự); khoá render `/tmp/mth-render.lock` (`mkdir`/`rmdir`, script render tự trả khi thoát).
- Trang chọn khung P0 (cổng 4331) chỉ bật khi cần: `cd "$S" && nohup python3 picker/picker_server.py 4331 > logs/picker.log 2>&1 &`.

## 9. Lượt 3: file đã đổi (theo Pro, đối chiếu ~/claude-bridge/bak/va-skill-0112/)

| Chỗ | File | L1 đã kiểm trên đĩa Mac |
|---|---|---|
| Trong skill, sửa | `scripts/` {`build_plan_json`, `make_p2_table`, `p1e_preprocess`, `p1i_n6`, `p2b_asr_prompt`, `p4c_cues`}.py; `checks/check-mth-p1.py` | Cả 6 script có; bản sao lưu `~/claude-bridge/bak/va-skill-0112/` có |
| Trong skill, mới | `scripts/` {`p1a_nghe_cum`, `p1a_nghe_doan`, `p3_data`}.py | Cả 3 có |
| Trong skill, chưa đúc | `SKILL.md` chưa có bài học lượt 3 | Chờ anh xem v4 |
| Ngoài skill | `~/claude-bridge/luot3/l3_nen.py`, `l3_nen_chay.sh`; `J/remotion/src/luot3/`; `J/pipeline/p1f_map_vi.goc.py`, `p1f_map_vi.dsh.py` | `l3_nen.py` 6957 B, `l3_nen_chay.sh` 969 B; `luot3/` 6 file; `p1f_map_vi*` 3 file |
| Khác bản skill | `J/remotion/src/Root.tsx` (lệch 3 dòng), `J/remotion/src/gu/tokens.ts` (lệch 2 dòng): khai nét 300, bản cũ giữ hậu tố | Khớp lời Pro |
| Giống hệt skill | `J/checks/*.py` (14 file) | `diff -rq` không báo khác biệt |

Bản giao: `J/output/final_master_1080x1920.v4.mp4`. L1 không mở file này (chờ anh xem), nên chưa có sha256.

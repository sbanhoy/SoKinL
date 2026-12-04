# Nháp cập nhật HANDOFF.md của skill dsh-talking-head (nhánh L1, 01/12 ~12:15)

Đây là nháp. `skills/minimal-talking-head/HANDOFF.md` thật chưa được sửa. Khi ghi thật: Team `scope-claim` thư mục skill (vùng §16, mỗi lúc một bên), giữ bản cũ bằng hậu tố, rồi Pro xác nhận các ô `<CẦN PRO XÁC NHẬN>` (mục F). Nguồn: `work/2026-12-01-pro-tra-loi/PRO-TRA-LOI.md` câu 3 và 5, `viec/BAI_HOC_LUOT3.md` (số trong ngoặc `(:n)` là số dòng, bỏ khi ghi thật), số đo của L1 trên Mac lúc 11:55-12:10.

## A. Thay mục 1 "Trạng thái (29/11)" bằng

### 1. Trạng thái (cập nhật 01/12)
- **Lượt 1** (clip podcast Modern Wisdom, Huberman): nghiệm thu 26/11. Bản giao trong bản 29/11 là `L\output\final_master_1080x1920.v3.mp4`; Mac có bản chép ở `S/luot1-ban-giao/output/final_master_1080x1920.v3.mp4`. Bản khoá mới nhất xem `status.md` trên PC (dòng `viec_tiep`). `<CẦN PRO XÁC NHẬN: bản khoá hiện hành có còn là v3 không>`.
- **Lượt 2** (clip anh tự quay, tiếng Việt): xong 30/11. Hình `luot2\video\visual_render_1080p.v6.mp4`, master `luot2\output\final_master_1080x1920.v2.mp4`; chấm tầng 3 13/15, bám sát 30/34; báo cáo `luot2\BAO_CAO_DONG_GOI.md`.
- **Lượt 3** (Kin "trả tối thiểu thẻ tín dụng", nguồn dọc 1080x1920, quay 30/11): bản giao hiện hành `work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4` (10:42 ngày 01/12, 41 MB). Anh CHƯA duyệt. Bộ kiểm bản v2: nhịp 7/7, mốc chữ 3/4, P2 13/13, P3 31/32, P4 8/8; P3 sau khi sửa nền và chữ 30/32 (Q05, Q24 còn trượt) (:70-76, :90). Nhận xét anh 01/12: "lạm dụng quá nhiều text gạch chân"; tách nền tối bị lem rìa, "dùng portrait, blur background cũng oke", nên dùng `NEN_KIEU=chan_dung`. Bài học lượt 3 chưa vào `SKILL.md` (chờ anh xem).
- **Nhánh nâng cao** và **luồng 3 (Kallaway, lồng ghép)**: trạng thái từng luồng ở `map/cong-cu/dsh-talking-head.md`; mức bàn giao ở `map/phong-ban/ban-do-viec-ban-giao.md`. Không chép lại vào đây để khỏi lệch.

## B. Thay đoạn cuối mục 2 ("Mac CHƯA chạy được bộ kiểm") bằng

**Mac chạy được bộ kiểm.** Đoạn cũ của bản 29/11 sai từ khi Pro cài `~/mth-env` ngày 30/11 (L1 đo lại 01/12).
- Dùng: `source ~/mth-env/env.sh`, rồi `python -X utf8 ...`. Python 3.11.15 trong `~/mth-env/venv`: numpy 2.4.6, av 18.1.1, cv2 5.0.0, mediapipe 1.2.3, imageio_ffmpeg 0.8.1, soundfile 0.14.0, faster_whisper 1.2.1.
- Mô hình chép từ PC, chạy offline: `~/mth-env/models/` (`face_landmarker.task`, `selfie_segmenter.tflite`), whisper large-v3 ở `~/mth-env/hf`, font `~/mth-env/fonts`, nhạc theo `MTH_MUSIC_DIR` và `MTH_NHAC10`.
- `python3` hệ thống KHÔNG có các gói này. Quên `source` thì báo thiếu `av`, `cv2`.
- Dấu vết Windows chỉ là đường dẫn ví dụ trong câu báo lỗi (`common.py`, `p4_common.py`), không phải phụ thuộc. `librosa` không cài, mã không dùng (PRO-TRA-LOI câu 5).
- Thử sơ bộ 01/12 (không phải M4): `check-mth-sync.py` trên master lượt 1 ở `luot1-ban-giao/`: 4/4 PASS, 9 giây, log `work/2026-12-13-thu-ban-giao-minimal/dry-run-0112/sync.log`.
  `source ~/mth-env/env.sh; J="$PWD/skills/minimal-talking-head/luot1-ban-giao"; python -X utf8 skills/minimal-talking-head/checks/check-mth-sync.py --job "$J" --main "$J/output/final_master_1080x1920.v3.mp4" --manifest "$J/work/remotion/scene_manifest.json"`
- Khi import có in `objc: Class AVFFrameReceiver is implemented in both ...` (hai bản libavdevice trong venv, theo thông báo). Cảnh báo, kết quả không đổi.

## C. Thêm vào mục 5 "Bẫy đã gặp" (đánh số tiếp từ 10)

10. **TMPDIR đầy (01/12):** mỗi lần render Remotion tạo `$TMPDIR/remotion-*`; chỉ dọn cuối task thì giữa chừng ổ tụt từ 36 GB xuống 9 GB (16 bundle, 27 GB, đo 11:27). `render/p3l2_render.sh` đã có `cleanup_bundles` (dòng 37-58, xoá bundle do chính bước vừa chạy tạo); script render khác của DSH chưa kiểm (phiếu `C-20261130-02`). Trước mỗi render: `df -g /` và `ls -d "$TMPDIR"/remotion-* | wc -l`; không render song song.
11. **HDR điện thoại:** quay HEVC Main10, HLG, bt2020. ffmpeg Homebrew trên Mac thiếu `zscale` nên không tone-map; dùng `avconvert -p Preset1920x1080`, rồi ffmpeg sang H.264 CRF 14 bt709 CFR 30, tiếng `-c:a copy` (:11).
12. ffmpeg Homebrew thiếu `drawtext` (không có freetype): vẽ nhãn bằng PIL rồi `overlay` (:20).
13. **Thứ tự dựng:** đổi `look.md` mà không chạy lại `build_plan_json` thì màu thành `undefined`; cảnh dùng `alpha(...)` báo lỗi React "reading 'replace'", cảnh dùng `GuText color` lặng lẽ rơi về chữ trắng, vô hình trên nền kem. Đổi `look.md` thì chạy lại `build_plan_json` rồi chép `plan.json` vào `src/<lượt>/` (:30).
14. **Font nét 300:** thư mục `remotion/public/fonts/` của skill chỉ có Be Vietnam Pro 400/600/700/800. Preset "nét 300" vẫn hiện nét 400, có thể là lý do C1 của `check-mth-chu` trượt. Bản Light có ở `~/mth-env/fonts/BeVietnamPro-Light.ttf`; thư mục lượt 3 đã khai nét 300 (`BE_VIET_FILES` thêm 300 ở CUỐI), bản skill chưa (:28, :85; Pro câu 3).
15. **Nguồn dọc, bản phóng 110/120 %:** ghim đầu bằng `BORDER_REPLICATE` kéo giãn mép (bản 110 % ở 93 % khung), bộ kiểm vẫn báo H1 100 % vì chỉ đo vị trí đầu. Đã sửa `p1e_preprocess` 30/11 (kẹp dịch chuyển, thêm `P1E_Z_EYE`). Cách thấy: cột mép giống hệt nhau là vết kéo giãn (:42).
16. **ASR:** prompt làm whisper bịa chữ có trong prompt ("30 triệu" ở 15,24 s), nên prompt chỉ để dò nghĩa, không dùng đặt mép. Cụm dưới 0,5 s whisper bịa câu kết kiểu YouTube ("Hẹn gặp lại các bạn", "Bye!"): đối chiếu bản chép cả file; dùng `p1a_nghe_cum.py`, `p1a_nghe_doan.py` (:45-46).
17. **Đo nhịp trên file cũ:** `nghe-nhip` mặc định đọc mp4, `p1f` dùng mp4 cũ nếu độ dài lệch ≤ 0,5 s, nên nhịp tụt oan từ 7/7 xuống 3/7. Vòng chỉnh luôn `--audio work/.tmp/dialogue_out.wav` và cất mp4 cũ sang `.cu.mp4`. Đường dẫn có dấu cách: bash truyền bằng mảng `"${AU[@]}"` (:51, :57).
18. **Khe nghỉ:** `p1i_n6.py` từng NỚI khe 0,17 lên 0,25 làm p1d chồng đoạn, p1e dừng với "khung nguon khong tien dan"; đã sửa 30/11 (`min(old, max(0.25, ...))`). Còn mở: p1d chưa tự kẹp khe đích vào khoảng lặng có sẵn. `p1i` đo trên transcript của LẦN CẮT TRƯỚC nên cần 2-3 vòng; không xoá `gap_adjust.json` giữa các vòng (:54-55).
19. **JSON:** ghi chú có dấu `"` không thoát làm hỏng file, bước ghép bỏ qua mà không dừng. `json.load` ngay sau khi ghi (:56).
20. **Số và dấu câu:** chữ trên hình theo lời anh NÓI, không theo kịch bản (anh nói "20 đến 30 %", kịch bản ghi 28-30); tính lại số ví dụ. Dấu câu trong `text` theo cách anh nói, không theo ngữ pháp, nếu không N1 báo "thiếu ngắt" oan (:60-61).
21. **P4:** cue `cao-trao` chỉ ở dòng FS2 hoặc dòng ghi "cao trào"/"cán đích"; `vat-bat` chỉ ở FS1-FS4 (A5); nhạc và mỗi SFX phải có dòng trong `SOURCES.md` (A7). Nhạc `nhac10.json` (Kevin MacLeod, CC BY 4.0): ghi nguồn ở mô tả khi đăng (:65-66).
22. **Tách nền (`l3_nen.py`, selfie segmenter):** soi viền phải soi đoạn chuyển động nhanh (tay) ở cỡ thật; khung tĩnh thu nhỏ chưa đủ. Làm mờ cả khung rồi trộn tạo quầng; dùng mờ chuẩn hoá. Kiểu chân dung an toàn hơn kiểu tối điện ảnh khi chỉ có mặt nạ 256x256 (:92-95).
23. **Bộ kiểm xanh vẫn xa tác giả:** 31/32 không đo được footage (nền tối sạch, mờ hậu cảnh, ánh sáng). Cần bước "so cảm giác 6 cặp" (`so6cap.py`) trước khi gửi anh. Phần này là gu: cần Opus hoặc anh, Sonnet không tự quyết (:81, :89).
24. **Token:** lệnh liệt kê thư mục quét cả `THEM\mau\luoi\` (65 ảnh) tốn khoảng 8k token; lọc đúng file trước khi probe (:8).

## D. Thay mục 7 "Việc dở + bước tiếp đề xuất" bằng

### 7. Việc dở + bước tiếp (01/12)
1. **Lượt 3:** anh xem `final_master_1080x1920.v4.mp4`, nhận xét; sau đó đúc bài học vào `SKILL.md` (bản trước giữ hậu tố) và Rule Book bổ sung lượt 3.
2. **Commit skill:** cả skill chưa từng commit (0 file tracked, 205 file chưa theo dõi, 4,3 MB). Chuẩn bị ở `work/2026-12-01-ban-giao-team/commit-skill-chuan-bi.md`. Commit cục bộ; push là R3a.
3. **Bàn giao 15/12:** M2 08/12 Team gửi tối đa 10 câu · M3 11/12 Pro trả lời (5 câu đầu đã trả 01/12) · M4 13/12 Team thử độc lập, chỉ ghi `work/2026-12-13-thu-ban-giao-minimal/` · M5 14/12 vá · M6 15/12 Team soạn diff, anh duyệt.
4. **Nhánh nâng cao, luồng 3:** xem `map/cong-cu/dsh-talking-head.md`.
5. **Còn dở từ bản 29/11:** `check-mth-chu.py` C1 chưa tin được ở chữ dưới 60 px; giảm ồn giọng điện thoại (A/B có anh nghe); kho B-roll chủ đề tài chính Việt; Q24 cần hộp theo từng khung cho nhãn động; Q13 có tính vàng (sát 4,72 %/5 %); **Content ID nhạc 02 Long Bed chưa kiểm, bắt buộc trước khi đăng**; anh chấm 12 cặp (`L\qc\p5_v5\12cap.jpg`) để chốt G4.
6. Bỏ khỏi danh sách: "Lượt 2 chờ clip anh quay" (xong 30/11).

## E. Thêm mục 9 "Lượt 3: file đã đổi" (theo Pro câu 3, đối chiếu `~/claude-bridge/bak/va-skill-0112/`)

`J` = `work/2026-11-30-mth-luot3-kin`.

| Chỗ | File | L1 đã kiểm trên đĩa Mac |
|---|---|---|
| Trong skill, sửa | `scripts/` {`build_plan_json`, `make_p2_table`, `p1e_preprocess`, `p1i_n6`, `p2b_asr_prompt`, `p4c_cues`}.py; `checks/check-mth-p1.py` | Cả 6 script có; bản sao lưu `~/claude-bridge/bak/va-skill-0112/` có |
| Trong skill, mới | `scripts/` {`p1a_nghe_cum`, `p1a_nghe_doan`, `p3_data`}.py | Cả 3 có |
| Trong skill, chưa đúc | `SKILL.md` chưa có bài học lượt 3 | Chờ anh xem v4 |
| Ngoài skill | `~/claude-bridge/luot3/l3_nen.py`, `l3_nen_chay.sh`; `J/remotion/src/luot3/`; `J/pipeline/p1f_map_vi.goc.py`, `p1f_map_vi.dsh.py` | `l3_nen.py` 6957 B, `l3_nen_chay.sh` 969 B; `luot3/` 6 file; `p1f_map_vi*` 3 file |
| Khác bản skill | `J/remotion/src/Root.tsx` (lệch 3 dòng), `J/remotion/src/gu/tokens.ts` (lệch 2 dòng): khai nét 300, bản cũ giữ hậu tố | Khớp lời Pro |
| Giống hệt skill | `J/checks/*.py` (14 file) | `diff -rq` không báo khác biệt |

Bản giao: `J/output/final_master_1080x1920.v4.mp4`. L1 không mở file này (chờ anh xem), nên chưa có sha256.

## F. Ô chờ Pro xác nhận

1. Bản khoá hiện hành lượt 1 (v3 hay mới hơn) và sha256 ở `status.md`. Bản đồ bàn giao từng ghi "bản mới là v5" mà L1 không thấy nguồn trên Mac; có thể v5 là nhãn dây chuyền P3, không phải master.
2. Sha256 và thời điểm khoá của master lượt 3 v4.
3. Gu: 6 file bộ nhớ chỉ ở PC, mục 4 chỉ có tóm tắt. Có cần chép sang Mac (R2) trước M4 không.
4. Dữ liệu lượt 1 chưa chép (`L\raw`, `L\work` 2,5 GB, `L\video`): Mac giữ bộ tối thiểu `luot1-ban-giao/` là đủ cho M4?

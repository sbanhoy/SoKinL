---
name: dsh-talking-head
description: dsh-talking-head (trước đây "Minimal Short-Form Editing Skill") của xưởng anh Long. Nhận clip talking-head NGANG (podcast hoặc anh tự quay bằng điện thoại, tiếng Anh hoặc tiếng Việt), dựng thành video dọc 9:16 (1080×1920) bám sát video tác giả "premium minimal" — ít mà chất, mỗi hiệu ứng có lý do gắn với lời nói. Có 6 điểm dừng chờ anh Long quyết. Dùng khi anh nói "dựng footage", "làm video minimal", "dựng clip này theo Gu", hoặc đưa một clip talking-head kèm chủ đề.
---

# dsh-talking-head — skill dựng talking-head minimal (Gu anh Long) — bản 2 (30/11/2026)

**Tên skill:** `dsh-talking-head` (anh đặt 30/11; tên cũ trong frontmatter `minimal-short-form-editing`). **Thư mục vẫn là `skills/minimal-talking-head/`**: AGENTS.md §16, `map/luat/vung-cam.md`, `.agents/PROTOCOL.md`, ~30 file trong `map/` và `tools/` trỏ tới đường dẫn này. Đổi thư mục là việc của Claude Team khi bàn giao, và anh phải sửa §16 + vùng cấm cùng lúc, nếu không thì vùng cấm mất tác dụng.

**Nhánh** (anh đặt 01/12/2026): **`minimal`** = nhánh gốc, bám video lnF3TUIWkO4; mọi luật trong file này là của nhánh gốc. **`minimal nâng cao`** (mã `minimal-nang-cao`) = bám video thứ hai của cùng tác giả, g9xoKm5DEeU "How to Edit VIRAL Talking Head Videos Using ONLY Claude! (New Minimal Style)" (kênh Joseph | Video Editing, đăng 31/10/2026, ~21 phút). **Từ 16/12 nhánh đã có luật riêng** (học từ sổ 10 video chuẩn Arthur Brooks, anh duyệt): job khai `Nhánh: minimal-nang-cao` ở đầu `planning_document.md` thì đọc `S/skill_knowledge/luat-phong-cach-minimal-nang-cao.md` (bảng «Bản 2» thắng bản 1; nhóm mức tin `mỏng` chỉ là gợi ý) và dựng theo 13 nhóm cảnh trong đó; luật nhánh gốc vẫn áp ở mọi chỗ luật nâng cao không nói tới. Mẫu dựng đã duyệt: `work/2026-12-12-brooks-thu/out/brooks-thu.v6-sfx.mp4` (bộ kiểm `qc/check_brooks_v4.py`, `check_am_thanh.py`). Muốn học thêm video mẫu: `S/skill_knowledge/minimal-nang-cao-hoc-them.md`. Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md`.

**`minimal lồng ghép`** (mã `minimal-long-ghep`, tên tạm; anh chốt hướng 02/12/2026, duyệt luật 03/12/2026) = nhánh gốc + cảnh **FS-T** (đồ hoạ minimal ở trên, thẻ người nói ở đáy) + cắt thẳng A-roll → FS-T. Anh chọn theo từng video ở D1; job khai `Nhánh: minimal-long-ghep` ở đầu `planning_document.md`. Luật riêng (MẶC ĐỊNH, chỉ áp khi job khai nhánh): `S/skill_knowledge/Rule Book - bo sung long-ghep.md`.

Bản 2 gộp 2 lượt chạy thật: lượt 1 (podcast Huberman, anh nghiệm thu 26/11, chấm 19/20, bám sát 97 %) và lượt 2 (clip anh tự quay tiếng Việt, bản thử anh duyệt 30/11, 13/15, 88 %), cùng nhận xét 12 cặp của anh 30/11. Bản 1: `SKILL.v1-truoc-3011.md`.
## Skill con và quy trình (anh Long chốt 16/12/2026)

`minimal-talking-head` = skill sẵn có phong cách Arthur Brooks. Gồm **5 skill con**; chuyển cảnh nằm trong Animation (cùng dòng thời gian Remotion).

**Quy trình:** video đầu vào (có hoặc không kèm yêu cầu) → **Opus** phân tích nội dung, chọn giá trị cho từng skill con theo bảng dưới (ghi lựa chọn + lý do vào `planning_document.md`) → giao thợ làm từng phần → nghiệm thu.

| # | Skill con | Lựa chọn của AI | Nguồn / công cụ | Trạng thái |
|---|---|---|---|---|
| 1 | **Tách lời** | **không có lựa chọn**: luôn chạy skill có sẵn | skill `sokinl-tach-loi` (`skills/sokinl-tach-loi/SKILL.md`, mục «Soát trước khi giao DSH»; `cat_got.py`, `can_moc.py`, `soat_mep.py`). Văn bản chuẩn đầu ra là đầu vào của Animation | đã dùng: Kin 14/12 v18 anh nghe duyệt |
| 2 | **Theme** | chọn bộ preset hợp nội dung trong nhiều lựa chọn (nhánh `minimal` / `minimal nâng cao` / `minimal lồng ghép`, look màu + font, preset chữ); **áp luật chống lối mòn an toàn**: không lấy preset quen tay hay look video trước; **theme hợp thể loại** (L7: giải thích cá nhân ≠ kiểu báo chí), màu từ bộ 43 @hoanganh_thrive (`work/2026-12-06-hoanganh-thrive/PRESETS-v4b.md`) | đoạn «Nhánh» ở trên, `S/skill_knowledge/luat-phong-cach-minimal-nang-cao.md`, `S/remotion/src/gu/README.md` (`useLook()`, `gu/presetChuV2.ts`), `Rule Book - bo sung luot2.md`, `S/skill_knowledge/nhan-xet-tham-my-anh-long.md` L7, kho mẫu `S/bang-gu/`. Anh vẫn chốt ở D1 | đã dùng |
| 3 | **Thumbnail + intro** | **làm cho mọi video, kể cả bản training** (anh Long 17/12: «làm mới có kinh nghiệm»). Opus thiết kế, Gem tạo hình, chữ/logo ghép bằng code. Gồm thumbnail, intro thương hiệu SoKinL (cố định) và intro từng video (câu sốc nhất kéo lên đầu) | skill `sokinl-thumbnail-intro` (`skills/sokinl-thumbnail-intro/SKILL.md`); Gem `.agents/inbox/gem/` | mới tạo 17/12, chưa chạy video nào |
| 4 | **SFX + nhạc nền** | đọc nội dung → quyết định nhạc nền hợp thế nào rồi sinh nhạc, 2 lựa chọn: **ACE-Step** hoặc **Google music (Flow)**; SFX theo nghĩa từng cảnh, có khoảng lặng chủ ý; **áp luật chống lối mòn an toàn** (luật L6) | `S/scripts/p4_sfx.py` → `p4c_cues.py` → `p4d_master.py`; luật L6 `S/skill_knowledge/nhan-xet-tham-my-anh-long.md`; bộ kiểm `work/2026-12-12-brooks-thu/qc/check_am_thanh.py`. Reel tác giả đã có nhạc thì chỉ SFX | SFX đã dùng (Brooks v6-sfx); sinh nhạc ACE-Step / Google music chưa nối vào quy trình |
| 5 | **Animation** | từ văn bản chuẩn (skill 1), phân tích video cần hiển thị gì ở từng câu → chọn công cụ. **Remotion là khung duy nhất**; HyperFrames, Three.js, Blender, kiểu Kallaway, B-roll (footage, Flow/Veo) chỉ là phần bổ trợ, xuất clip/ảnh rồi đưa vào Remotion. **Nên cắt giảm A-roll để chèn nhiều hiệu ứng** | xem chi tiết dòng dưới | Remotion đã dùng (Brooks v6) |

Chi tiết công cụ Animation:
- **Remotion**: `S/remotion/` + skill `remotion-video-creation` (đường chính). **HyperFrames**: `npx hyperframes`, mẫu dùng ở skill `explainer-ai-for-business-music`. **Three.js**: skill `threejs-webgl`. **Blender**: chưa có trong xưởng. **Kallaway** (tỉ lệ cảnh, B-roll tách riêng): `map/cong-cu/dsh-talking-head.md` luồng 3. Luật chung: `S/skill_knowledge/17 hieu ung B-roll.md` (sàn ≥ 1 hiệu ứng / cảnh, luật chống AI hallmark), mẫu `Inspiration Guide/`, `Breakdowns/`; nhánh nâng cao: 13 nhóm cảnh. **Phân vai (anh chốt 18/12): A-roll dùng 17 hiệu ứng; B-roll/FS vẽ bằng mã dùng kit cứng 7 style @bylucus** (anh gửi 18/12, «quá đẹp»; luật sàn chống AI không áp lên kit): map, listing tách lớp, trước/sau, globe, teardown 3D, blueprint, HUD; brief chất lượng B1–B6 (chiều sâu, nhiều lớp, overshoot, nhãn số + mono, không khung đứng yên, đọc < 3 s): `S/skill_knowledge/animation-bylucus-7-style.md`, code `S/remotion/src/bylucus/` (đã có `bylucus-globe`). Chuyển cảnh: hiện chỉ có luật trần (≤ 2 chuyển cảnh hiệu ứng / video, cấm template 3D), chưa có luật riêng.

**Công tắc kiểu video (anh Long chốt 16/12):** Opus ghi vào `planning_document.md` dòng `Kiểu video: diễn giải` (mặc định, như Brooks) hoặc `Kiểu video: giải thích` (cần show nhiều hình thật) + lý do. Giải thích thì khai thêm `Câu cần hình thật: N/M` (đếm câu nhắc vật / nơi / thao tác cụ thể người xem cần thấy), phải ≥ 1/3; không đạt thì giữ diễn giải, không chọn giải thích để né luật.

**Mục đích video (anh Long 17/12):** cùng chỗ, ghi `Mục đích: đăng` hoặc `Mục đích: training (lý do)`. Lời dặn nội bộ (anh nói với đội AI) = training: vẫn làm trọn video hoàn chỉnh (dựng, nghiệm thu, thumbnail, caption), chỉ không xếp lịch đăng. Luật L8 trong `skill_knowledge/nhan-xet-tham-my-anh-long.md`. Theme đã được anh khen: `assets/reusable/theme/` (ứng viên, không phải mặc định).

| Kiểu | A-roll | B-roll + ảnh | Toàn màn hình |
|---|---|---|---|
| Diễn giải (mặc định) | 50–62 % (≥ 45) | 20–36 % | 12–22 % |
| Giải thích | 35–50 % | 30–45 % | 15–25 % |

Bộ kiểm: `check-mth-p2.py --kieu auto` (mặc định, đọc dòng `Kiểu video:`), K4 in rõ kiểu đang áp. Đã chạy lại trên 4 video cũ: kết quả K4 kiểu mặc định giống hệt bản trước.

Ký hiệu: `S` = Mac `$WS/skills/minimal-talking-head` · `J` = thư mục việc của video (PC `E:\AI\Claude\jobs\<ngày>-<tên>\<lượt>`).

## 0. Đọc trước khi làm (theo thứ tự; file sau thắng file trước khi mâu thuẫn)
| File | Dùng để |
|---|---|
| `S/skill_knowledge/Rule Book.md` | Bộ luật gốc. Mục 3 (từng loại cảnh) + 5.2 (bảng quyết định câu nói → cảnh) khi viết kế hoạch; mục 8 (checklist Q01–Q34) khi QA. File lớn: chỉ mở mục cần. |
| `S/skill_knowledge/Rule Book - bo sung luot1.md` | 24 luật sau lượt 1 (nền theo từng clip tác giả, kem/vàng, hơi thở, nhạc 18 dB, B-roll…). |
| `S/skill_knowledge/Rule Book - bo sung luot2.md` | 25 luật sau lượt 2 + lời anh 30/11 + lần DSH thử (**preset chữ v2**, B-roll = người làm đúng việc, footage điện thoại, cắt tiếng tự động, LookProvider, V05 thắng F09). |
| `S/skill_knowledge/17 hieu ung B-roll.md` | 17 hiệu ứng B-roll anh gửi 07/12 + ảnh tham chiếu 17 ô + bài học từ repo hallmark (luật sàn chống AI, 3 hướng, tự chấm 6 trục) + mốc âm Chart Grow v3. |
| `S/skill_knowledge/nhan-xet-tham-my-anh-long.md` | **Đọc trước khi viết lời, chọn nhạc, vẽ B-roll, lấy màu.** 10 nhận xét thẩm mỹ anh Long 06–08/12 (skill gu đã bỏ 09/12, luật thẩm mỹ nằm ở đây): bảng đối chiếu + 5 luật mới L1–L5 có phép thử (B-roll viết riêng, văn nói đủ chủ vị, nhạc ACE-Step, chuẩn Arthur Brooks, mã màu theo nhãn in). |
| `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/` | Gói training DSH cho chuyển động + B-roll (01/12): 13 luật máy (`02-luat-cho-dsh.md`), bộ đo `scripts/kiem_video.sh`, giáo trình B0-BK, vòng tự duyệt bằng MiniMax M3 (`scripts/tu_duyet_m3.mjs`). Quyết định đã được anh duyệt; luật chưa chép vào skill. |
| `S/skill_knowledge/luat-phong-cach-minimal-nang-cao.md` | Chỉ khi job khai nhánh `minimal-nang-cao`: luật 13 nhóm cảnh (nhịp 1,2–2,2 s/cảnh, a-roll 44–61 %, ≤ 1 chuỗi b-roll nhanh, font/vị trí chữ/màu từng nhóm, mức tin), cổng chọn video mẫu. Thắng Rule Book ở phần nhóm cảnh, không thắng `CỨNG` và lời anh. |
| `S/skill_knowledge/minimal-nang-cao-hoc-them.md` | Quy trình học thêm video mẫu (DSH phân tích theo hướng dẫn 3.5.2 → Opus soi cờ → `nap_so.py` → cập nhật luật). |
| `S/skill_knowledge/Rule Book - bo sung long-ghep.md` | Chỉ khi job khai nhánh `minimal-long-ghep` (anh duyệt 03/12/2026; bộ kiểm `S/checks/check-mth-long-ghep.py`): cảnh FS-T (mã FS1-FS4 + `thẻ người nói` ở Bố cục), cắt thẳng, nhịp bóng bàn, đích tỉ lệ riêng thay K4/Q14 (K4/Q14 giữ nguyên số). Thắng `MẶC ĐỊNH` của nhánh gốc; không thắng `CỨNG`; không đổi ngưỡng bộ kiểm (§1.9). |
| `S/skill_knowledge/kallaway/` | Kịch bản (trước khi quay, mọi nhánh): `BANG-KIEM-KICH-BAN.md` 19 mục có/không rút từ `CONG-THUC-KALLAWAY.md` (20 reel Kallaway; học công thức, không bắt chước từng li; anh duyệt 05/12/2026). Là gợi ý chấm kịch bản, không phải cổng bộ kiểm. |
| `S/remotion/src/kitlg/README.md` | Nhánh `minimal-long-ghep`: 6 component đồ hoạ FS-T tái dùng từ bài thử 2 v3 (`calendar-ticks`, `statement-count`, `card-tap-pos`, `odometer-range`, `bar-compare`, `card-cut`), khai bằng JSON, schema báo lỗi tiếng Việt; demo `kitlg-demo`. Cảnh mới ngoài 6 loại: Opus dựng (luật Opus thẩm mỹ, DSH cơ khí). |
| `S/skill_knowledge/Lookbook/palette_and_fonts.md` | 5 bước lấy bảng màu, cặp font, bảng cỡ chữ. |
| `S/skill_knowledge/Inspiration Guide/`, `Breakdowns/` | Ảnh tĩnh + dải khung + ghi chú ~240 animation mẫu theo mã cảnh. Mở tối đa 3 mẫu mỗi cảnh. |
| `S/remotion/src/gu/README.md` | gu-kit Remotion: mọi chữ qua `<GuText>`, màu qua `useLook()`, preset chữ `gu/presetChuV2.ts`. |
| `S/scripts/README.md` | Lệnh chạy từng bước P1–P4 (`MTH_JOB`), file riêng mỗi video phải tạo. |
| `S/HANDOFF.md` | Trạng thái, bẫy đã gặp, file nằm đâu. |

**Thứ tự ưu tiên:** lời anh Long > bổ sung long-ghep (chỉ khi job khai nhánh, không thắng `CỨNG` của Rule Book.md) > bổ sung lượt 2 > bổ sung lượt 1 > luật `CỨNG` > `MẶC ĐỊNH` > `TUỲ CHỌN`; luật không gắn mức trong hai file bổ sung tính là `MẶC ĐỊNH`.
**Luật gốc:** bám video tác giả. Mỗi cảnh không phải `BODY` phải ghi được 1 câu lý do gắn với lời nói. Không có lý do → `BODY`.

## 1. Luật của xưởng (đứng trên mọi thông số)
1. **Không tự đăng, không gửi ai.** Sản phẩm cuối là MP4 + báo cáo; anh xem, nghe, rồi tự đăng.
2. **Tiếng (anh nghe và duyệt 26/11):** không tăng tốc giọng; **giữ hơi thở** trong khoảng nghỉ; **nhạc ~18 dB dưới giọng, đều**; SFX nghe được trên loa điện thoại; **SFX theo nghĩa từng cảnh, không bộ mặc định: luật L6 ở `skill_knowledge/nhan-xet-tham-my-anh-long.md`** (anh 15/12).
3. **Một miền ngôn ngữ mỗi video**; chữ trên màn hình theo đúng từ anh nói.
4. **Asset chỉ lấy nguồn license rõ**; mỗi asset 1 dòng `J/SOURCES.md` (file · URL · license · tác giả · ngày). Content ID nhạc phải kiểm trước khi đăng.
5. Logo/ảnh chụp thật của sản phẩm đang nói tới: được dùng (nguyên bản, ghi ngày chụp). **Không dựng giả giao diện app/ngân hàng thật.** Số trên hình phải là số anh nói (ghi "ví dụ minh hoạ" khi là ví dụ).
6. Không chép nhận diện kênh nguồn (tên kênh, thẻ "Comment…", thẻ kết, logo).
7. **Mac:** claim `skills/minimal-talking-head` trước khi ghi (`DSH_SESSION_ID` ≤ 24 ký tự, cùng mã cho claim + release); **một render mỗi lúc** (khoá `/tmp/mth-render.lock`); render có phiên bản `<tên>.vN.mp4`, giữ bản cũ.
8. **Không xoá file** (bản cũ giữ bằng hậu tố). Không tiêu credit trả phí khi chưa duyệt. Lỗi → dừng, ghi log, báo; không thử lại quá 2 lần.
9. **Không sửa ngưỡng bộ kiểm để cho qua.** Bộ kiểm làm ngược ý anh thì sửa bộ kiểm có lý do + ca thử ngược, ghi vào status.
10. **Chỉ báo "xong" khi có bằng chứng:** MP4 + kết quả bộ kiểm + lưới khung **đã được điều phối soi bằng mắt**. Chưa kiểm thì ghi "chưa nghiệm thu".

## 2. Ai làm bước nào (đo ở lượt 1–2)
| Bước | Việc | Model tối thiểu | Ai soi |
|---|---|---|---|
| Chọn lời | đọc bản chép lời dài, chọn đoạn giữ (`keep_*.json`), ghép ý | **mạnh** (Opus/Fable) | anh duyệt kịch bản gọn |
| Luật nhịp | `work/p1/nhip_*.json`: chỗ có khe thật + loại (S/C/P) | **điều phối** (không phải người dựng) | — |
| P1 máy | `p1b → p1c → p1d_auto ↔ p1i → p1e → p1f`, mốc chữ, nghe-nhịp | Sonnet / DSH (chạy lệnh theo README) | điều phối đọc số + soi lưới khung |
| D1 look + preset | màu, font, preset chữ | mạnh đề xuất | **anh chọn** |
| P2 bảng cảnh | 1 dòng / cảnh theo Rule Book 5.2 | Sonnet, đề hẹp | điều phối soát số, anh D2 |
| Thiết kế FS | mỗi cảnh toàn màn hình: vật/đồ hoạ nói đúng nghĩa + chiều sâu | **mạnh** đề xuất (DSH làm thẻ chữ phẳng → 2/5) | điều phối + anh D2 |
| P3 mã Remotion | cảnh theo `plan.json` + gu-kit | Sonnet / DSH, đề hẹp | **điều phối soi lưới (bắt buộc)** |
| P4 tiếng | `p4a → p4_sfx → p4c → p4d` | Sonnet / DSH | **anh nghe** |
| P5 chấm | 12 cặp, % bám sát | Sonnet **khác người dựng** | anh chấm cuối |
| Render, ffmpeg, bộ kiểm | script | không cần model | — |
Bằng chứng: lượt 2 giao 5 agent Sonnet tốn ~16–18 % hạn mức tuần Pro (lượt 1 toàn Opus ~40 %). Model rẻ **tối ưu theo bộ kiểm** (lượt 2: phóng khung cắt đỉnh đầu, rút khe nghỉ còn 0,09 s mà máy vẫn xanh) → bước soi lưới không giao được. Haiku chưa giao được (bước nào cũng đọc mã dài hoặc nhìn ảnh). **DSH (DeepSeek Flash), thử 30/11:** đọc SKILL.md + gu-kit rồi viết mã 1 khối chữ preset v2 trong 10,6 phút, dịch được ngay, đúng luật, tự chỉ ra 5 chỗ tài liệu thiếu → giao được P3 mã cảnh hẹp. **DSH dựng TRỌN BỘ footage thẻ, 30/11** (P1→P4 + 2 vòng sửa, ~5 giờ máy, 0 credit; job Mac `work/2026-11-30-dsh-talking-head-the/`, chấm PC `jobs\2026-11-30-dsh-talking-head-the\RESULT.md`): chạy hết quy trình, P2–P4 nhanh (10–44 phút/pha), chọn lời tốt, tự tìm 6 lỗi gói skill — nhưng chấm độc lập **tầng 3 9/15** (lượt 2: 13/15), bám sát 81,3 % (lượt 2: 93,8 %; cùng cách bỏ N/A): FS thẻ chữ phẳng, chữ đè cằm, nhịp còn ngập ngừng, rơi chú thích + thẻ trống mà bộ kiểm không bắt → DSH hợp phần MÁY; chọn lời, luật nhịp, thiết kế FS, soi lưới vẫn cần model mạnh. **Anh so mù 30/11: lượt 2 = 3/10, DSH = 3/10** (nội dung 4 và 3/10; cảnh vẽ bằng mã "thô" ở cả hai; chữ lượt 2 đẹp hơn, nét thanh + gạch chân của DSH đáng phối; "Đúng là quá cần 1 cái não của opus 5.5") → điểm agent chấm (13/15 "đạt") chỉ là sàn kỹ thuật, không phải gu anh. Tới 15/12 DSH chỉ ĐỌC thư mục skill (AGENTS.md §16): DSH viết vào `.agents/runs/<id>/`, Claude Pro chép vào + dựng + chấm.

## 3. Cây thư mục
```
S/ (Mac, repo xưởng)
├── SKILL.md · HANDOFF.md
├── skill_knowledge/  Rule Book.md + 2 file bổ sung + bổ sung long-ghep (chỉ khi khai nhánh) · Lookbook/ · Inspiration Guide/ · Breakdowns/ · kallaway/ (công thức + bảng kiểm kịch bản)
├── scripts/          P1–P4 (Python; Mac: `source ~/mth-env/env.sh` — venv 3.11 + model offline; PC: venv .vfx-pc; chọn bằng `MTH_VFX`; README.md)
├── checks/           bộ kiểm check-mth-*.py, nghe-nhip.py, check-mth-chu.py
├── render/           mẫu script render Remotion trên Mac
└── remotion/         src/gu (gu-kit), src/luot1, src/luot2 (video đã làm = mẫu), src/thu (dựng thử), src/kitlg (component FS-T dùng lại, 05/12)
J/ (mỗi video)
├── status.md · raw/raw_clip.mp4 · SOURCES.md · RESULT.md
├── work/  transcript_ms.json · p1/keep_*.json · p1/nhip_*.json · .tmp/ · preprocessed_9x16{,_z110,_z120}.mp4
│          look.md · planning_document.md · p3/plan.json · remotion/scene_manifest.json · audio/ · sfx_cues.json
├── video/visual_render_1080p.vN{,.bare}.mp4 · output/final_master_1080x1920.vN.mp4 · qc/ · logs/
```
Mac **chưa chạy được bộ kiểm Python** (thiếu av, cv2, mediapipe…): chạy trên PC, hoặc dựng venv riêng `S/.venv-check` (HANDOFF §2).

## 4. Sáu điểm dừng chờ anh Long
| # | Ở pha | Anh quyết gì | Em đưa anh |
|---|---|---|---|
| D1 | P2 đầu | màu (4 token + màu phụ), font, preset chữ | 2–3 khung mẫu trên khung thật + bảng mẫu chữ đủ dấu |
| D2 | P2 cuối | duyệt từng ô cảnh | `planning_document.md` |
| D3 | P3 đầu | danh sách asset | bảng: ảnh nhỏ · cảnh · nguồn · license |
| D4 | P3 đầu | mẫu chữ trên 3 cảnh thật | 3 khung tĩnh (hook, 1 BODY, 1 toàn màn hình) |
| D5 | P3 cuối | khoá hình | bản hình + lưới khung + kết quả bộ kiểm + bảng lệch có lý do |
| D6 | P4 | nhạc + tiếng | bản xem nhanh 720p + số đo; anh nghe |
Mỗi điểm dừng: ghi `status.md` "chờ anh", hỏi ≤ 3 câu kèm phương án mặc định, rồi DỪNG. Anh nói "làm nhanh" hoặc giao toàn quyền thì gộp D3 + D4 vào D2 (D1, D5, D6 vẫn cần anh).

---
## P1 — Tiếng + cắt + khung 9:16
1. **Chép lời:** `p2a_asr_vi.py` (whisper large-v3) → `p2b_asr_prompt.py` (có prompt từ vựng: tên riêng, số). Soát tay tên riêng, số, thuật ngữ.
2. **Chọn lời** (model mạnh): bản quay dài → danh sách đoạn giữ `work/p1/keep_<lượt>.json` (mẫu: lượt 2, 25 đoạn) + chữ đã soát. Đích 35–60 s (tiếng Việt, ví dụ dài: tới ~100 s nếu anh đồng ý). Bỏ ý nào → anh duyệt.
   - Dạng file: `{"_note": "...", "pieces": [{"id": "H", "src": 5.88, "end": 12.40, "vi": "<chữ đã soát, có dấu câu đủ: chấm hết câu, phẩy>", "text": "<chữ whisper>", "cat_giua": true?}]}` (giây trên raw).
   - **Mép đầu/cuối mảnh đo bằng NĂNG LƯỢNG tiếng trong raw** (vào tiếng − ~0,1 s), không lấy `t0` whisper: whisper large-v3 lệch 1–4 s ở chữ đầu file/đầu đảo (đo 30/11; bài thử DSH mở video bằng 1,2 s lặng vì vậy).
   - **Luật nhịp `work/p1/nhip_<lượt>.json` do ĐIỀU PHỐI viết, người dựng không sửa** (người viết = người bị chấm thì N2 vô nghĩa). Chỉ khai chỗ nguồn có **khe thật ≥ 120 ms** (hết câu, chuyển ý, phẩy có ngừng); phẩy ngữ pháp mà anh nói liền thì KHÔNG khai — không chèn lặng vào giữa tiếng (bài thử DSH 30/11: khai 17 phẩy, 12 chỗ khe 0–45 ms → N2 trượt oan). Mẫu: lượt 2 = 9 chỗ "S" 600–800 ms. p1i nhắm dải chặt (không dựa dung sai: p1i đo `dialogue_out.wav`, bộ kiểm đo mp4 lệch ~5 ms) và nhớ lịch sử khe (`.tmp/gap_hist.json`, xoá cùng `gap_adjust.json` khi bắt đầu lượt mới). p1d cắt giữa tiếng chỉ dời điểm cắt về phía phần BỎ (≤ 30 ms phía chữ giữ). Soát mép trước khi giao: `sokinl-tach-loi` mục «Soát trước khi giao DSH». Chỗ người nói kéo hơi / thở KHÔNG THANH trong khe (nguồn trên ngưỡng nghỉ) thì khai `"hoi": true`: hơi đó tính là nghỉ, giữ tiếng tự nhiên, không thay nền phòng (anh Long chọn 16/12, «là... | Tụi» Kin 14/12: không khai thì đo kẹt 190 ms dù khe 0,5 hay 0,85 s).
3. **Máy:** `p1b_silence.py` → `p1c_face.py` → **`p1d_auto.py`** (cắt theo đảo tiếng; khoảng nghỉ 0,30 / 0,52 / 0,70 s; giữ hơi thở) ↔ vòng chỉnh `p1i_n6.py` (`gap_adjust.json`; **không chạy p1d_auto một mình**) → `p1e_preprocess.py` (khung cao trọn, bản 100/110/120 %) → `p1f_map_vi.py` (mốc từ theo bản cắt).
4. **Khung:** tâm đầu X 0,46–0,52; không phóng cắt đỉnh đầu; cảnh cận chữ nằm dưới cằm (Y 78–86 % là lệch chấp nhận) — **mép TRÊN khối chữ cách cằm ≥ 40 px ở mọi khung** (đo `face_track.json`; Q23). Đặt tâm chữ "sát dưới cằm" (bài thử DSH: tâm 71 %, cằm 70 %) = chữ đè cằm 502/538 khung. Cửa sổ/nền sáng hơn da mặt → **bắt buộc** hạ sáng (`dimwin.py`; Q32 — bài thử DSH bỏ bước này: tường sáng hơn mặt 528/538 khung).
   - **Lớp tối đáy không được chạm cằm (anh Long 07/12/2026, Kin 2 v5, nguyên văn: «lớp phủ mờ bên dưới cảm giác nó sát càm của anh : giải pháp … giảm chiều cao độ phủ mờ hoặc là định vị lại gương mặt nhô cao hơn khung hình»).** Làm cả hai, theo thứ tự: (1) **đặt mặt cao lên** ở bước khung (p1e: dời khung cắt / phóng nhẹ) sao cho **cằm ≤ Y 64 %** (Kin 2 v5: cằm Y 70–72 %, mốc 152 MediaPipe); không được cắt đỉnh đầu; (2) **chuyển sắc đáy bắt đầu ≥ cằm + 40 px** và lên đủ đậm trong dải chữ bằng `span` ngắn (160–240 px) thay vì bắt đầu cố định ở Y 50 % (Kin 2: `GRAD.top = Y(0.5)`, span 480 → lớp tối đã 66 % ngay ở cằm). Chữ trắng vẫn cần ≥ 7:1 (Q24): đạt bằng lớp tối đậm DƯỚI cằm, không phải phủ lên cằm. Cổng máy: `check-mth-fst.py` K4 (alpha lớp tối ở 20 hàng ngay trên cằm ≤ 12 %, ≥ 90 % mẫu A-roll); v5 trượt 47/47 mẫu, trung vị 0,66.
5. **Kiểm:** `check-mth-p1.py --job J` (footage máy thấp: `--cam-info "<lý do>" --mat-info "<lý do>"`), **`check-mth-moc-chu.py --job J`** (mốc chữ theo năng lượng tiếng, 4/4: tiếng đầu ≤ 0,30 s, chữ nằm trên tiếng — chữ lên hình P3 theo mốc này; whisper không dùng làm thước được), `nghe-nhip.py --job J --luat work/p1/nhip_<lượt>.json`, `check-mth-sync.py` (đọc `start_time` hai luồng — bẫy lệch 2,53 s lượt 1). Điều phối soi lưới khung 2 hình/giây + nghe số khoảng nghỉ.
6. **Nghe lại bản đã cắt (anh Long 06/12, bắt buộc trước khi gửi anh):** (a) **rơi lời**: mọi đảo tiếng ≥ 0,25 s chạm mép NHÁP mà mép mới không phủ = lỗi (mẫu `work/2026-12-06-kin-tap2-dung/qc/kiem_cat.py`; Kin tập 2 rơi 4 chỗ, anh phải tự nghe ra); (b) **lấy lại lời**: chép bản nối theo từng mảnh (cửa sổ ≥ 6 s, không chép mẩu ngắn), bảng `lời duyệt | lời nghe được`; chữ thiếu/thừa thì đo đảo tiếng ở raw, KHÔNG đổ cho "whisper trễ nhịp" khi chưa đo. Gửi anh mẫu đã chuẩn hoá −14 LUFS (footage gốc ≈ −40, nghe không ra).
   - **(c) hụt chữ (anh 06/12 «hơi hơi hụt chữ»):** mép không liền raw phải lặng hai phía (30 ms trong + 80 ms ngoài ≤ −50 dBFS); đệm ra = tới khi RMS ≤ −55 dBFS liền 50 ms + 0,08 s (≥ 0,20 s sau đảo cuối), đệm vào ≥ 0,15 s; mép cắt giữa câu (bỏ chữ lặp/vấp) đặt ở **đáy thung lũng** ±0,12 s, fade 20 ms (mép thường 12 ms). (d) **đảo tiếng sát mép (≤ 0,45 s) mà không mảnh nào phủ** = nghi rơi chữ do mép NHÁP: nghe từng chỗ (whisper cửa sổ ±4 s trên raw có mốc từ) — Kin 2 bắt thêm 5 chữ cuối câu; chỗ bỏ có chủ ý ghi `bo_co_y`. Mẫu: `work/2026-12-06-kin-tap2-dung/qc/kiem_cat.py` + task `.agents/tasks/kin2-p2b-mep-em.md` (DSH nới mép + NGHE-LAI.md, Opus nghe lại 11 cửa sổ < 85 %).
**Xong khi:** `preprocessed_9x16.mp4` + `transcript_ms.json` + bộ kiểm + lưới đã soi. Ghi `status.md`.

## P2 — Look + bản kế hoạch (D1, D2)
1. **Look (D1):** đo cảnh toàn màn hình của CHÍNH video tác giả tương ứng rồi theo (lượt 1–2: **nền kem sáng + cụm nhấn vàng chuyển sắc**, không phải nền tối mặc định). 4 token + màu phụ L12 ghi `work/look.md`. Font: tiếng Anh Urbanist; **tiếng Việt Be Vietnam Pro** (Urbanist thiếu 70 ký tự Việt). **Preset chữ v2** (`PRESET_CHU_V2`): dẫn nét 300, cận 70 px, trung 52 px, mỗi từ nhoè 14 px → 0 trong 220 ms. DỪNG D1.
2. **Bản kế hoạch:** chia câu thành dòng (0,5–4 s), mỗi dòng 1 ô: mã cảnh · chữ nguyên văn (cụm nhấn `**…**`, ngắt dòng ` / ` theo tác giả, không để 1 chữ cái đứng lẻ) · bố cục · chuyển động · asset · lý do · id mẫu · ô duyệt. Mẫu sinh bảng: `scripts/make_p2_table.py` (sửa `rows_<lượt>.py` + `head_<lượt>.md` cho video mới).
3. **Chọn cảnh:** thuật ngữ mới → toàn màn hình; số → FS số; từ khoá là trạng thái/hành động của người → B-roll **người thật làm đúng việc đó**; còn lại `BODY`. 1–2 mô-típ lặp ≥ 3 lần; cảnh cuối khép vòng với hook; thẻ kết CTA của anh 2–3 s. **FS không phải thẻ chữ:** mỗi FS có 1 vật/đồ hoạ nói đúng nghĩa (sao kê minh hoạ, 3 thẻ classic/gold/platinum, thanh nợ…) + chiều sâu như tác giả (quầng, bóng, vòng cung trang trí); số + 1 hộp vàng trên thẻ kem phẳng = Q27 trượt, "Toàn màn hình" 2/5 (bài thử DSH 30/11; lượt 2 có vật → 4/5). **Hiệu ứng bắt buộc (anh Long 07/12):** mỗi FS, FS-T và B-roll vẽ bằng mã phải mang ít nhất 1 trong 17 hiệu ứng ở `S/skill_knowledge/17 hieu ung B-roll.md` (kèm ảnh tham chiếu). **B-roll vẫn tách riêng theo cấu trúc minimal + Kallaway** (FS toàn màn hình, FS-T: đồ hoạ nửa trên + thẻ người nói dưới); hiệu ứng nằm **trong khung B-roll đó**, không đưa đồ hoạ ra sau lưng người ở A-roll (anh Long chốt 07/12). Áp luật sàn chống AI rút từ repo hallmark: không biểu đồ 3D, bóng hay chuyển sắc; không nhãn in hoa giãn cách; không lấy «nền đen + một màu neon» làm mặc định; mỗi vật chỉ một lần settle. Thẻ phẳng kèm số đếm chỉ được anh xếp «tạm ổn, chưa đẳng cấp»; mẫu Chart Grow cột 3D v3 bị anh xếp «còn rất AI» và nay là mốc âm. Ghi tên hiệu ứng vào cột `hieu_ung` của shotlist.
   - **Nhánh `minimal-long-ghep`:** cảnh đồ hoạ > 3 s dùng **FS-T** (mã FS1-FS4 theo đồ hoạ + từ khoá `thẻ người nói` ở Bố cục, không tạo mã mới); ở bước 4, K4 trượt là đã biết, cổng tỉ lệ thay ở file bổ sung long-ghep mục D.
4. **Tự kiểm** (`check-mth-p2.py --job J --sau-d2`): tỉ lệ A-roll 50–62 / B-roll+ảnh 20–36 / toàn màn hình 12–22 %, khối ≤ 6 từ (≤ 7 tiếng Việt), ≤ 1 cụm nhấn ≤ 3 từ, ≤ 2 chuyển cảnh hiệu ứng, ≤ 2 chữ sau chủ thể, mọi số có nguồn. DỪNG D2.
5. `scripts/build_plan_json.py --job J` → `work/p3/plan.json` (đo bề ngang chữ bằng font thật) → chép sang Mac `S/remotion/src/<lượt>/plan.json`. **Bẫy (bài thử DSH 30/11):** script chỉ đọc cột **Chữ**; chữ ghi ở cột Bố cục (chú thích "*tuỳ ngân hàng…", "ví dụ minh hoạ") **bị bỏ** → không lên hình mà không bộ kiểm nào báo. Chú thích bắt buộc (BRIEF/SOURCES) phải kiểm có trong `plan.json` (`grep`) trước P3.

## P3 — Dựng hình (D3, D4, D5)
1. **Asset (D3):** clip ≥ 1080p, license rõ, không watermark. B-roll: **nhận ra hành động trong 1 giây**, có người khi từ khoá là việc của người; cận chi tiết chỉ là cảnh chèn; không chọn clip gần giống asset tác giả. Grade nâu ấm sáng TB 45–120 (đổi 01/12/2026, anh duyệt; chuẩn đo 71–89). Mỗi B-roll 1 đồ hoạ chỉ dẫn có nghĩa, không lặp 1 kiểu > 2 cảnh.
   **Nguồn B-roll, chọn theo từng cảnh (anh Long chốt 07/12/2026), ghi nguồn vào shotlist + `assets.md`:**
   - **`claude-ve`**: Claude viết mã riêng cho cảnh (Remotion/SVG/canvas, theo gu-kit). Hợp với vật, sơ đồ, số, thứ không cần người thật. Không dùng thẻ phẳng hay `/ds-tao-anh` kiểu an toàn.
   - **`gemini-flow`**: Claude viết prompt, Gemini trên Google Flow sinh ảnh rồi (nếu cần) video, theo skill `ds-flow-video` (`gflow`, luôn `--project f2af83ba-521f-4309-b7d2-19181aa7203e` = project `Long-Sokinl`, mỗi việc 1 thư mục; lệnh tiêu credit (`video *`, `upscale 4k`) bắt buộc bọc cổng `.agents/budget/gflow_gate.py`; quy trình + số đo ở `map/cong-cu/anh-va-veo.md`). Hợp với cảnh người làm đúng việc mà không có footage. Ảnh tĩnh duyệt trước, 1 clip hero rồi mới chạy loạt, ước credit trước. Ảnh Flow có dấu ✦ ở góc: cắt khung hoặc che trước khi dựng; ghi nhãn nội dung AI. Chữ, số, logo không để AI vẽ, thêm sau bằng GuText. Vẫn qua đủ luật asset ở trên (1080p, grade, nhận ra trong 1 s).
2. **Mã:** `S/remotion/src/<lượt>/Main.tsx` (+ file cảnh riêng), chỉ dùng gu-kit: chữ qua `<GuText>`/`SpeechStack` với tham số `PRESET_CHU_V2` (cách truyền ghi ở đầu `gu/presetChuV2.ts`); bọc cảnh trong `<LookProvider look={makeLook(...)}>` (thiếu thì màu rơi về cam, không báo lỗi); màu qua `useLook()`; font qua `setVideoFont` nếu tiếng Việt. Không mã màu rời, không chữ ngoài GuText. Cụm nhấn quá 864 px ở 96 px → tách 2 dòng. Mẫu: `src/luot1/`, `src/luot2/` (video đủ), `src/thu/Cap6Thu.tsx`, `src/thu/DshCap12.tsx` (1 khối chữ preset v2).
   - **FS số:** số/vật vào **400–600 ms sau đầu cảnh**, KHÔNG chờ lúc lời đọc tới số (bài thử DSH 30/11: gắn số theo mốc từ → thẻ kem trống 2–3 s, hộp vàng cỡ cả số mà chỉ hiện "ngày"). Hộp nhấn nằm trọn trong thẻ, cách mép ≥ 24 px; chú thích (*) hiện cùng lúc với số và đứng yên tới hết cảnh (không nhoè theo từng từ).
   - **Gắn vật theo mốc từ thì phải dựng giàn trước (anh 07/12, Kin 2 v5; luật 14b file bổ sung long-ghep, áp cả FS không thẻ):** từ +0,6 s tới hết cảnh luôn có vật trọn nghĩa; không để 1 mảnh (số trần, nửa phép tính) đứng một mình chờ lời > 2,5 s. Kin 2 vi phạm 2 chỗ chính Opus tự viết: `ChuyenDan` (biên lai chờ chữ «5» → 5,1 s nền trống, giây 61) và `Bu20` («50» trần chờ «30» 4,2 s, 2:42). Hàm `beat(s, từ)` chỉ dùng để ĐIỀN giàn, không dùng để QUYẾT lúc nào khung có vật.
   - **FS-T (nhánh `minimal-long-ghep`):** cắt thẳng hai chiều A-roll ↔ FS-T, không nhoè lớp hình ở nhát cắt (chiều FS-T → A-roll anh duyệt qua bài thử 2 bản v3, 04/12/2026; bài thử 1 nhoè 200 ms ở mọi nhát, không làm mẫu); thẻ đứng yên, có sẵn từ khung đầu; footage thẻ cắt từ raw ngang cùng mốc. QA bước 5: Q14 trượt là đã biết; chạy các lệnh mục F của file bổ sung long-ghep; nhát cắt A-roll ↔ FS-T soi từng nhát (CD4 ≥ 60 % không đủ chứng minh).
3. **Mẫu chữ (D4):** 3 khung tĩnh trên cảnh thật. Chạy `check-mth-chu.py` trên 1 khối cận + 1 khối trung: C1 nét/chữ x ≤ 0,13 · C2 bề ngang ≈ tác giả · C3 nhoè thấy ≥ 3 khung. DỪNG D4.
4. **Render** (Mac, giữ claim + khoá; **2 cổng máy anh duyệt 08/12**: `checks/check-d1.sh J` chặn render khi `J/work/look.md` thiếu dòng `D1: anh Long chọn <bộ màu> <ngày>/<tháng>` — look của video khác không phải mặc định; hook `tools/hooks/opus-co-khi-gate.sh` hỏi anh trước mọi lệnh cơ khí trong chat Claude, DSH headless được miễn): mẫu `render/p3l2_render.sh <nhãn>` (đổi `SID`, tên composition) → `.vN.mp4` + `.vN.bare.mp4` + `scene_manifest.json`, ~3,5 phút. Kéo về `J/video/`. **Từ 09/12: skill chỉ giữ cách làm**: footage đặt ở `J/remotion/public/<lượt>/`, đầu ra + log tự vào `J/remotion/{out,logs}/` (`render/job_env.sh`, `--public-dir`); không render/ghi gì vào thư mục skill.
5. **QA:** `check-mth-p3.py --job J --video … --bare … --src <src chép về> [--entry <lượt>/Main.tsx]` (lệch có lý do đã chấp nhận ở lượt 1–2: Q05 chữ dưới cằm khi máy thấp/cảnh cận; Q07 khi thẻ tên giữ qua điểm cắt — bộ kiểm đếm 2 lớp, mắt đếm 1 thẻ; Q14 khi không có B-roll theo thiết kế — ghi vào RESULT). **Điều phối tự soi lưới 12 khung** (hook, mỗi FS, mỗi B-roll, thẻ tên, điểm cắt nhoè vào, thẻ kết): chữ chạm cằm/mép, đúng chính tả + dấu, số khớp lời. **Mỗi FS soi 3 mốc (đầu + 0,6 s / giữa / cuối cảnh)**: không thẻ trống, chú thích bắt buộc có mặt (bộ kiểm P3 chưa bắt 2 lỗi này — 30/11). **Chạy thêm `checks/check-mth-fst.py` (07/12)** trên bản có lớp chữ: K1 khung trống, K2 mảnh đứng chờ (soi từng chỗ, chấp nhận thì khai `--k2-ok`), K3 phụ đề FS-T 1 chữ, K4 lớp tối đè cằm; lệnh mẫu ở file bổ sung long-ghep mục F lệnh 9 (nhánh gốc: bỏ `--fst` bằng danh sách cảnh FS). Soi lưới 8 khung KHÔNG đủ: lưới v5 lấy đúng giây 61 mà người soi (Sonnet + DSH) vẫn bỏ qua khung trống — điều phối phải đối chiếu từng khung với lời nói lúc đó. Lỗi → sửa, tối đa 3 vòng. DỪNG D5.

## P4 — Tiếng (D6)
1. `p4a_voice.py` (giọng −14 LUFS; giữ hơi thở) → `p4_sfx.py` (SFX tự tổng hợp, có thân 200–4000 Hz) → `p4c_cues.py` (**bảng cue theo mã cảnh — sửa cho video mới**; mỗi sự kiện hình ≤ 1 SFX, 15–18 cú / 60 s) → `p4d_master.py --music <nhạc> --locked video/visual_render_1080p.vN.mp4 --out vM --rel 18`.
2. Kiểm: `check-mth-p4.py --job J --master … --locked … --nhac 18 --sfx-nghe` · `check-mth-sync.py --job J --main <master> --manifest work/remotion/scene_manifest.json`. **Bẫy Y3 (30/11):** Y3 so CẢ khung master với nguồn; chữ burn-in + chuyển sắc đáy đậm (0,92) làm khung nào cũng khác (d ≈ 0,88) → trượt dù khớp. Đo lại trên dải trên ~42 % không chữ (bài thử DSH: 6/6 lệch ≤ 1 khung); Y1/Y2/Y4 mới là đồng bộ hình–tiếng thật. Bộ kiểm cần vá (so dải không chữ hoặc bản `.bare`).
3. Bản xem nhanh 720p + bản chỉ giọng cho anh nghe. Em không nghe được: chỉ đưa số (LUFS, chênh, đỉnh). **Xong khi anh nghe và nói ổn.** Sửa sau khi đã duyệt tiếng: không đổi mốc thời gian.

## P5 — Chấm + học lại
1. Agent chấm **khác người dựng**, không đọc báo cáo người dựng. Tầng 2 (Q23, Q27, Q30–Q34 + 10 dấu hiệu "AI lỏ"), tầng 3: 12 cặp tác giả ↔ mình cùng loại cảnh, chấm 1–5: màu + font · chữ A-roll · B-roll · toàn màn hình (đạt ≥ 17/20, mỗi mục ≥ 4). % bám sát = mục đạt ÷ 34.
2. Chấm bằng AI ngoài: ảnh **không ghi bên nào là mình**, hỏi "giống tác giả tới đâu", không hỏi "đẹp không".
3. Thu **nguyên văn** lời anh; mỗi đề xuất sửa luật 1 dòng `luật · sửa thành · bằng chứng`; anh duyệt mới ghi vào file bổ sung Rule Book.
4. `check-mth-p5.py --job J`; cập nhật `status.md`, `RESULT.md` (bản giao, % bám sát, lệch + lý do, lời anh, thời gian, hạn mức đã tốn).
5. Nhánh `minimal-nang-cao`: chấm thêm theo bảng «Bản 2» của `luat-phong-cach-minimal-nang-cao.md` (đo `canh.json` bản dựng: nhịp, % a-roll, nhóm cảnh). Có video mẫu mới đúng chuẩn → làm theo `S/skill_knowledge/minimal-nang-cao-hoc-them.md` để sổ và luật dày thêm.

---
## Bảng tra nhanh
| Hạng mục | Giá trị |
|---|---|
| Khung | 1080×1920, 30 khung/giây; tiếng Anh 35–60 s, tiếng Việt có ví dụ tới ~100 s (anh đồng ý) |
| Tỉ lệ | theo công tắc kiểu video (mục «Skill con và quy trình»): diễn giải A-roll 50–62 % (≥ 45) · B-roll+ảnh 20–36 % · toàn màn hình 12–22 %; giải thích 35–50 / 30–45 / 15–25 % |
| Chữ (preset v2) | dẫn nét 300 · cận 70 px · dẫn trung 52 px · nhấn 96–120 px · hook 120–150 px · nhỏ nhất 26 px · font Urbanist (Anh) / Be Vietnam Pro (Việt) |
| Chữ hiện | từng từ nhoè 14 → 0 px tuyến tính 220 ms + rõ outQuad 150 ms · sớm 2 khung so với tiếng · không hiệu ứng ra |
| Vị trí | tâm đầu X 0,46–0,52 · cằm ≤ Y 64 % · chữ lời nói Y 44–66 % (cận: dưới cằm Y 78–86 %) · vùng an toàn 90 px trái/phải, 180 px trên, đáy ≤ 1680 px |
| Lớp tối đáy A-roll | bắt đầu ≥ cằm + 40 px, span 160–240 px · alpha ở cằm ≤ 12 % (K4) |
| FS / FS-T theo lời | có vật trọn nghĩa từ +0,6 s · mảnh đứng chờ ≤ 2,5 s · phụ đề FS-T là cụm 2–5 từ, không 1 chữ/khung |
| Cắt | khoảng nghỉ phẩy 0,30 · câu 0,52 · chuyển ý 0,70 s · giữ hơi thở · vào cảnh nhoè → nét 200 ms |
| Màu | 4 token + màu phụ khai ở look.md · vàng ≤ 5 % khung · nền kem sáng TB 212–216, hạt ±1–2 |
| Tiếng | giọng −14 LUFS · nhạc ~18 dB dưới giọng, đều · SFX đỉnh −9…−19 dBFS theo bảng Rule Book · AAC 48 kHz |
| Nhánh lồng ghép | người nói có mặt (A-roll + FS-T) ≥ 90 % · A-roll ≥ 45 % · FS không thẻ ≤ 3 s · FS-T ≤ 6 s, tối đa 2 liền · nhát đổi loại cảnh trong khe lời ≥ 120 ms · cắt thẳng A-roll → FS-T · thẻ được lấn 240 px đáy, chữ không |

## Không được làm
- Bỏ qua D1, D5, D6; tự điền rồi coi như anh đã duyệt.
- Thêm cảnh/hiệu ứng ngoài bản kế hoạch đã duyệt; tự nghĩ mã cảnh mới.
- Chữ nảy, chữ trượt từ ngoài khung, glitch, viền chữ, hộp phụ đề karaoke, chuyển cảnh template 3D, quả cầu trang trí vô nghĩa, icon vẽ thay vật thật, **lăn số**.
- Sửa ngưỡng bộ kiểm cho qua; phóng khung cắt đầu hoặc rút khe nghỉ để qua bộ kiểm; chạy `p1d_auto.py` một mình.
- Sửa `skill_knowledge/` khi đang dựng một video (chỉ ở P5, sau khi anh duyệt); sửa mã `src/luot1`, `src/luot2` (bản đã giao).
- Tự đăng, tự gửi, xoá file.

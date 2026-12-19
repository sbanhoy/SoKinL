# Skill con 2 · Theme (nhánh, look màu + font, preset chữ)

**Áp cho:** màu, font, preset chữ, chọn nhánh cho cả video. **Kit bylucus:** theo hệ thống chung SoKinL (anh 18/12 tối, `work/2026-12-18-art-direction-hieu-ung/DESIGN.md`); token màu/font vẫn theo theme video.
**Lựa chọn của AI:** chọn bộ preset hợp nội dung trong nhiều lựa chọn (nhánh `minimal` / `minimal nâng cao` / `minimal lồng ghép`, look màu + font, preset chữ); **áp luật chống lối mòn an toàn**: không lấy preset quen tay hay look video trước; **theme hợp thể loại** (L7: giải thích cá nhân ≠ kiểu báo chí), màu từ bộ 43 @hoanganh_thrive (`work/2026-12-06-hoanganh-thrive/PRESETS-v4b.md`). Theme anh đã khen: `assets/reusable/theme/` (ứng viên, không phải mặc định). Kho mẫu `S/bang-gu/`. **Anh vẫn chốt ở D1.**
> Tách từ `SKILL.md` ngày 18/12/2026 (anh Long duyệt); chữ giữ nguyên văn. `S` = `skills/minimal-talking-head`, `J` = thư mục việc của video. Luật chung (luật xưởng, 6 điểm dừng, «Không được làm») ở `S/SKILL.md`.

## Nhánh
**Nhánh** (anh đặt 01/12/2026): **`minimal`** = nhánh gốc, bám video lnF3TUIWkO4; mọi luật trong file này là của nhánh gốc. **`minimal nâng cao`** (mã `minimal-nang-cao`) = bám video thứ hai của cùng tác giả, g9xoKm5DEeU "How to Edit VIRAL Talking Head Videos Using ONLY Claude! (New Minimal Style)" (kênh Joseph | Video Editing, đăng 31/10/2026, ~21 phút). **Từ 16/12 nhánh đã có luật riêng** (học từ sổ 10 video chuẩn Arthur Brooks, anh duyệt): job khai `Nhánh: minimal-nang-cao` ở đầu `planning_document.md` thì đọc `S/skill_knowledge/luat-phong-cach-minimal-nang-cao.md` (bảng «Bản 2» thắng bản 1; nhóm mức tin `mỏng` chỉ là gợi ý) và dựng theo 13 nhóm cảnh trong đó; luật nhánh gốc vẫn áp ở mọi chỗ luật nâng cao không nói tới. Mẫu dựng đã duyệt: `work/2026-12-12-brooks-thu/out/brooks-thu.v6-sfx.mp4` (bộ kiểm `qc/check_brooks_v4.py`, `check_am_thanh.py`). Muốn học thêm video mẫu: `S/skill_knowledge/minimal-nang-cao-hoc-them.md`. Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md`.

**`minimal lồng ghép`** (mã `minimal-long-ghep`, tên tạm; anh chốt hướng 02/12/2026, duyệt luật 03/12/2026) = nhánh gốc + cảnh **FS-T** (đồ hoạ minimal ở trên, thẻ người nói ở đáy) + cắt thẳng A-roll → FS-T. Anh chọn theo từng video ở D1; job khai `Nhánh: minimal-long-ghep` ở đầu `planning_document.md`. Luật riêng (MẶC ĐỊNH, chỉ áp khi job khai nhánh): `S/skill_knowledge/Rule Book - bo sung long-ghep.md`.

## Font: dùng font tác giả, tự Việt hoá (lời anh Long 18/12/2026, thắng F04 của Rule Book)
Anh chê: «quay đi quay lại em cứ chọn những cái font an toàn, đổ lỗi cho việc font không Việt hoá… Việt hoá luôn». Từ nay:
- Chọn font **giống tác giả nhất**, không lùi về font an toàn (Be Vietnam, Inter, Lora…) chỉ vì thiếu dấu.
- Font thiếu dấu Việt mà giấy phép cho sửa (OFL…) → **tự Việt hoá** bằng `assets/reusable/fonts/instrument-serif-vn/viet_hoa.py` (dấu lấy nét từ chính font; soi bảng mẫu `mau.py` trước khi dùng). Đã có: **Instrument Serif VN** (Italic + Regular, gần PP Editorial New Italic nhất) ở `S/remotion/public/fonts/`.
- Font thương mại (PP Neue Montreal, PP Editorial New…) → không bẻ khoá; báo anh mua license rồi Việt hoá bản có license nếu điều khoản cho sửa.
- Phép thử: bảng mẫu đủ 134 chữ Việt, không chữ nào rơi sang font khác; chữ nhấn của video dùng font tác giả hoặc bản Việt hoá của nó.

## Đọc khi làm theme
| File | Dùng để |
|---|---|
| `S/skill_knowledge/rule-book/2-theme-look.md` | Rule Book mục 1 The Look (màu, font, vùng an toàn, vị trí chữ), tách nguyên văn 18/12. Ưu tiên luật: `rule-book/0-chung.md`. |
| `S/skill_knowledge/luat-phong-cach-minimal-nang-cao.md` | Chỉ khi job khai nhánh `minimal-nang-cao`: luật 13 nhóm cảnh (nhịp 1,2–2,2 s/cảnh, a-roll 44–61 %, ≤ 1 chuỗi b-roll nhanh, font/vị trí chữ/màu từng nhóm, mức tin), cổng chọn video mẫu. Thắng Rule Book ở phần nhóm cảnh, không thắng `CỨNG` và lời anh. |
| `S/skill_knowledge/minimal-nang-cao-hoc-them.md` | Quy trình học thêm video mẫu (DSH phân tích theo hướng dẫn 3.5.2 → Opus soi cờ → `nap_so.py` → cập nhật luật). |
| `S/skill_knowledge/Lookbook/palette_and_fonts.md` | 5 bước lấy bảng màu, cặp font, bảng cỡ chữ. |
| `S/remotion/src/gu/README.md` | gu-kit Remotion: mọi chữ qua `<GuText>`, màu qua `useLook()`, preset chữ `gu/presetChuV2.ts`. |

## P2 — Look + bản kế hoạch (D1, D2)
1. **Look (D1):** đo cảnh toàn màn hình của CHÍNH video tác giả tương ứng rồi theo (lượt 1–2: **nền kem sáng + cụm nhấn vàng chuyển sắc**, không phải nền tối mặc định). 4 token + màu phụ L12 ghi `work/look.md`. Font: tiếng Anh Urbanist; **tiếng Việt Be Vietnam Pro** (Urbanist thiếu 70 ký tự Việt). **Preset chữ v2** (`PRESET_CHU_V2`): dẫn nét 300, cận 70 px, trung 52 px, mỗi từ nhoè 14 px → 0 trong 220 ms. DỪNG D1.

## Tra nhanh
| Hạng mục | Giá trị |
|---|---|
| Chữ (preset v2) | dẫn nét 300 · cận 70 px · dẫn trung 52 px · nhấn 96–120 px · hook 120–150 px · nhỏ nhất 26 px · font Urbanist (Anh) / Be Vietnam Pro (Việt) |
| Chữ hiện | từng từ nhoè 14 → 0 px tuyến tính 220 ms + rõ outQuad 150 ms · sớm 2 khung so với tiếng · không hiệu ứng ra |
| Vị trí | tâm đầu X 0,46–0,52 · cằm ≤ Y 64 % · chữ lời nói Y 44–66 % (cận: dưới cằm Y 78–86 %) · vùng an toàn 90 px trái/phải, 180 px trên, đáy ≤ 1680 px |
| Màu | 4 token + màu phụ khai ở look.md · vàng ≤ 5 % khung · nền kem sáng TB 212–216, hạt ±1–2 |

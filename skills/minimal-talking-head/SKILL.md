---
name: dsh-talking-head
description: Dựng clip talking-head ngang (podcast hoặc anh tự quay, tiếng Anh/Việt) thành video dọc 9:16 kiểu minimal chuẩn Arthur Brooks, ít mà chất, mỗi hiệu ứng có lý do gắn với lời nói. Gồm 5 skill con và 6 điểm dừng chờ anh Long. Dùng khi anh nói «dựng footage», «làm video minimal», «dựng như Brooks», hoặc đưa clip talking-head kèm chủ đề.
---

# minimal-talking-head (tên khác: dsh-talking-head)

Dựng talking-head dọc 9:16 kiểu minimal (chuẩn Arthur Brooks).

**Chạy trên VPS (xưởng chính từ 29/12):** `scripts/chay.sh` (nghe, cắt, kiểm, tiếng) và `render/dung.sh` (dựng hình); cách gọi ở đầu `S/scripts/README.md`.

Ký hiệu: `S` = `$WS/skills/minimal-talking-head` (VPS `~/sokinl-ws`) · `J` = thư mục việc của video (PC `E:\AI\Claude\jobs\<ngày>-<tên>\<lượt>`).

## Skill con: chỉ mở file của bước đang làm

`minimal-talking-head` = skill phong cách Arthur Brooks, gồm **5 skill con**. Mỗi file có dòng **«Áp cho»** ở đầu: luật của file nào chỉ áp trong phạm vi file đó.

| # | Skill con | File | Áp cho |
|---|---|---|---|
| 1 | Tách lời + cắt + khung | `S/skill-con/1-tach-loi.md` | tiếng A-roll, bản cắt, khung người nói (P1) |
| 2 | Theme | `S/skill-con/2-theme.md` | nhánh (`minimal` / `minimal nâng cao` / `minimal lồng ghép`), màu, font, preset chữ (D1) |
| 3 | Thumbnail + intro | `S/skill-con/3-thumbnail-intro.md` → skill `sokinl-thumbnail-intro` | thumbnail, intro thương hiệu, intro từng video |
| 4 | SFX + nhạc nền | `S/skill-con/4-sfx-nhac.md` | giọng, SFX, nhạc, master (P4, D6) |
| 5 | Animation | `S/skill-con/5-animation.md` | kế hoạch cảnh (D2) + dựng hình (P3). **A-roll: 17 hiệu ứng; B-roll/FS vẽ bằng mã: kit cứng bylucus** (anh chốt 18/12) |

Tham khảo (mở khi cần): `S/tham-khao/ai-lam-buoc-nao.md` (model nào làm bước nào, bằng chứng) · `S/tham-khao/cay-thu-muc.md` · `S/tham-khao/p5-cham-hoc-lai.md`.

**Quy trình:** video đầu vào (có hoặc không kèm yêu cầu) → **Opus** phân tích nội dung, chọn giá trị cho từng skill con (ghi lựa chọn + lý do vào `planning_document.md`, kèm dòng `Kiểu video:` và `Mục đích:` theo skill con 5) → giao thợ làm từng phần → nghiệm thu → P5 chấm.

## Đọc chung (mọi skill con)
| File | Dùng để |
|---|---|
| `S/skill_knowledge/Rule Book - bo sung luot1.md` | 24 luật sau lượt 1 (nền theo từng clip tác giả, kem/vàng, hơi thở, nhạc 18 dB, B-roll…). |
| `S/skill_knowledge/Rule Book - bo sung luot2.md` | 25 luật sau lượt 2 + lời anh 30/11 + lần DSH thử (**preset chữ v2**, B-roll = người làm đúng việc, footage điện thoại, cắt tiếng tự động, LookProvider, V05 thắng F09). |
| `S/skill_knowledge/nhan-xet-tham-my-anh-long.md` | **Đọc trước khi viết lời, chọn nhạc, vẽ B-roll, lấy màu.** 10 nhận xét thẩm mỹ anh Long 06–08/12 (skill gu đã bỏ 09/12, luật thẩm mỹ nằm ở đây): bảng đối chiếu + luật L1–L13 có phép thử; **L9–L13 (01/01/2027) từ video Janu anh chốt** (B-roll viết riêng, văn nói đủ chủ vị, nhạc ACE-Step, chuẩn Arthur Brooks, mã màu theo nhãn in). |
| `S/skill_knowledge/tuy-chon-tu-pin-tu-do.md` | **Tuỳ chọn, mặc định TẮT** (anh 02/01/2027): 7 mục TC1–TC7 từ video pin. Chỉ mở khi anh chọn cho video đó, tức kế hoạch có dòng `Tuỳ chọn: TC…`, hoặc khi gợi ý ở D1. |
| `S/skill_knowledge/kallaway/` | Kịch bản (trước khi quay, mọi nhánh): `BANG-KIEM-KICH-BAN.md` 19 mục có/không rút từ `CONG-THUC-KALLAWAY.md` (20 reel Kallaway; học công thức, không bắt chước từng li; anh duyệt 05/12/2026). Là gợi ý chấm kịch bản, không phải cổng bộ kiểm. |
| `S/scripts/README.md` | Lệnh chạy từng bước P1–P4 (`MTH_JOB`), file riêng mỗi video phải tạo. |
| `S/HANDOFF.md` | Trạng thái hiện tại + bẫy hay dính (~3 KB); lịch sử đủ ở `S/tham-khao/handoff-lich-su-den-1712.md`. |

**Thứ tự ưu tiên:** lời anh Long > bổ sung long-ghep (chỉ khi job khai nhánh, không thắng `CỨNG` của Rule Book, mục lục `skill_knowledge/Rule Book.md` → `rule-book/`) > bổ sung lượt 2 > bổ sung lượt 1 > luật `CỨNG` > `MẶC ĐỊNH` > `TUỲ CHỌN`; luật không gắn mức trong hai file bổ sung tính là `MẶC ĐỊNH`.
**Luật gốc:** bám video tác giả. Mỗi cảnh không phải `BODY` phải ghi được 1 câu lý do gắn với lời nói. Không có lý do → `BODY`.

## 1. Luật của xưởng (đứng trên mọi thông số)
1. **Không tự đăng, không gửi ai.** Sản phẩm cuối là MP4 + báo cáo; anh xem, nghe, rồi tự đăng.
2. **Tiếng (anh nghe và duyệt 26/11):** không tăng tốc giọng; **giữ hơi thở** trong khoảng nghỉ; **nhạc 16,4 dB dưới giọng, đều** (anh 01/01/2027 tăng 20 % so với mức 18 dB cũ, L13); SFX nghe được trên loa điện thoại; **SFX theo nghĩa từng cảnh, không bộ mặc định: luật L6 ở `skill_knowledge/nhan-xet-tham-my-anh-long.md`** (anh 15/12); **tiếng chỉ kêu trong đúng khung B-roll** (L12).
   **Hình (anh 01/01/2027, L9–L11 cùng file):** mỗi chữ hiện ≥ 1 giây (`checks/check-chu-1s.py`); B-roll ưu tiên vẽ một nhân vật xuyên suốt, không dùng clip người sai nét mặt; thử kể lại khi tắt tiếng, bỏ chữ, đạt rồi mới dựng cả video.
3. **Một miền ngôn ngữ mỗi video**; chữ trên màn hình theo đúng từ anh nói.
4. **Asset chỉ lấy nguồn license rõ**; mỗi asset 1 dòng `J/SOURCES.md` (file · URL · license · tác giả · ngày). Content ID nhạc phải kiểm trước khi đăng.
5. Logo/ảnh chụp thật của sản phẩm đang nói tới: được dùng (nguyên bản, ghi ngày chụp). **Không dựng giả giao diện app/ngân hàng thật.** Số trên hình phải là số anh nói (ghi "ví dụ minh hoạ" khi là ví dụ).
6. Không chép nhận diện kênh nguồn (tên kênh, thẻ "Comment…", thẻ kết, logo).
7. **Trước khi ghi:** claim `skills/minimal-talking-head` trước khi ghi (`DSH_SESSION_ID` ≤ 24 ký tự, cùng mã cho claim + release); **một render mỗi lúc** (khoá `/tmp/mth-render.lock`); render có phiên bản `<tên>.vN.mp4`, giữ bản cũ.
8. **Không xoá file** (bản cũ giữ bằng hậu tố). Không tiêu credit trả phí khi chưa duyệt. Lỗi → dừng, ghi log, báo; không thử lại quá 2 lần.
9. **Không sửa ngưỡng bộ kiểm để cho qua.** Bộ kiểm làm ngược ý anh thì sửa bộ kiểm có lý do + ca thử ngược, ghi vào status.
10. **Chỉ báo "xong" khi có bằng chứng:** MP4 + kết quả bộ kiểm + lưới khung **đã được điều phối soi bằng mắt**. Chưa kiểm thì ghi "chưa nghiệm thu".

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

Khung: 1080×1920, 30 khung/giây; tiếng Anh 35–60 s, tiếng Việt có ví dụ tới ~100 s (anh đồng ý).

## Không được làm
- Bỏ qua D1, D5, D6; tự điền rồi coi như anh đã duyệt.
- Thêm cảnh/hiệu ứng ngoài bản kế hoạch đã duyệt; tự nghĩ mã cảnh mới.
- Chữ nảy, chữ trượt từ ngoài khung, glitch, viền chữ, hộp phụ đề karaoke, chuyển cảnh template 3D, quả cầu trang trí vô nghĩa, icon vẽ thay vật thật, **lăn số**. *(Không áp lên kit cứng bylucus ở B-roll/FS, anh 18/12: kit giữ gu riêng, kể cả đếm km, quả cầu, 3D.)*
- Sửa ngưỡng bộ kiểm cho qua; phóng khung cắt đầu hoặc rút khe nghỉ để qua bộ kiểm; chạy `p1d_auto.py` một mình.
- Sửa `skill_knowledge/` khi đang dựng một video (chỉ ở P5, sau khi anh duyệt); sửa mã `src/luot1`, `src/luot2` (bản đã giao).
- Tự đăng, tự gửi, xoá file.

# JOB — 3 bản minimal từ một clip, so mù (DSH · Pro · Gem)

> Hồ sơ việc chung, viết theo BƯỚC (mẫu `.agents/templates/JOB-template.md`, luật `map/quy-trinh/ho-so-viec.md`).
> Đề bài và luật chung: `BRIEF.md`. Đây là SO MÙ: mỗi bản do đúng bên của nó làm; bên khác KHÔNG dựng tiếp bản thật của bên khác (phá so mù).
> Hết quota thì CẦM TIẾP = đọc file này, dùng lại đầu ra đã có, không bắt DSH tách/whisper lại.

- **Mục tiêu:** ba bản video dọc 9:16 minimal talking-head từ cùng clip anh quay 08/12; chỉ huy đổi tên A/B/C để anh so mù rồi chấm.
- **Mốc cha:** `M1208-KALLAWAY`
- **Skill dùng:** `skills/minimal-talking-head/` @ `cab457b` (đầu ra không ghi vào thư mục skill; render: `render/job_env.sh`, từ 09/12)
- **Đang cầm:** chỉ huy (Claude Team) điều phối; bản Pro do Pro cầm, đang làm tiếp (anh chọn bản dài 09/12) — cập nhật 09/12 tối
- **Thư mục job:** `work/2026-12-08-mth-3ban/` · mỗi bên `dsh/` `pro/` `gem/` · dữ kiện chung `nguon/`

## Dữ kiện chung (chỉ đọc, DSH làm một lần — dùng lại cho cả ba bản)
| file | ai làm (phiếu) | bộ kiểm | ghi chú |
|---|---|---|---|
| `nguon/VID_20261208_232341.mp4` + `SHA256.txt` | anh quay; DSH tải (`mth3ban-s0-nguon`) | `qc/check_s0.py` ĐẠT 24/24 | dọc 1080×1920 hiển thị, 158,6 s |
| `nguon/PROBE.md`, `PROBE.json` | DSH (`mth3ban-s0-nguon`) | như trên | |
| `nguon/audio48k.wav`, `dao_tieng.json` | DSH (`mth3ban-s0-nguon`) | như trên | 0,516 s lặng đệm cuối; −27,8 LUFS gốc |
| `nguon/transcript_ms.json`, `transcript.txt` | DSH whisper large-v3 (`mth3ban-s0-nguon`) | như trên | sai tên riêng (Minimor, cloud team…), soát tay |
| `nguon/frames/` | DSH | như trên | |
| `fonts/` Be Vietnam Pro (OFL) | chỉ huy | — | |
| D1 + nhánh | anh chọn 09/12: look 1 (kem sáng + nhấn vàng), nhánh `minimal` gốc | `checks/check-d1.sh` | dòng D1 trong `<bên>/work/look.md`, không bên nào tự sửa |

## Bản Pro (`pro/`) — thay cho `pro/status.md` (file cũ giữ làm nhật ký chi tiết)
**Đang cầm: Pro** (Opus, gói Pro cá nhân). Cơ khí (whisper, ffmpeg, đo, render) = phiếu DSH qua chỉ huy.

| bước | trạng thái | ai làm | đầu ra (đường) | bộ kiểm | dùng lại được? |
|---|---|---|---|---|---|
| P1a chép lại có từ vựng, nghe cửa sổ, dò mặt, độ sáng | xong | DSH (`mth3ban-pro-p1a`) | `pro/work/p1/{bang_tu.md,nghe_cua_so.json,transcript_prompt.json,do_sang.json,face_tom_tat.txt}`, `pro/work/face_track.json` | `pro/qc/check_pro_p1a.py` ĐẠT 8/8 | có, không làm lại |
| KB kịch bản v2 (9 mảnh) | xong, anh duyệt 14:30 | Pro | `pro/KICH-BAN.md` | anh «Duyệt» | có (sửa chữ, xem dưới) |
| keep + nhịp | xong | Pro | `pro/work/p1/keep_pro.json` (11 mảnh), `nhip_pro.json` (10 nối) | — | có |
| P1b cắt, −14 LUFS, khung 9:16, NGHE-LAI | **trượt 7/9** | DSH (`mth3ban-pro-p1b`, 18:02) | `pro/work/preprocessed_9x16.mp4` (94,93 s), `p1/cut_log.json`, `p1/nghe_lai.json`, `p1/ma/*.py`, `pro/NGHE-LAI.md` | `pro/qc/check_pro_p1b.py`: đỏ K3 (dài 94,93 s ngoài 40–62), K5 (5 mảnh khớp < 0,80 do whisper nghe sai tên riêng; mép đủ chữ) | mép, tiếng, khung, mã `p1/ma/` dùng lại; video phải cắt lại nếu bỏ mảnh |
| Sửa chữ duyệt | xong (ghi ở status) | Pro | A1b = «chúng ta đã đi qua bao lâu nay.» · A4 mất «để em» ở mép vào (phụ đề bắt đầu «tạo ra…» hoặc nới mép) · C2 = «em thử làm cho nhé» | — | có |
| P1b lần 2 | chưa | DSH (phiếu Pro viết lại) | — | `check_pro_p1b.py` (cổng K3 theo độ dài anh chọn) | — |
| P2 token màu, bảng cảnh, FS/B-roll (17 hiệu ứng) → D2 | chưa | Pro (gu) + DSH (cơ khí) | — | — | — |

**Bước kế (bản Pro):** khi anh trả lời độ dài → Pro sửa `KICH-BAN.md` + `keep_pro.json` (bỏ A1a, A1b, A4, C1 nếu anh chọn ~60 s; hoặc giữ 11 mảnh và nới cổng K3 có lý do nếu anh chọn 95 s), sửa chữ duyệt A1b/A4/C2 → viết lại phiếu P1b → chỉ huy giao DSH. Dùng lại `nguon/`, P1a, mép và mã `p1/ma/`; **không** cần DSH tách hay whisper lại nguồn.

**Điểm dừng chờ anh (bản Pro):**
- [x] Độ dài: **anh Long chọn GIỮ DÀI ~95 s** (09/12, tối). Giữ đủ 11 mảnh; cổng K3 nới theo độ dài thật, ghi lý do «anh chọn bản dài» trong `KICH-BAN.md`.
- [ ] D2 (bảng cảnh), D5 (hình), D6 (tiếng) — sau P2

## Bản Gem (`gem/`)
| bước | trạng thái | ai làm | đầu ra | bộ kiểm | dùng lại? |
|---|---|---|---|---|---|
| Cấp 1 + cấp 2 bản v1 | xong (Gem tự báo) | Gem | `gem/output/final_master_1080x1920.v1.mp4` (93,63 s), `.v2-long-ghep.mp4`, `gem/RESULT.md` | chỉ huy chưa kiểm lại bằng số | — |

## Bản DSH (`dsh/`)
| bước | trạng thái | ai làm | đầu ra | bộ kiểm | dùng lại? |
|---|---|---|---|---|---|
| Cấp 1 (`mth3ban-dsh-cap1`) | trượt (timeout, exit 142) | DSH | `dsh/work/look.md` | `qc/check_dsh1.py` | phiếu phải chia nhỏ rồi chạy lại |

## Điểm dừng chung chờ anh
- [ ] So mù A/B/C — khi đủ ba bản đã nghiệm thu bằng số

## Nhật ký (giờ · bên · việc · file)
- 23:46 08/12 · chỉ huy · BRIEF, giao S0 · `BRIEF.md`
- ~23:55 08/12 · DSH · S0 xong, ĐẠT 24/24 · `nguon/S0-XONG`
- 07:09 09/12 · DSH · P1a Pro xong 8/8 · `.agents/runs/mth3ban-pro-p1a/RESULT.md`
- 14:30 09/12 · anh · duyệt KB Pro · `pro/KICH-BAN.md`
- 18:02 09/12 · DSH · P1b Pro trượt 7/9 · `.agents/runs/mth3ban-pro-p1b/RESULT.md`
- 18:xx 09/12 · Pro · sửa chữ duyệt, hỏi anh 95 s hay 60 s · `pro/status.md`
- 19:35 09/12 · chỉ huy · lập JOB.md theo mẫu · `JOB.md`
- 19:40 09/12 · chỉ huy · test bàn giao: subagent model rẻ chỉ đọc JOB.md (cấm status.md) trả lời (a) bước kế (b) file dùng lại (c) không tách/whisper lại (d) chờ anh 95/60 s → ĐẠT 4/4 khớp `pro/status.md` · `JOB.md`
- tối 09/12 · anh Long · chọn giữ bản dài ~95 s → Pro sửa chữ duyệt A1b/A4/C2, nới K3, viết lại phiếu P1b · `JOB.md`

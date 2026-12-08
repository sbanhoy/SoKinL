# Bản đề xuất sửa ghi chú `map/` lệch code (Phiếu GEM-02 — 08/12/2026)

> Không sửa thẳng `map/`. Mọi đoạn cũ chép nguyên văn để Chỉ huy áp vào vault; mỗi ghi chú sau sửa đều ≤ 120 dòng (`00-bat-dau.md` giữ nguyên 149/150 dòng).

---

## 1. `map/cong-cu/dang-bai-youtube.md` (mục `containsSyntheticMedia`)

- **Bằng chứng mã:** `tools/youtube/upload.mjs:39-43` (`resolveSyntheticMedia` mặc định `true`, tắt bằng `--no-ai-label`), `upload.mjs:223-226` (`setPrivacy` giữ lại `containsSyntheticMedia`), `upload.mjs:251` (`insertVideo` gán `status.containsSyntheticMedia: Boolean(aiLabel)`), `upload.mjs:410,498`. Chưa có file `tools/youtube/upload.test.mjs` riêng (chỉ có `tools/studio-ci/checks/check-publish-gate.mjs`).
- **Độ dài sau sửa:** ~55 dòng (≤ 120).

**Đoạn cũ (dòng 33–37):**
```markdown
## THIẾU: nhãn AI (phải vá trước video đầu)
- `grep -c containsSyntheticMedia tools/youtube/upload.mjs` = **0** (kiểm 25/11).
- YouTube bắt buộc khai nội dung tổng hợp/AI. Kế hoạch v3: DSH vá `upload.mjs` thêm `containsSyntheticMedia` (trong `status`), Claude viết bộ kiểm trước.
- Nghiệm thu: `grep -c containsSyntheticMedia tools/youtube/upload.mjs` ≥ 1, cộng test `upload.test.mjs`. Hiện chưa nghiệm thu.
- Hiện tại `status` chỉ có `privacyStatus` và `selfDeclaredMadeForKids`.
```

**Đoạn mới:**
```markdown
## Nhãn AI (`containsSyntheticMedia`)
- `tools/youtube/upload.mjs` đã cài `resolveSyntheticMedia()` (mặc định **bật** `true`, tắt bằng `--no-ai-label`), truyền `status.containsSyntheticMedia` ở cả `insertVideo` và `setPrivacy` để không rơi nhãn khi đổi từ `unlisted` sang `public`.
- Còn thiếu test đơn vị `upload.test.mjs` và chạy thử thực tế trên video đầu trước khi chốt `M1208-NHANAI`.
```

---

## 2. `map/kenh/lo-trinh.md` (dòng 33–35)

- **Bằng chứng mã:**
  - `tools/vfx/long16/make.sh:1-4,22-24,136-152` và `tools/vfx/long16/loud.py`: v0 đã có (cắt đoạn, tone-map HDR `mobius` → SDR BT.709, scale+pad 1920×1080 30fps, `loudnorm` 2 lượt `-16 LUFS`, mux AAC 48k, khoá `long16-render.lock`).
  - `tools/trends/pull.mjs:1-40` và `tools/trends/build.mjs:8-33`: đã có (kéo RSS Google Trends VN, Google News 3 truy vấn tài chính/AI, Kworb VN, YouTube Data API v3; lọc ngách ghi `.agents/state/trends/<YYYY-MM-DD>.json`).
  - `tools/youtube/upload.mjs:39-43,251`: đã có `containsSyntheticMedia`.
- **Độ dài sau sửa:** 61 dòng (≤ 120).

**Đoạn cũ (dòng 33–35):**
```markdown
- `tools/vfx/long16/`: chưa có.
- `tools/trends/pull.mjs`: chưa có.
- `containsSyntheticMedia` trong `upload.mjs`: chưa có.
```

**Đoạn mới:**
```markdown
- `tools/vfx/long16/`: đã có v0 (`make.sh`, `loud.py` — dựng khung ngang 1920×1080 + `loudnorm`, chưa phụ đề/b-roll/cắt lặng).
- `tools/trends/pull.mjs`: đã có (kéo Google Trends RSS, Google News, Kworb, YouTube API → `.agents/state/trends/<ngày>.json`).
- `containsSyntheticMedia` trong `upload.mjs`: đã có trong mã (mặc định bật), chờ test/chạy thật trên video đầu.
```

---

## 3. `map/kenh/day-chuyen-video.md` (dòng 15)

- **Bằng chứng mã:** `tools/trends/pull.mjs:1-40`, `tools/trends/build.mjs:8-33`.
- **Độ dài sau sửa:** 58 dòng (≤ 120).

**Đoạn cũ (dòng 15):**
```markdown
| 1 | Đề (CN): trend + Gemini tay, Claude lọc 4 đề | DSH, Claude, anh | `tools/trends/pull.mjs` (chưa có), Gemini TK-1 | **G1** anh chọn 1 |
```

**Đoạn mới:**
```markdown
| 1 | Đề (CN): trend + Gemini tay, Claude lọc 4 đề | DSH, Claude, anh | `tools/trends/pull.mjs`, Gemini TK-1 | **G1** anh chọn 1 |
```

---

## 4. `map/cong-cu/long16.md` (trạng thái & khả năng v0)

- **Bằng chứng mã:**
  - `tools/vfx/long16/make.sh:1-5` (CLI `<job_dir> --src <file> --start S --dur D`, xuất `out/master-16x9.mp4`, giữ bản cũ `master-16x9.vN-prev.mp4` theo `AGENTS.md` §14.2).
  - `tools/vfx/long16/make.sh:21-24,87-91` (chặn khi có `.agents/STOP` hoặc đĩa < 10 GB; khoá `.claims/render/long16-render.lock` không đụng F1).
  - `tools/vfx/long16/make.sh:127-146` (probe nguồn, tự tone-map HDR HLG/PQ bằng `mobius` về SDR BT.709, scale+pad 1920×1080 với màu pad `#1F2B5B`).
  - `tools/vfx/long16/make.sh:165-199` + `loud.py` (2-pass `loudnorm` mục tiêu `-16 LUFS`, true peak `≤ -1,5 dBTP`, tự hạ gain nếu vượt; mux AAC 48k stereo).
  - `tools/vfx/long16/make.sh:4`: v0 **chưa** có cắt lặng, phụ đề `words.json`, lower-third và nhạc/b-roll (để v1).
- **Độ dài sau sửa:** ~45 dòng (≤ 120).

**Đoạn cũ (dòng 7–27):**
```markdown
# long16: engine master 16:9 (DỰ KIẾN)

**Trạng thái: CHƯA CÓ.** Kiểm 25/11: `$WS/tools/vfx/long16/` không tồn tại. (`tools/vfx/` hiện có `pipeline.py`, `segments.py`, `score.py`... nhưng không có thư mục `long16`.)

## Vì sao cần
Video dài 8–12 phút của kênh cần master 16:9 1920×1080. Hiện không đường nào làm được:
- F1 cứng 1080×1920, xem [[engine-footage-f1]].
- Remotion của skill minimal cũng 1080×1920 (và cấm đụng tới 15/12).
- Kit footage-bum đòi input dọc, `--long-form` tối đa 600 s (`sokinl-ai/app/kits.mjs` quanh dòng 674–690).
- Kit profile-intro ra 16:9 nhưng chỉ có nhạc, không cắt footage.

## Kế hoạch đã duyệt
- Chủ trì: DSH dựng. Mốc: **v0 trước 05/12/2026**, v1 trước 24/12 (thêm b-roll HyperFrames).
- Module mới: `$WS/tools/vfx/long16/`. KHÔNG sửa F1 (luật 0b).
- v0 gồm:
  1. Chép logic cắt từ `tools/vfx/footage/prep_cut.py` (chỉ chép, không import sửa), bỏ phần ép dọc.
  2. Ghép đoạn bằng ffmpeg concat.
  3. Phụ đề theo `words.json`.
  4. Lower-third (tên Kin, thẻ chương).
```

**Đoạn mới:**
```markdown
# long16: engine master 16:9

**Trạng thái: ĐÃ CÓ v0** (`tools/vfx/long16/make.sh`, `loud.py`). F1 cứng 1080×1920 nên tách module riêng, không sửa F1 (luật 0b).

## v0 đang làm được gì (`make.sh <job_dir> --src <file> --start S --dur D`)
- Kiểm đầu vào: chặn khi có `.agents/STOP` hoặc đĩa trống < 10 GB; giữ khoá `.claims/render/long16-render.lock`; tự lưu bản cũ `master-16x9.vN-prev.mp4`.
- Hình 16:9: probe HDR (`arib-std-b67`/`smpte2084`) và tone-map `mobius` về SDR BT.709; scale + pad `1920×1080` 30 fps (màu pad `#1F2B5B`).
- Tiếng: tách 48 kHz stereo, chạy `loudnorm` 2 lượt qua `loud.py` (`-16 LUFS`, true peak `≤ -1,5 dBTP`, tự hạ gain nếu vượt), mux AAC 192k → `out/master-16x9.mp4`.
- **Chưa có ở v0 (để v1 trước 24/12):** cắt khoảng lặng/concat từ `prep_cut.py`, phụ đề `words.json`, lower-third và b-roll HyperFrames.
```

---

## 5. Nối 2 ghi chú mồ côi vào `map/00-bat-dau.md` (giữ nguyên 149/150 dòng)

- **Bằng chứng:** `wc -l map/00-bat-dau.md` = `149`. Hai ghi chú mồ côi là `map/quy-trinh/trung-thuc-va-nghiem-thu.md` và `map/cong-cu/ref-scan.md`.

### 5a. Nối `[[trung-thuc-va-nghiem-thu]]` (dòng 93)
**Đoạn cũ (`map/00-bat-dau.md:93`):**
```markdown
| [[chuan-harness]] · [[den-bao-context]] | Chuẩn bảy khu (ngân sách byte) · bốn mức đèn context · sáu cổng §13 bản đầy đủ ([[cong-quy-trinh]]) |
```

**Đoạn mới (`map/00-bat-dau.md:93`):**
```markdown
| [[chuan-harness]] · [[den-bao-context]] · [[trung-thuc-va-nghiem-thu]] | Chuẩn bảy khu · đèn context · sáu cổng §13 ([[cong-quy-trinh]]) · báo cáo trung thực |
```

### 5b. Nối `[[ref-scan]]` (dòng 104)
**Đoạn cũ (`map/00-bat-dau.md:104`):**
```markdown
| [[chon-skill]] | Việc nào dùng skill nào, cách tra `skill-router.sh` |
```

**Đoạn mới (`map/00-bat-dau.md:104`):**
```markdown
| [[chon-skill]] · [[ref-scan]] | Việc nào dùng skill nào (`skill-router.sh`) · quét repo tham chiếu 3 hãng |
```

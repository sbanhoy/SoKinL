# Hướng dẫn quay để đưa vào studio (Video Kit VN)

Mục tiêu: quay **một lần**, đủ nguyên liệu cho pipeline tự cắt, tự phụ đề, tự ghép.

---

## 1. Quay bao nhiêu?

| Khối | Nội dung | Thời lượng thô |
|---|---|---|
| A. Hook | câu mở đầu, nói thẳng vấn đề | 10–15 giây |
| B. Thân | 3–5 ý chính, mỗi ý 1–2 câu | 60–90 giây |
| C. CTA | kết + hành động | 10–15 giây |
| D. B-roll | 6–8 cảnh tay/màn hình/sản phẩm | 3–5 giây/cảnh |

Tổng thô **3–5 phút** là đủ cho 1 video 30–45 giây. Quay dư luôn tốt hơn thiếu — máy cắt sẽ bỏ phần thừa, không bỏ phần hay.

## 2. Máy và khung hình

- Dọc **1080×1920**, 30fps (60fps cũng được, pipeline tự hạ). **Không quay vuông hay ngang** nếu muốn giữ nguyên khung.
- Khung: **ngực trở lên**, mắt ở 1/3 trên. Chừa **300px dưới đáy** trống (caption và UI TikTok sẽ nằm đó).
- Khoá phơi sáng và cân trắng; không zoom khi đang nói.
- Nền đơn giản (1 màu/tường), không có vật chuyển động phía sau.
- Sáng: cửa sổ hoặc đèn softbox **trước mặt**, không ngược sáng.
- Điện thoại: quay 4K nếu máy nóng nhanh thì 1080p; **khoá ống kính**, không dùng filter đẹp da của app.

## 3. Tiếng — phần quan trọng nhất

Chọn 1 trong 2:

**Cách A — thu tiếng riêng (khuyến nghị).** Mic (lav hoặc USB) cách miệng 20–30cm, phòng ít vang (treo chăn/mở tủ áo). Xuất **WAV 48kHz mono**, đỉnh khoảng **−12 dBFS**. Quay hình và thu tiếng cùng lúc, sau đó em sync theo tiếng vỗ tay.

**Cách B — tiếng máy ảnh.** Được, nhưng phải **im phòng**: tắt quạt, điều hoà, không gõ bàn. Đặt máy cách 1–1.5m.

Quy tắc đọc:
- Câu **≤ 14 từ**. Hết câu **nghỉ 0.5 giây** — pipeline dựa vào khoảng lặng này để cắt.
- Vấp thì **đọc lại cả câu**, đừng cắt giữa câu.
- Không "ừm", không "à"; không cười giữa câu.
- Đầu mỗi take **vỗ tay 1 cái** (em dùng để sync hình–tiếng).
- Đọc đúng số liệu, đúng tên riêng — caption lấy từ lời nói, sai ở miệng là sai trên hình.

## 4. Đặt tên và cấu trúc thư mục

```
du-an-01/
├── script.txt          # 6–10 câu anh sẽ đọc (mỗi câu 1 dòng)
├── raw/                # quay chính, đúng thứ tự
│   ├── A001.mp4        # hook
│   ├── A002.mp4        # thân
│   └── A003.mp4        # CTA
├── voice/voice.wav     # nếu thu tiếng riêng
└── broll/              # 6–8 clip rời (nếu có)
```

- Chỉ dùng `A-Z a-z 0-9 - _`, **không dấu, không khoảng trắng**.
- Tên file tăng dần = thứ tự ghép.
- Không gửi qua Zalo/WhatsApp (nén mất chi tiết). AirDrop thẳng từ máy quay, hoặc copy vào folder trên Mac.

## 5. Gửi gì cho studio

1. Đường dẫn folder dự án (ví dụ `/Users/.../du-an-01/`).
2. `script.txt` nếu có.
3. Style muốn dùng: `bang-kem` · `studio-toi` · `bao-giay` · `avatar`.

Chạy:

```bash
cd video-kit-vn
python3 studio/run.py --src du-an-01/raw --style bang-kem --out out/du-an-01 --offline
```

Ra: `master.mp4` (9:16), `captions.srt`, `edl.json`, `capcut/` (mở bằng CapCut để sửa tay).

## 6. Checklist 30 giây trước khi bấm quay

- [ ] Điện thoại/máy đã khoá phơi sáng, 1080p30, dọc
- [ ] Mắt ở 1/3 trên, đáy khung trống 300px
- [ ] Mic cách 20–30cm, đã test 5 giây và nghe lại
- [ ] Quạt/điều hoà đã tắt
- [ ] `script.txt` để trước mặt, câu ngắn, có chỗ nghỉ
- [ ] Vỗ tay 1 cái rồi bắt đầu nói

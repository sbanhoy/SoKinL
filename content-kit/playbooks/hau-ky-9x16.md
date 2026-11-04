# Playbook — hậu kỳ clip 9:16 từ footage tự quay (bản dùng được, có số)

Rút từ research 2026-11-02 (8 nguồn, xem cuối) + lần áp thật vào `footage-bum-danh-van-9x16` (v8 → v9).
Mọi con số dưới đây là thứ đo được bằng ffmpeg, không phải khẩu vị.

## 0. Thứ tự ưu tiên (tác động / chi phí)

1. Cắt theo lời (0đ, ăn tiền nhất) → 2. Grade trung tính + rolloff highlight → 3. Loudness −14 LUFS + duck nhạc
→ 4. Một hệ chữ, hai cỡ, trong safe zone → 5. Push-in 3–6% có easing → 6. Bảng đánh vần chỉ xuất hiện đúng 2 lần.

## 1. Color — đo trước khi chỉnh

```bash
# đo ám màu + phơi sáng từng đoạn cắt (YAVG/UAVG/VAVG/SATAVG)
ffmpeg -ss <start> -t <dur> -i src.mp4 -vf "signalstats,metadata=print:file=-" -f null -
```
- Ngưỡng: da 55–70 IRE; highlight ≤245; black point 8–12 (tuyệt đối không 0).
- Lệch màu: U<128 = ngả vàng/lục, V>128 = ngả đỏ. Sửa **hue trước**, rồi mới tăng saturation.
- Chain dùng thật (đã kiểm):
  `scale=1080:1920:flags=lanczos,crop,eq=brightness=±b:contrast=1.06:saturation=1.10,colorchannelmixer=bb=1.09:rr=0.995,curves=master='0/0.03 0.25/0.23 0.5/0.51 0.75/0.775 0.92/0.90 1/0.95',vibrance=0.06,unsharp=5:5:0.3`
- **Khớp phơi sáng từng đoạn** (shot matching): `brightness = (Y_target − Y_đo)/255`. Đo lại sau khi grade,
  mục tiêu spread Y ≤ 2. Thực tế v9: spread 8,4 → 2,8.
- Không đổ LUT teal-orange; nếu cần rolloff thì Kodak 2383 ở 25–35%.

## 2. Motion

- Push-in 3–6% (trần 1,08 khi nguồn 720p), **easing smoothstep**, bắt đầu sau 2 frame, kết thúc trước 2 frame:
  `u=clip((on-2)/(N-4),0,1); z=1+a*(u*u*(3-2*u))`.
- Zoompan tuyến tính (`1+a*on/N`) là lỗi phổ biến nhất — mắt thấy "camera đang zoom".

## 3. Audio

```
highpass=f=90,equalizer=f=320:w=1.2:g=-2,afftdn=nr=8:nf=-45,
acompressor=threshold=-18dB:ratio=3:attack=8:release=150,
afade in 0.04s / out 0.06s mỗi đoạn   # chống click ở mối cắt
```
- Nhạc: `volume=0.16` + `sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350` (nhạc tự hạ khi có lời).
- SFX: whoosh −18 dB ở cut lớn, pop −20 dB khi card hiện, ting khi kết — 2–4 cái/10s, không boom mỗi cut.
- Đích: −14 LUFS integrated, TP ≤ −1,5 dBTP. Loudnorm **2 pass** (đo → gain → đo lại bù limiter).

## 4. Chữ & an toàn khung

- Subtitle 92–100px (≈5% H), tối đa 2 dòng, ≤30 ký tự/dòng; bảng đánh vần 150–180px.
- Safe zone TikTok 1080×1920: chừa top 108, bottom 320, right 120 → đáy chữ ≤ y=1600.
- Highlight từng từ: đổi màu 2 frame + scale 1,00→1,04→1,00 trong 6 frame, ease-out. Không bounce/xoay.

## 5. Năm lỗi làm clip trông nghiệp dư

Crush đen/cháy trắng · LUT teal-orange full · cắt đều theo đồng hồ · nhạc to hơn giọng · chữ nhảy/che mặt/ngoài safe zone.

## 6. Nguồn

ffmpeg-cookbook (color) · toneloupe (flesh line) · nalar.dev (khử nhiễu giọng) · 43frames (Ken Burns)
· readyform (pacing short-form) · filmdaft (J/L-cut) · editingdrag (lỗi grade) · pod2reels (safe zone TikTok).

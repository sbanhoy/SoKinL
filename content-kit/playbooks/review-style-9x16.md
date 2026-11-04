# Playbook — gu & style hậu kỳ clip "review" 9:16 (áp được cho mọi clip có người nói)

Tổng hợp từ 10 nguồn thực hành (2026-11-02), đã áp thật vào `concat-danh-van-9x16` (v2-style).
Số nào đo được thì ghi số, số nào là khởi điểm thì ghi "khởi điểm".

## 1. Bảy mẫu lặp lại ở clip viral
1. **Punch-zoom** 108–125% trong 4–6 frame, **chỉ ở câu chốt**, trả về 100% ngay. Zoom mỗi câu = nghiệp dư.
2. **Cắt nhảy có B-roll chắn** 0,5–1 s cùng khung, nếu không cắt nhảy đọc thành lỗi.
3. **Chữ bật đúng nhịp nhấn**, không đợi hết câu; cụm khoá bật thành card 1,2–2 s.
4. **Sticker bám vật thể thật**, 1 cái/lần, không dán giữa màn hình.
5. **Progress dots/bar** ở 8–10% chiều cao ("còn 2 mục nữa").
6. **Before/after wipe** 8–12 frame, cùng góc máy/ánh sáng.
7. **Countdown/số đếm** mỗi số một beat.

## 2. Caption
- Cỡ: sàn 75–86 px; thực dụng **88–110 px** trên khung 1080×1920 (≈5% chiều cao).
- 3–6 từ/dòng, ≤2 dòng, ≤90% chiều rộng; 1 ý/khung.
- Trắng #FFF + stroke đen 20–40% + shadow; hộp nền chỉ khi nền rối.
- Vị trí **55–60% chiều cao**, canh giữa; tránh 20% phải và 25–30% dưới (UI).
- Nhịp: caption đầu ≤0,3 s; **≤2 s/cụm**; quy tắc 0,3 s/từ; highlight 1–2 từ/khung.

## 3. Nhịp
- Shot TB: TikTok 1,5–3 s · Reels 2,5–4 s · Shorts 3–5 s.
- 3–6 điểm đổi hình/10 s; quy tắc "có gì đó đổi mỗi 1–3 s".
- Speed ramp chỉ cho reveal; **cấm ramp lời nói**.
- Hard cut mặc định, cắt sớm 1 frame trước beat.

## 4. Âm thanh
- SFX: whoosh (chuyển cảnh, <0,3 s), pop (chữ/giá hiện), ding (số), boom (reveal), record-scratch (đảo ý).
- 1 SFX/điểm cắt, trần 2; đặt sớm 0–2 frame.
- Mức: voice peak −6 dB · nhạc −22…−26 dB (thấp hơn giọng 15–20 dB) · SFX −20…−25 dB.
- Nhạc 90–120 BPM (kể chuyện), 120–140 BPM (hype); duck 4–8 dB; đích −14 LUFS, TP ≤ −1 dBTP.

## 5. Màu
- Premium: highlight <100 IRE, shadow >5 IRE, da 60–70 IRE, sat 105–120%, ấm +3…+5,
  **1 LUT ở 40–60%** (không stack), vignette ≤10% hoặc bỏ, sharpen nhẹ.
- Authentic: black lift, contrast thấp, grain 3–8%, sat 95–105%, không vignette.
- Cả hai đều chết nếu mỗi cảnh một nhiệt màu → **khớp phơi sáng/nhiệt màu từng cảnh bằng số đo**.

## 6. Đồ hoạ đè
- Đáng dùng: tag giá, điểm số, bảng so sánh, checklist, progress dots, lower-third.
- Font geometric sans bold; số dùng tabular. Bo góc 12–24 px (1–2% chiều rộng), padding 32–48 px.
- Bóng `0 8px 24px rgba(0,0,0,.35)` + stroke 2–4 px.
- Hiện: 0,3 s/từ, tối thiểu 1,2 s; giá/điểm 1,5–2,5 s.

## 7. Năm lỗi nghiệp dư
Hook chậm (2 s đầu quyết định) · nhồi hiệu ứng (zoom spam, SFX mỗi 2 s) · caption che mặt/quá dài
· jump cut lệch nhịp nói · màu hỏng (LUT full, da ám cam, đen bệt) hoặc chữ ngoài safe zone.

## 8. Nguồn
shortzly (pacing, sound design) · polarisugc (retention) · videowizardtools (caption settings)
· blitzcutai (font TikTok, safe zone) · reelsaudio (LUFS) · blitzreels (color IRE)
· onecraft (chuẩn BBC phụ đề) · cutup (lỗi giữ mất người xem).

# Rule Book — bổ sung sau lượt 2 + nhận xét 12 cặp của anh (30/11/2026)

Nguồn: lượt 2 (clip anh tự quay bằng điện thoại, "Trả tối thiểu thẻ tín dụng", anh duyệt bản thử 30/11; chấm độc lập tầng 3 13/15, bám sát 30/34) + lời anh 30/11 khi so bảng 12 cặp lượt 1 + số đo của điều phối. **Thứ tự thắng:** lời anh > file này > `Rule Book - bo sung luot1.md` > `Rule Book.md`.
Chi tiết + số đo: PC `jobs\2026-11-15-minimal-talking-head\luot1\qc\p5_v5\nhan_xet_anh_3011.md`, `luot2\BAO_CAO_DONG_GOI.md`, `status.md` (khối 30/11).

## A. Chữ lời nói — preset chữ v2 (anh 30/11: "nét chữ tác giả mềm mại, thanh hơn"; "mean? từ mờ sang rõ")
1. **Nét dòng dẫn 300 trên MỌI nền** — thay L14 cũ ("400 trên nền nhiều chi tiết", luật tự đặt, trái nguồn). Đo: nét / chiều cao chữ x ≤ 0,13 (tác giả 0,12; Urbanist 400 = 0,16).
2. **Cỡ to hơn:** cảnh cận, câu dẫn 1 dòng **70 px** (rộng ~59 % khung như tác giả; 58 px cũ chỉ 50 %); dòng dẫn cảnh trung **52 px** (cũ 44).
3. **Mỗi từ hiện bằng nhoè thấy được:** nhoè 14 px → 0 **tuyến tính 220 ms**, độ rõ 0 → 1 **outQuad 150 ms** (tác giả: từ còn nhoè mà đã thấy ~6 khung). Bản cũ 8 px outCubic 150 ms chỉ nhoè được 1 khung → anh thấy "không có hiệu ứng". **Tốc độ nói không phải lý do** (cặp 6 hai bên cùng 3 từ / 0,30 s).
4. Mã: `remotion/src/gu/presetChuV2.ts` (`PRESET_CHU_V2`) + 3 tham số mới của `<GuText>` (`wordBlurMs`, `wordBlurEase`, `wordFadeEase`; không ghi = như cũ, lượt 1–2 không đổi). Dựng thử: `src/thu/Cap6Thu.tsx` (Cap6Cu tái tạo đúng lượt 1 v3; Cap6V2 = preset mới).
5. **Bộ kiểm** `checks/check-mth-chu.py` (C1 nét, C2 bề ngang, C3 số khung nhoè) — chạy trên ≥ 3 khối chữ mỗi video (1 cận, 1 trung, 1 hook). Đổi font (vd Be Vietnam Pro) phải đo lại C1, chỉnh cỡ/nét theo số.
6. **Ngắt dòng theo tác giả**; không để từ 1 chữ cái đứng lẻ đầu/cuối dòng (cặp 12: "dopamine is / a critical component" → "and dopamine is a / critical component").
7. **Video tiếng Việt: Be Vietnam Pro** (OFL) — Urbanist thiếu 70 ký tự Việt. Chọn qua `setVideoFont(BE_VIET_VIDEO)` trong Main của video.

## B. B-roll + toàn màn hình
8. **B-roll = người thật đang làm đúng việc của từ khoá, nhận ra trong 1 giây** (anh 30/11, cặp 8: "người ngồi tập trung vào laptop, đúng nghĩa focus"). **Sửa luật D15 lượt 1** ("tránh stock người ngồi nhìn máy"): khi từ khoá là trạng thái của người (tập trung, học, mệt, vui…) thì cảnh người đó là đúng nghĩa. Cận chi tiết (đầu bút, dây đàn) chỉ là cảnh chèn SAU cảnh có người; không dùng cận nhoè làm hình duy nhất (cặp 3: tác giả người cầm kính lúp làm đồ tỉ mỉ, mình cận đàn nhoè).
9. **Thuật ngữ mới → cảnh toàn màn hình** như tác giả (cặp 9 "catecholamines": nền kem + viên hình minh hoạ); không thay bằng viên chữ trên người nói.
10. Nền kem: tác giả có **vệt sáng cam ấm phía sau vật** (cặp 4, 5, 11); nền mình phẳng hơn → MẶC ĐỊNH thêm, chưa dựng thử.
11. Chủ đề không có kho B-roll (tài chính Việt Nam): lượt 2 0 % B-roll → bị trừ điểm. Trước khi dựng: tìm clip có license hoặc đề nghị anh quay cảnh tay/vật thật (≥ 4 cảnh 2–3 s); không có thì ghi lệch tỉ lệ có lý do.

## C. Footage anh tự quay bằng điện thoại (lượt 2)
12. **Cắt tiếng: `scripts/p1d_auto.py`** — "đảo tiếng" (ngưỡng = nền p12 + 6,5 dB), khoảng nghỉ đích phẩy 0,30 s / hết câu 0,52 s / chuyển ý 0,70 s, **giữ hơi thở**, đứng hình + tiếng phòng chỉ ở mép cắt giữa đảo. Chạy CÙNG vòng chỉnh `p1i_n6.py` → `gap_adjust.json`; **không chạy p1d_auto một mình** (30/11: ra cutplan 103,5 s lệch mốc).
13. Bộ kiểm cũ giả định footage podcast sạch → ép ra kết quả xấu mà vẫn xanh: nghe-nhịp nay lấy ngưỡng `min(nền + 20, giọng − 12) dB`; luật mắt Y 400–560 thành INFO bằng `--mat-info "<lý do>"` khi máy quay thấp. **Không phóng khung cắt đỉnh đầu, không rút khe nghỉ < 0,25 s để qua bộ kiểm.**
14. Khung 9:16 từ nguồn ngang 1080p: giữ **trọn chiều cao** (phóng 1,778×), tâm đầu X 0,46–0,52.
15. Giọng điện thoại ~−27 LUFS phải bù ~+22 dB → nền ồn lên ~−34 dBFS: skill **chưa có bước giảm ồn** — thêm sau khi A/B có anh nghe.
16. Chọn lời từ bản quay lan man (4 phút 42 → 25 đoạn) là việc phán đoán nặng nhất, không giao model rẻ; nhiều chỗ phải cắt giữa tiếng (11 mép). → Quay theo bản gọn ~80 s.
17. **Hướng dẫn quay** (chỉ quay lại mới sửa được): máy ngang tầm mắt (cằm không quá Y 80 %), áo trơn tối, nền tối hơn mặt / tắt đèn trần, mắt nhìn gần ống kính, quay dọc hoặc 4K, đọc theo bản gọn. Mẫu: PC `ANH LONG\kich-ban-quay\2026-11-29-luot2-ban-gon-tu-loi-anh.md`.

## D. Người làm + người chấm
18. Model rẻ (Sonnet) dựng được P1–P5 theo đề hẹp, rẻ hơn rõ (lượt 2 ~16–18 % hạn mức tuần Pro; lượt 1 toàn Opus ~40 %), nhưng **tối ưu theo bộ kiểm** → điều phối soi lưới khung là bước bắt buộc, không giao.
19. Điều phối ra số trong đề phải đối chiếu vùng an toàn trước (30/11: "đáy chữ ≤ 90 %" sai → trượt Q04; đúng là ≤ 1680 px).
20. **AI chấm ngoài (Gemini, ChatGPT…): đưa ảnh KHÔNG ghi bên nào là mình, thước "giống tác giả"**, không phải "đẹp". 30/11 cả hai khen chính những chỗ lệch nguồn (bỏ nhoè chữ, đổi thẻ tên, nhuộm B-roll); Gemini tả sai cảnh tác giả. Mắt anh là thước cuối.

## E. Sau lần DSH thử skill (30/11, task `mth-dsh-thu1/2-3011`)
21. **V05 (rộng ≤ 864 px) thắng F09 (tỉ lệ nhấn/dẫn 2,5–3).** Cụm nhấn dài không vừa ở 96 px trở lên thì tách cụm nhấn thành 2 dòng, không thu dưới 96 px.
22. Mọi cảnh bọc `<LookProvider look={makeLook(ACCENT_BRIGHT, ACCENT_DARK)}>` — thiếu thì màu rơi về LOOK_A (cam), không báo lỗi.
23. Từ 30/11 `SpeechStack` truyền đủ tham số preset v2 (`wordBlurMs`, `wordBlurEase`, `wordFadeEase`, `leadFadeMs`); trước đó phải dựng 2 tầng bằng `<GuText>` trực tiếp (mẫu `src/thu/DshCap12.tsx`).
24. Bộ kiểm `check-mth-chu.py` C1 (nét/chữ x ≤ 0,13) chỉ tin được ở chữ ≥ 60 px: dòng dẫn 52 px đo 0,17 vì cách đo (chấm chữ i, điểm ảnh mép) — đã vá 30/12: nguyên nhân là chấm i và dấu thanh bị tính là chữ, nay bỏ ra; ca thử 42–110 px đạt trên chữ vẽ thử, chưa thử lại trên video hiệu chuẩn gốc.
25. DSH (DeepSeek Flash) **chỉ được đọc** thư mục skill tới 15/12 (AGENTS.md §16; 30/11 DSH dừng đúng luật dù đề ghi "anh cho phép"). Giao DSH viết mã vào `.agents/runs/<id>/`, Claude Pro chép vào skill + dựng + chấm. Kết quả lần đầu: 10,6 phút, mã dịch được ngay, đúng preset + ngắt dòng + vị trí, tự tìm ra 5 chỗ tài liệu thiếu (đã vá ở 21–23).

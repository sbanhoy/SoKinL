# Rule Book — bổ sung sau lượt 1 (26/11/2026)

Nguồn: lượt 1 (clip podcast Modern Wisdom/Huberman), v1 → v6, anh nghiệm thu 26/11; chấm độc lập v6 tầng 3 19/20, bám sát 33/34. Khi mâu thuẫn với `Rule Book.md` thì **file này thắng** (mới hơn, có lời anh). Chi tiết + số đo: PC `jobs\2026-11-15-minimal-talking-head\status.md` (khối 25–26/11), `luot1\qc\p5_v5\cham_tang3_v5.md`.

## A. Nhìn bản gốc từng clip trước khi chọn nền
1. Rule Book (16/11) ghi nền tối + chữ trắng; nhưng ở clip lượt 1, tác giả dùng **nền kem sáng ở 4/4 cảnh toàn màn hình** (độ sáng TB 213–222) và **cụm nhấn vàng chuyển sắc** (~(245, 236, 168)). Anh chọn 25/11: **"Kem sáng, nhấn vàng"**. → Luật: đo cảnh toàn màn hình của chính video tác giả tương ứng rồi theo; không áp một nền cho mọi clip.
2. Màu phụ đã dùng (khai ở `look.md`, mục L12): CREAM #F0E9E2, CREAM_SHADE #E2D8CB, GOLD_HI #FFF6C8, GOLD_LO #E6D07A, cạnh 4 token cũ. **Vàng tính là màu nhấn: ≤ 5 % khung** ở mọi khung (chữ "focus" to dễ vượt).
3. Nền kem có hạt tĩnh rất nhẹ (±1–2 mức) chống vòng bậc màu khi nền tảng nén; giữ sáng TB 212–216.

## B. Người nói + chuyển cảnh
4. **Tâm đầu** ở X 0,46–0,52 khung (tác giả 9/9 cảnh), không bám mũi (quay ngang thì mũi lệch).
5. **BỎ 01/12/2026 (anh Long duyệt).** Luật cũ "vào cảnh nhoè → nét 200 ms ở mọi điểm cắt (tác giả 18/19)" sai chuẩn. Theo Rule Book T01, cắt cứng là mặc định: máy chặn nếu dưới 60 % điểm cắt là cắt cứng (CD4), chuẩn đo được 68-84 %. Nhoè chỉ khi hình có đổi, và không quá 3 lần hình không đổi (CD5); chữ không nhoè theo.
6. **Thẻ tên:** chữ lộ ngay từ điểm cắt (vạch có sẵn) để đủ 2,5–3,5 s khi dòng ngắn.
7. **Chữ sau đầu ("focus"):** lúc vào bị đầu che **~1/5** (17–21 %), đầu chuyển động để lộ dần trong ~0,5–0,6 s, sau đó 0 %. Matte người dựng từ footage **100 %** rồi phóng theo cỡ cảnh (matte trên bản phóng 110 % dính thanh cửa sổ).
8. Cảnh cận: chữ dưới cằm Y 78–86 % là **lệch chấp nhận** (tác giả cũng Y 82–84 %).
9. Cửa kính/nền sau lưng không sáng hơn da mặt (hạ sáng vùng cửa nếu cần; `pipeline\dimwin.py`).

## C. Toàn màn hình (nền kem)
10. Không để khung đầu cảnh trống: vật có sẵn ở khung 0 (mờ ~0,6) rồi **bật đúng mốc lời**; không để nửa khung trống với chữ lẻ ở góc.
11. Diện tích nội dung 12–26 % khung (đo ở 60 % cảnh); chuyển động vật vượt vạch 8–10 khung, không nhảy 3 khung.
12. Nhãn nằm trên vật di chuyển: bộ kiểm Q24 đo hộp ở khung cuối → báo sai; đo tay trên mọi khung (chữ trắng / viên ACCENT_DARK ≈ 7,5:1).

## D. B-roll
13. Grade về **sáng TB 45–120, tông nâu ấm** (R ≥ G ≥ B). Đổi 01/12/2026 (anh Long duyệt): bản cũ 33–45 làm B-roll tối hơn chuẩn đo được (71–89).
14. Mỗi cảnh **1 đồ hoạ chỉ dẫn có nghĩa** với lời (khung bám, vòng sáng, mũi tên, gạch chân, huy hiệu đếm "1" "2"); **không lặp cùng một kiểu > 2 cảnh**; vòng/khung không vẽ ngang mặt người.
15. Clip phải có **"chuyện"** (hành động khớp lời); tránh stock người ngồi nhìn máy. Không dùng clip gần giống asset tác giả (vd Pexels 8745115).
16. Số vào bằng nhoè → nét như chữ khác; **không lăn số** (lộ chữ số cắt nửa).

## E. Tiếng (anh nghe và duyệt 26/11)
17. **Không tăng tốc giọng.** Nghỉ cuối câu 450–600 ms, nghỉ lớn (S) 600–800 ms, giữa vế 250–350 ms (`luot1\work\p1\nhip_v5.json`).
18. **Giữ hơi thở thật** trong khoảng nghỉ; khoảng nghỉ im tuyệt đối nghe giả ("mất đi hơi thở người nói"). Thiếu thì chèn hơi thở thật của chính người nói (`pipeline\p1h_hoitho.py`), ~28 dB dưới giọng.
19. Cắt theo mốc whisper dễ mất đuôi từ → đo biên bằng phổ (`WORD_FIX`).
20. **Nhạc ~18 dB dưới giọng** (trung vị 400 ms), **đều**, không né theo từng từ ("nhạc quá nhỏ" khi chênh 30 dB). **Từ 01/01/2027 mức là 16,4 dB (L13, `nhan-xet-tham-my-anh-long.md`).**
21. **SFX** đỉnh đúng bảng SKILL P4.3 (−9…−19 dBFS), áp mức một lần, có thân 200–4000 Hz (loa điện thoại); 15–18 cú / 60 s.
22. Content ID nhạc phải kiểm trước khi đăng ra ngoài.

## F. Quy trình
23. Bộ kiểm xanh chưa phải xong: tai/mắt anh và chấm độc lập (agent không dựng) là thước cuối. Bộ kiểm làm ngược ý anh thì sửa bộ kiểm (ghi lý do + ca thử ngược), không sửa sản phẩm cho qua.
24. Sửa sau khi đã duyệt tiếng: **không đổi mốc thời gian** (SFX + nhạc canh theo).

# Skill con 4 · SFX + nhạc nền

**Áp cho:** giọng, SFX, nhạc nền, master (P4).
**Lựa chọn của AI:** đọc nội dung → quyết định nhạc nền hợp thế nào rồi sinh nhạc, 3 lựa chọn: **ACE-Step**, **Google music (Flow)**, hoặc **anh tự tạo trên Flow Music** rồi gửi link (L13); SFX theo nghĩa từng cảnh, có khoảng lặng chủ ý; **áp luật chống lối mòn an toàn** (luật L6 `S/skill_knowledge/nhan-xet-tham-my-anh-long.md`). Reel tác giả đã có nhạc thì chỉ SFX. Bộ kiểm âm thanh mẫu: `work/2026-12-12-brooks-thu/qc/check_am_thanh.py`. Trạng thái: SFX đã dùng (Brooks v6-sfx); sinh nhạc ACE-Step / Google music chưa nối vào quy trình.
> Tách từ `SKILL.md` ngày 18/12/2026 (anh Long duyệt); chữ giữ nguyên văn. `S` = `skills/minimal-talking-head`, `J` = thư mục việc của video. Luật chung (luật xưởng, 6 điểm dừng, «Không được làm») ở `S/SKILL.md`.

## P4 — Tiếng (D6)
1. `p4a_voice.py` (giọng −14 LUFS; giữ hơi thở) → `p4_sfx.py` (SFX tự tổng hợp, có thân 200–4000 Hz) → `p4c_cues.py` (**bảng cue theo mã cảnh — sửa cho video mới**; mỗi sự kiện hình ≤ 1 SFX, 15–18 cú / 60 s) → `p4d_master.py --music <nhạc> --locked video/visual_render_1080p.vN.mp4 --out vM --rel 16.4` (18 là mức cũ; anh tăng nhạc 20 % ngày 01/01/2027).
   **Áp L12 và L13** (`S/skill_knowledge/nhan-xet-tham-my-anh-long.md`): bảng tiếng theo vật trong cảnh, chỉ kêu trong khung B-roll; cao trào và chỗ lắng của nhạc theo cảnh.
2. Kiểm: `check-mth-p4.py --job J --master … --locked … --nhac 18 --sfx-nghe` · `check-mth-sync.py --job J --main <master> --manifest work/remotion/scene_manifest.json`. **Bẫy Y3 (30/11):** Y3 so CẢ khung master với nguồn; chữ burn-in + chuyển sắc đáy đậm (0,92) làm khung nào cũng khác (d ≈ 0,88) → trượt dù khớp. Đo lại trên dải trên ~42 % không chữ (bài thử DSH: 6/6 lệch ≤ 1 khung); Y1/Y2/Y4 mới là đồng bộ hình–tiếng thật. **Đã vá 30/12:** có `--manifest` thì bộ kiểm tự tìm mảnh phần trên trong khung gốc.
3. Bản xem nhanh 720p + bản chỉ giọng cho anh nghe. Em không nghe được: chỉ đưa số (LUFS, chênh, đỉnh). **Xong khi anh nghe và nói ổn.** Sửa sau khi đã duyệt tiếng: không đổi mốc thời gian.

## Tra nhanh
| Hạng mục | Giá trị |
|---|---|
| Tiếng | giọng −14 LUFS · nhạc 16,4 dB dưới giọng, đều · SFX đỉnh −9…−19 dBFS theo bảng Rule Book · AAC 48 kHz |

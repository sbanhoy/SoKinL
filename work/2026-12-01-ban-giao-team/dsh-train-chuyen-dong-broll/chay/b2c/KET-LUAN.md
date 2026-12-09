# KẾT LUẬN — B2c ghép cơ học theo `chon-opus.json`

- `kiem_video.sh` (CD4,CD5,CD7,BR1,BR2,BR3,BR4,BR5): **8/8 đạt**. CD4 62,50 % · CD5 1 lần · CD7 100 % · BR1 48,90 % · BR2 0 % · BR3 20,00 clip/phút · BR4 1,47 s · BR5 5,87 s.
- 4 chèn khớp đúng file của Opus; `in`/`out` trong `edl.json` bằng đúng số trong `chon-opus.json` (không lệch khung: so khung preview với khung nguồn tại in+0,5 s, lệch 0 khung là khớp nhất ở cả 4 cảnh, diff 2,4-3,0).
- `preview_540.mp4`: 540×960, 30 fps, 12,000 s, 359 khung, có tiếng (tương quan với A-roll 58-70 s = 0,9999).
- Không cảnh nào bị `blocked`: `out` của cả 4 clip đều nằm trong độ dài file (dài nhất dùng tới 16,0/50,68 s; 5,13/7,12 s; 13,87/14,51 s; 10,57/14,60 s).
- Lệch spec: không lệch về nội dung ghép. Chỉ khác thao tác: `dung.sh` ghi thêm trong `b2c/` (task cho phép ghi trong `write_scope`), `luoi.jpg` và `_tmp/` là ảnh soi, không có trong acceptance.
- Ảnh soi: `luoi.jpg` (giây 1,0 · 5,1 · 6,7 · 8,2 · 9,6 · 11,0).
- Không chạy M3 (bài này không có mục tự duyệt). Không nhận xét thẩm mỹ.

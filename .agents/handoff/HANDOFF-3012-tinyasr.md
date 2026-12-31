# HANDOFF 30/12/2026: thử tinyasr thay whisper

Anh Long giao: quét độc rồi test https://github.com/dkaraush/tinyasr (commit c2e03f2, Apache 2.0).

- Quét: ClamAV 0/78 file; mã không thư viện ngoài, không gọi mạng/tiến trình; strace lúc chép không mở kết nối mạng.
- Đồ thử `~/quet-tinyasr-VE8C`: ĐÃ XOÁ 31/12 (anh Long duyệt); kết quả giữ ở VPS `~/bak-tinyasr-3012/ket-qua`.
- WER tinyasr: Diamond Sky tiếng gốc 12,7 %; TT Genesis 4,9 %. whisper large-v3 int8: 65,6 % (tiếng gốc, bịa lời); 6,1 %.
- CPU giây: tinyasr 36 / 15; whisper 1175 / 947. RAM khoảng 150 MB / 3 GB.
- Mốc chữ tinyasr lệch giữa khoảng 0,15 s: vẫn cần can_moc.py. Yếu tên riêng, số điện thoại.
- Dây chuyền CHƯA đổi. Chờ anh quyết có thêm vào bước 2 của sokinl-tach-loi không.

## Cập nhật: anh Long duyệt 30/12 bỏ hẳn whisper
- ĐÃ thay trên VPS (`~/mth-env/venv`, `~/.sokinl/vieneu-env`): gói `faster_whisper` 1.2.1+tinyasr.1, nguồn `~/sokinl-ws/tools/nghe-tinyasr`. Đã xoá model whisper large-v3, small, large-v3-turbo.
- Sau khi bù mốc và nghe lại chỗ rơi lời: chữ sai 11,8 % / 4,9 %; mốc lệch giữa 0-10 ms so chuẩn (hằng số bù đo trên chính 2 clip này).
- Chưa đụng: Javis (tai nghe riêng, luật không sửa mã), whisper trên Mac. Nhạc hát: tinyasr không ra lời.
- Chưa commit. Bản cũ: VPS `~/bak-tinyasr-3012`. Danh sách gói cũ: `~/bak-tinyasr-3012/ket-qua/freeze-*.txt`.
- 31/12: độ chắc từng chữ = so hai lượt nghe (lượt hai chậm 6 %), khác nhau thì p 0.4; bắt được 18 % / 30 % chữ sai, chủ yếu tên riêng và số. Kit nhà đất, clip-asr Studio, ghep-clip-bds đã chạy thử với máy mới (chưa dựng trọn video, chưa bấm thử trên Studio).
- Hồi quy đã biết: clip nhạc hát trong Studio (`clip-kit.mjs`) và `dance-lyric-fx` không ra lời.

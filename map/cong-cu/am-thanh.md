---
loai: cong-cu
cap_nhat: 2026-12-27
nguon: kiểm Mac 25/11 ($WS/music-lib, ~/.sokinl, engine F1 cũ), CLAUDE.md (PC) mục chuẩn sản xuất, kế hoạch v3 mục 3 và 7.2
chu_so_huu: chi-huy
---
# Âm thanh: giọng, phụ đề, nhạc

Tất cả chạy local, không tốn phí.

## Giọng đọc TTS (VieNeu)
- Môi trường: `~/.sokinl/vieneu-env` (gói python `vieneu`). Mẫu thử: `~/.sokinl/vieneu-test.wav`.
- Mỗi video chỉ MỘT miền (vd miền Nam `--region=nam`). Câu ngắn, ngắt nghỉ nhiều.
- Với kênh Kin: TTS KHÔNG đọc lời chính, nhất là nội dung tài chính (rủi ro inauthentic). Anh thật dẫn bằng giọng thật. TTS chỉ cho kit b-roll nếu chỉ huy cho phép.

## Nhận dạng lời (tinyasr, bỏ whisper 30/12/2026)
- **Máy chép duy nhất: tinyasr** trên VPS (anh Long 30/12). Chương trình + model ở `~/ext/tinyasr`, mã và `cai.sh` ở `~/sokinl-ws/tools/nghe-tinyasr/`. Gói Python vẫn tên `faster_whisper` (bản `1.2.1+tinyasr.1`) để kit cũ chạy tiếp. Có tiếng Việt, Anh, Tây Ban Nha, Ý, Bồ Đào Nha.
- Dựng lại môi trường giọng (`setup-vieneu.py --align`) từ đầu sẽ kéo whisper về: chạy `cai.sh` sau đó.
- Các dòng dưới là hồi còn whisper trên Mac, chỉ để tra.
- Whisper: `/opt/homebrew/bin/whisper`, model `medium`, tiếng Việt, mốc từng từ + `glossary.json`.
- Model faster-whisper dùng chung: `~/.sokinl/models/whisper` (có `faster-whisper-medium` và `faster-whisper-small`). Cả thư mục `~/.sokinl` nặng ~2,8 GB, GIỮ (lô D).
- Có model faster-whisper trùng ở nơi khác: gộp ở lô B, phải `grep download_root|HF_HOME` trước khi xoá.
- long16 dự kiến dùng whisper để kiểm phụ đề khớp lời: [[long16]].

## Nhạc nền
- Thư viện: `$WS/music-lib/` (`moods/`, `manifest.json`, `MUSIC-LICENSE.md`, `gen-moods.py`).
- Hiện có 5 bản, tất cả synth CC0 tự sinh bằng thuật toán: comic-hype, explainer-ambient, farm-acoustic, sales-south-96, tech-hype.
- Ít bản, cần thêm nhạc có license rõ. Nhạc/ảnh/font phải rõ license (luật chung).

## Tiếng động (SFX) cho hiệu ứng chữ
- **ĐANG DÙNG (anh Long duyệt cả bảng 28/12/2026):** mỗi bộ trong 89 bộ chữ Melissa có tiếng riêng, `assets/reusable/hieu-ung/premium/melissaorta/tieng/README.md`. Chuyển cảnh và cú máy chưa duyệt tiếng. Bộ tiếng cũ (`skills/tieng-dong/kho/`, `dat-tieng.py`) anh đã chê, không dùng.
- Lý do: anh chê cả tiếng gắn từng chữ («không premium 1 chút nào») lẫn tiếng dâng dài («tào lao»); Claude không nghe được tiếng nên không tự chấm được.

## Chuẩn âm lượng
- Chuẩn nội bộ: −14 LUFS, true peak ≤ −1,5 dBTP.
- Chỉnh bằng `loudnorm=I=-14:TP=...:LRA=11` (có đo lại sau khi chuẩn hoá).
- Nhạc thấp hơn giọng 8–10 dB. Ngày 12/11 anh thấy mức 5,3 dB vẫn to; con số 8–10 dB là đề xuất của em (kế hoạch §3 dùng lại), chưa phải anh chốt, chỉnh tiếp theo ý anh.
- Lệch tiếng-hình dưới 40 ms. Giữ ngừng 120–300 ms giữa câu.
- Anh PHẢI nghe bản cuối (Claude không nghe được âm thanh).

## ace-step (ĐÃ XOÁ 22/12/2026, anh duyệt; tải lại bằng `tools/hf-fetch-ace-step.sh`)
- Đường dẫn: `$WS/ace-step-local` (~10 GB, nằm ngoài git).
- Là model sáng tác BÀI HÁT AI có lời. Chỉ dự án thử `work/framejam-slopcore` gọi tới.
- Kênh dùng `music-lib/`, nên đề xuất xoá (cần lại thì tải khoảng 8 GB). Xoá là R3: chỉ khi anh xác nhận, từng lệnh.

## Liên quan
[[kiem-chat-luong]] · [[long16]] · [[studio-kits]]

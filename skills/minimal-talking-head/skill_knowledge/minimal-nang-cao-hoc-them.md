# Học thêm video mẫu cho nhánh minimal nâng cao (16/12/2026, anh Long duyệt)

Dùng khi: có video mẫu mới đúng chuẩn Brooks (1 giọng, đồ hoạ phẳng) và muốn sổ phong cách dày thêm, nhất là nhóm còn mỏng (`bieu-do`, `minh-hoa-ben`, `duong-minh-hoa`, `cta-web`, `a-roll-nghe`).
Đầu ra cuối: cảnh mới trong `work/2026-12-01-minimal-nang-cao/vong2/so-phu.json` → Opus cập nhật `luat-phong-cach-minimal-nang-cao.md` (bảng nhóm, mức tin).

## Ai làm gì
- **Opus/chỉ huy (gu):** chọn video (soi lưới khung, cổng §0.5), với video thử thì chốt đáp án trước; soi cảnh DSH gắn `can_opus_soi`; cập nhật luật.
- **DSH (cơ khí):** phân tích từng video theo hướng dẫn, mỗi video 1 phiếu.
- **Script:** nạp sổ (chỉ nhận cảnh đã qua cờ).

## Các bước (lệnh chạy từ gốc repo)
1. Video vào `work/2026-12-01-minimal-nang-cao/reels/<id>.mp4` (dọc 9:16). Tải: `team/scripts/vong/tai_them.py` / `bo_sung_yt.py`.
2. Sinh phiếu từ mẫu `work/2026-12-01-minimal-nang-cao/team/scripts/vong/mau-l1.md` (thay `{{ID}} {{OUT}} {{VIDEO}} {{TIMEOUT_MIN}}=150 {{RISK}}=R1 {{MUC_TIEU_CHA}}=M2412-4X4 {{CANH_CAN_KIEM}}`; `OUT=work/2026-12-01-minimal-nang-cao/thu-35/<id>/l1`). Mẫu lệnh sed: `thu-35/chay-5.sh` và phiếu `.agents/tasks/mnc-t35c-*.md`.
3. `bash tools/scope-claim.sh claim <OUT>`; lấy gậy `node tools/brain/baton.mjs take --as <tên>`; chạy `BATON_AS=<tên> nohup bash ~/claude-bridge/run-task.sh <phiếu> &` (từ 16/12 tự đọc `timeout_min`; whisper CPU: tối đa 2 phiếu cùng lúc, ~45–110 phút/video). Nhiều video: sửa danh sách trong `thu-35/chay-5.sh`.
4. Xong: `bash ~/claude-bridge/verify-task.sh <phiếu>`. `phong_cach.json` `dat=false` → ghi lý do, không nạp.
5. Opus soi tờ khung `<OUT>/to-khung/canh_NN.jpg` của mọi cảnh `can_opus_soi: true` (và cảnh `khac`), chốt nhãn.
6. Nạp: `python3 work/2026-12-01-minimal-nang-cao/thu-35/nap_so.py <id> [canh=loai ...]` (canh=loai = nhãn Opus đã chốt; cảnh có cờ chưa soi bị bỏ). Sao lưu sổ trước: `cp vong2/so-phu.json vong2/so-phu.json.bak-<ngày>`.
7. Opus chạy lại số đo (nhịp, % a-roll, cảnh/nhóm, font, vị trí chữ) từ sổ + `canh.json`, cập nhật bảng «Bản 2» trong `luat-phong-cach-minimal-nang-cao.md`; ghi `JOB.md`; commit (`git add -f`, vì `work/` bị ignore).

## Tài liệu gốc
- Hướng dẫn DSH (bản chính 3.5.2): `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md`; lịch sử `KET-QUA-3.x.md`.
- Sổ + hàm nạp: `team/scripts/vong/so_phu.py`; cửa kiểm `cua_kiem.py`.
- Độ tin đã đo: 3.5.1 đúng 32/33 cảnh trên đáp án Opus (l8ek); cổng âm đúng 2/2 (udFt, _TP6). Lỗi còn gặp: sai không cờ 1 lần (chồng ảnh có mép → vat-chu, DSH gán minh-hoa-giua).
- Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md`.

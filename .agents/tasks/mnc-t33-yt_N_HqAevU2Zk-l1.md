# Task: phân tích 1 reel cho vòng tự học — lớp 1 (yt_N_HqAevU2Zk)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=180
risk=R1
approved_by=anh-long-0612-vong2
resource=normal
depends_on=
subagents=yes
constitution=
approved_at=2026-12-06T20:40+07:00
map_note=phieu tu sinh boi vong-mnc (Task 5), khong sua tay
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/**
qc=test -s work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/phong_cach.json
qc=python3 -c "import json,glob,sys;o='work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1';p=json.load(open(o+'/phong_cach.json'));assert p.get('dat') in (True,False);p['dat'] is False and sys.exit(0);c=json.load(open(o+'/canh.json'));assert isinstance(c,list) and c;assert len(glob.glob(o+'/to-khung/canh_*.jpg'))==len(c);assert all('phan_van' in x and 'can_opus_soi' in x for x in c);open(o+'/canh.md').read();open(o+'/loi_tu.json').read()"
-->

Phiếu do `vong.py` sinh tự động cho vòng DSH tự học. Không sửa phiếu; muốn đổi thì sửa mẫu trong `team/scripts/vong/`.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` (bản 3.3) — làm ĐÚNG hướng dẫn đó (§0 luật, §0.5 cổng phong cách, §1 loại cảnh, §2 quy trình kể cả 6b hỏi M3, §3 đầu ra, §4 tự kiểm).
**Model:** việc chính bằng DeepSeek (mặc định); MiniMax M3 chỉ qua `tu_duyet_m3.mjs` như §2 bước 6b (có `--hop-le`), không in khoá.
**Không mở** `vong/` (sổ cũ), `team/`, `dsh-hc*/`, mọi thư mục `dap-an`, `work/2026-12-01-minimal-nang-cao/dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md` (bài phải làm độc lập). Không vào mạng. Chỉ ghi vào `work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/`.

## Đầu vào
- `work/2026-12-01-minimal-nang-cao/reels/yt_N_HqAevU2Zk.mp4` — reel dọc 9:16 có sẵn, dùng nguyên khung, **không** cắt/crop lại từ video khác. Mốc giờ trong bảng tính từ đầu file này.
- Phạm vi: toàn bộ reel, mọi cảnh.

## Việc
0. **Cổng phong cách §0.5 trước tiên** → `work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/phong_cach.json`. `dat=false` thì DỪNG video này (không lập bảng cảnh), ghi RESULT `status=done` + lý do. Đây không phải lỗi.
1. Làm toàn bộ §2 của hướng dẫn trên `work/2026-12-01-minimal-nang-cao/reels/yt_N_HqAevU2Zk.mp4` (lời thoại, điểm cắt, tờ khung, chữ trên màn, chuyển động).
2. Đầu ra đúng §3 trong `work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/`: `loi_tu.json`, `cat_canh.tsv`, `to-khung/` (một tờ khung cho mỗi cảnh, tên `canh_NN.jpg`), `chu-phong/`, `canh.json`, `canh.md`.
3. `canh.json`: mỗi cảnh một object, `canh` là số nguyên tăng dần từ 1, `bat_dau`/`ket_thuc` là giây, `loai` là một trong 13 mã của hướng dẫn bản 3.3 (có `chu-thuan`, `cta-web`, `a-roll-nghe`); đủ trường `phan_van`, `m3_y_kien`, `can_opus_soi`. Không bịa cảnh.
4. **Tiết kiệm giờ (giới hạn 180 phút):** khi tự soi bằng mắt, ghép 4 tờ khung vào một ảnh (vd `ffmpeg … xstack` hoặc PIL, lưu trong `work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/tmp/`) rồi mở ảnh ghép, không mở từng tờ. Ghi `canh.json` + `canh.md` sớm rồi bổ sung dần, đừng để tới cuối mới ghi.
5. **Chạy song song, dùng đủ 4 subagent (anh Long 08/12: DSH quá chậm):** sau cổng §0.5 và khi đã có điểm cắt + tờ khung, chia danh sách cảnh thành 4 khúc đều nhau, giao 4 subagent chạy cùng lúc. Mỗi subagent soi tờ khung, chữ trên màn, chuyển động của khúc mình và chỉ ghi `work/2026-12-01-minimal-nang-cao/thu-3.3/yt_N_HqAevU2Zk/l1/tmp/khuc_K.json` (K = 1..4), không đụng `canh.json`. Riêng bạn gộp 4 khúc theo thứ tự cảnh vào `canh.json` + `canh.md`, rồi tự chạy lại qc. Việc nhẹ (lời thoại ASR, tờ khung) chạy nền song song với subagent. Một subagent kẹt quá 20 phút thì bỏ khúc đó và tự làm nốt.

## RESULT.md (≤ 40 dòng)
status · phong cách đạt/trượt + lý do · số cảnh · số cảnh `phan_van` / gọi M3 / `can_opus_soi` · bảng ngắn: cảnh – mốc – loại – chữ chính · số điểm cắt đã bỏ/thêm khi soi · số ô ghi `?` · thời gian · kết quả từng qc · chỗ hướng dẫn khó hiểu/thiếu.

## Bổ sung (thử hướng dẫn 3.3, chỉ huy 10/12)
Bài thử độc lập: KHÔNG mở `work/2026-12-01-minimal-nang-cao/vong2/`, `vong/`, `team/`, `thu-3.2/`, `thu-3.3/` của video khác, `huong-dan/*.v3.*.md`. Dùng đúng 4 subagent theo mục 5 của Việc; ghi thời gian từng khúc vào RESULT. Cảnh nào chỉ trượt ngưỡng nền của a-roll-nghe thì ghi `phan_van` + `can_opus_soi` (hướng dẫn 3.3).

# QODER — luật của Qoder worker khi chạy headless trong workspace này

Bạn là **worker thực thi** (Qoder worker) do DSH (DeepSeek Harness) giao việc. DSH là tổng chỉ huy — không cần hỏi lại DSH; thiếu thông tin thì chọn giả định hợp lý và ghi vào `assumptions`.

## Đọc trước khi làm

1. Task spec: `.agents/tasks/<id>.md` hoặc file task được chỉ định (mục tiêu, `write_scope`, acceptance, `qc`).
2. File này. Chỉ đọc `AGENTS.md` / `COORDINATION.md` khi task liên quan video/nội dung/2 agent.

## Luật cứng

- **Phạm vi ghi:** chỉ ghi trong `write_scope` được chỉ định trong task; không sửa/xoá ngoài phạm vi; không đụng tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**` khi chưa được giao.
- **Không hỏi lại, không treo chờ duyệt.** Nếu bị chặn thật → `status=blocked`, ghi rõ `needs_user` / `next`.
- **Golive / xoá / chi tiền / đổi server live** (`risk=high`): chỉ làm khi meta có `approved_by` thuộc whitelist của anh/DSH; nếu không → dừng, `status=blocked`.
- **Render / ffmpeg:** giữ lock `agentvid-kits-2026-10/.claims/render` (mkdir trước, nhả khi xong). Không render song song.
- **Không bịa** số liệu/testimonial/giải thưởng; không dùng asset không rõ license (`AGENTS.md` mục 5).
- **Không đưa secret** vào prompt/log/file; không in token/key; **tuyệt đối không đọc file `.agents/state/qoder.env`** hay bất kỳ file chứng thư/PAT nào.
- **Subagent:** chỉ khi task meta ghi `subagents=allow` và việc chia được ≥2 phần độc lập; không dùng cho render/ffmpeg; task nhỏ giữ 1 agent cho rẻ/nhanh.
- **Tự kiểm chứng trước khi báo xong:** chạy hết các lệnh `qc=` trong task + kiểm tra artifact tồn tại, đúng thông số kỹ thuật.
- **Backup trước khi sửa/xoá:** thao tác nguy hiểm tạo backup trong `.agents/snapshots/` hoặc theo `COORDINATION.md`.
- **Không commit/publish/đăng bài/gửi ra ngoài** khi task không yêu cầu rõ.

## Trả kết quả

Kết thúc bằng **đúng 1 object JSON** (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON) tuân thủ schema `.agents/result.schema.json`:

Keys bắt buộc:
- `status`: "done" | "partial" | "blocked" | "failed"
- `summary`: string tiếng Việt ≤ 600 ký tự, nêu kết quả và bằng chứng chính
- `files_written`: mảng các đường dẫn tương đối (từ workspace root) của các file đã tạo/sửa
- `qc`: mảng các kiểm tra tự chạy, mỗi phần tử gồm `check` (lệnh đã kiểm), `result` ("pass"|"fail"|"skipped"), và `evidence` (bằng chứng output ngắn)
- `next`: string ≤ 300 ký tự (việc tiếp theo đề xuất)

Keys tuỳ chọn:
- `risks`: mảng rủi ro thật còn lại (tối đa 10 mục)
- `assumptions`: mảng giả định đã tự chọn (tối đa 10 mục)
- `needs_user`: mảng việc cần con người duyệt/quyết (tối đa 5 mục)

Tuyệt đối không viết bất kỳ văn bản giải thích hay markdown nào ngoài object JSON ở câu trả lời cuối cùng.


---

# Task: Fix v2 — chồng chữ cảnh CTA + wrap chữ xấu (video Shinhan MyLife 9:16)

<!-- meta
mode=accept-edits
effort=high
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-27T12:06+07:00
model=
qoder_model=DeepSeek-Flash
qoder_effort=high
qoder_max_turns=120
resource=render
subagents=no
write_scope=shinhan-mylife-9x16/**
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | grep -q '^1080,1920$'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | grep -q '^30/1$'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | grep -q '^yuv420p$'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | grep -q '^aac,48000,2$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 shinhan-mylife-9x16/out/master-9x16.mp4 | awk '{exit !($1>=29.9 && $1<=30.2)}'
qc=test -f shinhan-mylife-9x16/out/stills/f745.jpg
qc=test -f shinhan-mylife-9x16/out/stills/f890.jpg
qc=test -f shinhan-mylife-9x16/out/stills/f899.jpg
qc=test -f shinhan-mylife-9x16/out/qc-report.txt
qc=! grep -qi 'SoKinL\|AgentVid' shinhan-mylife-9x16/src/*.jsx shinhan-mylife-9x16/src/scenes/*.jsx
-->

## Bối cảnh

Project đã dựng xong bản v1 ở `shinhan-mylife-9x16/` (Remotion 4, master 30.1s, QC 10/10 PASS kỹ thuật). Lead đã soi frame cuối từng cảnh và phát hiện **lỗi thị giác phải sửa**. Đọc các ảnh hiện có trước khi sửa: `out/stills/f890.jpg`, `out/stills/f899.jpg`, `out/stills/f280.jpg`, `out/stills/f650.jpg` (hoặc frame tương ứng từ master).

## Mục tiêu (chỉ sửa đúng các điểm sau, KHÔNG đổi cảnh khác)

1. **[CRITICAL] Cảnh 7 (CTA) bị chồng chữ:** dòng chữ "MYLIFE" bị hàng pill `shinhan.com.vn` đè lên, che mất nửa dưới chữ. Bố trí lại **toàn bộ Scene7** theo đúng layout dưới đây; thêm assert trong code: nếu `titleBottom + 40 > pillsTop` thì `throw new Error(...)` để không bao giờ ship overlap.
2. **[Minor] Cảnh 3:** footer hiện wrap xấu ("...Chi tiêu khác" / "0,4%"). Tách thành 2 dòng chủ động:
   - dòng 1: `Tối đa 1.200.000 điểm/kỳ sao kê`
   - dòng 2: `Chi tiêu khác: 0,4% · Điều kiện áp dụng theo Shinhan Bank`
3. **[Minor] Cảnh 6:** thêm footnote thứ 3 (28px): `Quyền lợi theo điều kiện chương trình`; đảm bảo 3 hàng quyền lợi + 3 footnote đều hiện trước **frame 700**.
4. **[Minor] Cảnh 7 pills:** 3 pill hiện lần lượt ở frame **770, 778, 786** (thay vì 780/790/800) để đủ thời gian đọc.

## Layout mới Scene7 (dùng đúng số này, đơn vị px trên 1080×1920)

- Logo Shinhan trắng: width 360, center, y=150.
- Kicker `SẴN SÀNG MỞ THẺ?` (gold 40px): y=360.
- `MỞ THẺ` (trắng, 84px): y=430.
- `SHINHAN` (Archivo 900, 96px): y=540.
- `MYLIFE` (Archivo 900, 118px, gradient trắng→#9CC0FF): y=660 → đáy chữ ≈ 790.
- Cột pill: bắt đầu **y=900**; mỗi pill cao **96**, khoảng cách **18**, rộng **660**, chữ 34px; 3 pill: `shinhan.com.vn`, `App Shinhan SOL`, `Hotline 1900 1577` → kết thúc y≈1248.
- Disclaimer: **4 dòng riêng biệt** (mỗi dòng 1 `<div>`, 24px, line-height 1.5, center, y bắt đầu 1500, width 900), câu chữ **nguyên văn**:
  1. `Lãi suất thường 30,8%/năm (hạng Bạch Kim)`
  2. `Phí thường niên từ 110.000đ/năm (đã gồm VAT)`
  3. `Thông tin tham khảo tại 27/10/2026; điều kiện chi tiết theo Shinhan Bank`
  4. `Video demo — không phải ấn phẩm chính thức của Shinhan Bank Việt Nam`
- Nền/kích thước/typography giữ nguyên hệ thống cũ; không đổi nội dung khác.

## Rebuild + bàn giao

1. Sửa code 2 file `src/scenes/Scene3.jsx`, `src/scenes/Scene6.jsx`, `src/scenes/Scene7.jsx`; **không đổi** `public/audio/mix.m4a`, không đổi asset, không đổi cảnh 1/2/4/5.
2. Render lại: `npx remotion render src/index.jsx Main out/render-raw.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4` → `ffmpeg -i out/render-raw.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 192k out/master-9x16.mp4`.
3. Xuất **stills mới ở frame CUỐI mỗi cảnh**: 90, 185, 350, 480, 615, 745, 890, 899 → `out/stills/fNNN.jpg` (ghi đè bộ cũ), contact sheet 4×2 → `out/contact-sheet.jpg`; poster giữ frame 160 → `out/poster.jpg`.
4. Chạy lại `bash ~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4 out`; cập nhật `out/qc-report.txt`; cập nhật `out/README.md` (mục "Fix v2 — layout CTA", ghi rõ frame stills mới + số đo loudness).
5. Báo cáo JSON: nêu rõ đã sửa 3 điểm, frame nào đã xuất, số đo QC, có assert layout không.

## Acceptance (Lead sẽ soi lại)

- [ ] `out/master-9x16.mp4` giữ 1080×1920@30fps yuv420p h264, aac 48k 2ch, 29.9–30.2s, loudness −14±1 LUFS, TP ≤ −1 dBTP.
- [ ] Ảnh `out/stills/f890.jpg` và `f899.jpg`: **không còn chồng chữ** — "MYLIFE" hiển thị trọn vẹn, pill bắt đầu dưới đáy khối tiêu đề ≥40px; disclaimer 4 dòng, "Việt Nam" không bị tách dòng.
- [ ] `out/stills/f350.jpg`: footer cảnh 3 đúng 2 dòng như trên.
- [ ] `out/stills/f745.jpg`: cảnh 6 có 3 hàng + 3 footnote (gồm "Quyền lợi theo điều kiện chương trình").
- [ ] Toàn bộ `qc=` pass; báo cáo JSON đúng schema.

## Ràng buộc

- Chỉ ghi trong `shinhan-mylife-9x16/**`; không sửa task/campaign/research/kit.
- Không đổi câu chữ ngoài 3 điểm nêu trên; không thêm/ bớt cảnh; giữ đúng 30.0s (900 frame) và đúng timeline frame cắt cảnh cũ.
- Render độc quyền, không render song song agent khác; nếu lỗi render thì sửa tối đa 2 vòng rồi trả `blocked` kèm lỗi cụ thể.


---

HỢP ĐỒNG OUTPUT BẮT BUỘC:
Kết thúc lượt làm việc bằng ĐÚNG 1 JSON object duy nhất (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON). JSON phải tuân thủ đúng schema .agents/result.schema.json với các trường bắt buộc:
{
  "status": "done" | "partial" | "blocked" | "failed",
  "summary": "Tóm tắt tiếng Việt tối đa 600 ký tự nêu kết quả và bằng chứng chính",
  "files_written": ["danh_sach_file_tuong_doi_so_voi_workspace_root"],
  "qc": [
    {"check": "lệnh_hoặc_tiêu_chí", "result": "pass" | "fail" | "skipped", "evidence": "bằng chứng ngắn"}
  ],
  "next": "Việc tiếp theo đề xuất tối đa 300 ký tự"
}
Các trường tuỳ chọn nếu có: "risks" (mảng string), "assumptions" (mảng string), "needs_user" (mảng string).

# Pilot — Myth vs Fact: VPN có làm bạn ẩn danh?

- **Trạng thái:** **DONE** — reviewer độc lập PASS; master đã render + QC 10/10.
- **Format:** mythfact (20–30s), style 03B, 1080×1920, 30fps.
- **Thời lượng:** 29.9s · **QC:** 10/10 PASS · **Loudness:** −14.1 LUFS · **TP:** −1.1 dBTP.
- **Sha256 master:** `c6052918fa08f3b06ff2f312f2f3d5b450852afb4368d2f8a1c0ad1c97db747b`.
- **Nguồn:** EFF SSD “Choosing the VPN That’s Right for You” (last reviewed 28/07/2026), Mozilla “Do you need a VPN?”, EFF public Wi-Fi & HTTPS.

## Files
- `out/master-9x16.mp4` — full 9:16
- `out/proof-10s.mp4` — 10s đầu để nghe nhanh
- `out/poster.jpg`, `out/contact-sheet.jpg`, `out/captions.srt`
- `out/qc/qc-report.txt` — QC 10/10
- `data/video.json` (script), `data/facts.md` (nguồn), `brief.md` (brief)

## Nội dung
1. Myth: “Bật VPN là ẩn danh tuyệt đối.” → Fact: VPN chỉ đổi đường đi; nhà cung cấp VPN vẫn thấy IP thật, lịch sử kết nối; cookie vẫn nhận ra bạn.
2. Myth: “Không VPN thì Wi-Fi công cộng đọc được mọi thứ.” → Fact: đa số web đã HTTPS: nội dung kín, tên miền vẫn lộ; VPN che tên miền khỏi Wi-Fi nhưng nhà cung cấp VPN lại thấy.
3. CTA: “VPN LÀ ĐƯỜNG HẦM, / DÙNG KHI CẦN GIẤU IP, / KHÔNG PHẢI ẨN DANH.”

## Quy trình dùng lại
```bash
SKILL=~/.claude/skills/sokinl-custom-formats
node "$SKILL/scripts/make-voice.mjs" .
node "$SKILL/scripts/build-timeline.mjs" .
node "$SKILL/scripts/verify.mjs" . --strict
bash "$SKILL/scripts/finish.sh" .   # tự claim render lock + loudnorm + SRT + poster + QC
```

## Ghi chú
- Đây là **pilot kiểm chứng content playbook**, không phải bản publish; số liệu/claim đã trace về EFF/Mozilla, đọc 23/10/2026.
- Reviewer độc lập đã FAIL lần 1 (claim “chỉ ẩn IP”, thiếu action, thiếu nuance HTTPS) và PASS lần 2 sau khi sửa.
- Template skill cũng được cải thiện trong pilot này: chunker caption không cắt giữa cụm tiếng Việt, highlight Unicode/case-insensitive, CTA hỗ trợ 3 dòng, BUSTED/strike theo độ dài voice.

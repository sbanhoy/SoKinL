# FORMAT STRATEGY — lưu trữ trao đổi ngày 2026-10-23

> Bản đầy đủ nằm trong skill: `~/.claude/skills/ds-agentvid-video/references/format-strategy.md`.
> Đây là bản ghi quyết định + phạm vi, để anh và các agent sau đọc nhanh.

## 1. Kết luận cốt lõi

**5 kit AgentVid = 5 vertical template (engine chung, schema/scene/audience khác nhau), KHÔNG phải 5 format luân phiên.**

- Không thể xoay kit cho cùng một chủ đề. Ví dụ 5G vs 6G:
  - farm → sai (bán sản phẩm vật lý);
  - comic → sai (hype launch);
  - option-compare → sai (chỉ 2 lựa chọn, người xem không "chọn" thế hệ mạng);
  - tech-brief → gần đúng nếu chỉ giải thích;
  - muốn "so sánh 2 bên" đúng nghĩa → **custom format** hoặc dựng tay `ds-tao-video`.
- "10 video như 1" không sửa bằng xoay kit; sửa bằng: đúng kit theo intent + custom format khi cần + (tuỳ chọn) giữ look làm nhận diện series.

## 2. Phạm vi đã bàn

- **Phần chung (áp dụng mọi chủ đề):** kit là vertical, quy tắc topic → intent → kit, khi nào không dùng kit, quy trình custom format + duyệt gu.
- **Phần cụ thể (chỉ nhóm so sánh/giáo dục):** 2 format custom đề xuất Face-off (2 bên, nhiều tiêu chí) và Myth vs Fact.
- **Chưa giải:** product demo số, tutorial/UI, case study, story/vlog, news reaction, listicle — chưa có format/kit; cần quyết riêng nếu mở rộng dòng nội dung.

## 3. Quy tắc chọn nhanh

| Chủ đề thuộc loại | Dùng |
|---|---|
| Giải thích 1 khái niệm/tin công nghệ | kit `tech-brief` |
| Chọn 1 trong 3–4 lựa chọn cùng trục | kit `option-compare` |
| Launch/hype sản phẩm, tính năng, bộ tài nguyên | kit `comic-hype` |
| Bán sản phẩm vật lý từ ảnh/clip | kit `farm-market` |
| Bán giải pháp AI bằng quy trình tay → agent | kit `explainer` |
| So sánh 2 bên / nhiều tiêu chí | **custom Face-off** (nếu chốt) hoặc `ds-tao-video` |
| Myth vs Fact | **custom Myth vs Fact** (nếu chốt) |
| Loại khác (tutorial, case study, story…) | chưa có format — phải bàn riêng |

## 4. Custom format là gì

Format card 1 trang + data JSON + template code (Remotion, animation từ frame) + render/QC script + 3 still style duyệt trước. **Không phải kit mới**, không cần chủ dự án biết editor; effort 1–2 buổi/format hẹp; rủi ro là gu → duyệt bằng still + 10s proof + acceptance card 5 câu Có/Không.

## 5. Đã chốt (2026-10-23 10:30) + bước tiếp

1. **Đầu tư cả Face-off và Myth vs Fact.** Nhóm nội dung khác **để sau** — chỉ mở rộng khi 5 kit đã thật tốt.
2. **Hướng A:** 3 style board đã xong (`custom-faceoff-styles/`); **anh đã chốt 03B** (layout 03 + màu 02, title Archivo, karaoke Tahoma, header tiêu đề ẩn sau hook, ticker fit, bỏ line chéo). Đang làm 10s proof (`custom-faceoff-proof-10s/`).
3. **10s proof + 2 video thật đã xong** (2026-10-23 11:23): proof 10.0s QC 10/10; **Face-off 5G vs 6G 41.8s** và **Myth vs Fact 6G 23.8s**, QC 10/10 PASS (−14.4 / −14.2 LUFS), facts ITU-R M.2410/M.2160 + 3GPP Rel-21, voice VieNeu Hải Đăng, caption Tahoma, brand SoKinL AI. Output tại `custom-faceoff-proof-10s/out/{faceoff,mythfact}/`.
4. Mockup style dùng nội dung 5G vs 6G có ghi "minh hoạ" — chưa phải bản facts cuối.

## 6. Tuân thủ khi làm custom

`AGENTS.md` mục 9: đọc `COORDINATION.md` trước khi ghi; tầng 5 kit + brand SoKinL AI đóng băng; render lock `mkdir agentvid-kits-2026-10/.claims/render`; review ≠ author.


## 7. Đóng gói custom formats (2026-10-23 11:45)

- Skill mới: `~/.claude/skills/sokinl-custom-formats/` — router 2 format (Face-off, Myth vs Fact), template Remotion data-driven, scripts scaffold/voice/timeline/SRT/verify/finish, content playbook insight-first, style 03B, lessons.
- 2 video mẫu 5G/6G giữ làm **format benchmark**, nhưng nội dung bị đánh giá "fact dump" → content playbook là chuẩn bắt buộc cho video mới.
- Không sửa 5 kit/studio; 1 video = 1 format.
- Đã kiểm chứng: subagent `template-builder` dựng template; Lead smoke test độc lập timeline 1253f/713f khớp 100%, RMSE still ~0.009, `finish.sh` render full myth 23.8s → QC 10/10. Skill pack: `~/.claude/skills/sokinl-custom-formats/`; zip `sokinl-custom-formats-skillpack.zip`.


## 8. Pilot Myth vs Fact — VPN anonymity (2026-10-23 12:40)

- Pilot B hoàn tất: `custom-mythfact-vpn-anonymity-9x16/out/master-9x16.mp4` 29.9s, QC 10/10 PASS, reviewer độc lập PASS (sau 1 vòng FAIL).
- Đã kiểm chứng content playbook insight-first: low-tech hiểu “VPN là đường hầm”, high-tech có nuance HTTPS/metadata/provider; action rõ.
- Template skill cải tiến: chunker caption không cắt cụm tiếng Việt, highlight Unicode, CTA 3 dòng, BUSTED/strike theo độ dài voice; zip skill cập nhật.

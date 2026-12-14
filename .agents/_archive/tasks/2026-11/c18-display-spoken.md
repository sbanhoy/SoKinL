# Task: Phụ đề giữ chính tả chuẩn ("Wi-Fi 7"), phiên âm chỉ dành cho giọng đọc (bảng pronounce)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026; HANDOFF lỗi C "phụ đề hiện 'Ây ai'")
approved_at=2026-11-14T17:55+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/simple-draft-pronounce.test.mjs
write_scope=sokinl-ai/app/tools/pronounce-vi.json
write_scope=.agents/runs/c18-display-spoken/**
qc=node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs
qc=node tools/studio-ci/checks/check-length.mjs && node tools/studio-ci/checks/check-draft.mjs
qc=node tools/studio-ci/checks/check-display-spoken.mjs
-->

## Bối cảnh (Claude dựng thật 14/11 17:26, tech "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu")
Lời đọc VÀ phụ đề ghi "Kênh **oai phai** 7 rộng 320 MHz", "**chín phẩy sáu** Gbps" — model tự phiên âm vào lời đọc để giọng VieNeu đọc đúng, nên phụ đề (lấy từ `lines[].text`) hiện chữ phiên âm. Lõi pipeline ĐÃ có cách tách: `script.json` `"pronounce": {"Wi-Fi": "oai phai"}` → `applyPronounce()` (`sokinl-core/pipeline/scripts/project-io.mjs` ~dòng 99–110) gắn `line.say` cho giọng đọc, `spokenText(l)` dùng `say`; phụ đề vẫn dùng `text`. Bảng phát âm cấp máy `~/.agentvid/pronounce.json` cũng được đọc (KHÔNG ghi vào đó — ngoài workspace).

## Việc phải làm (chỉ `simple-draft.mjs` + file trong scope)
1. Prompt viết kịch bản: lời đọc/chữ hiển thị **giữ đúng chính tả** tên riêng, thuật ngữ, số (Wi-Fi 7, AI, CapCut, 9,6 Gbps); **cấm phiên âm** trong `voiceover`, `lines[].text`, `on_screen_text`. Model trả thêm `"pronounce": {"<từ/cụm như trong lời đọc>": "<cách đọc tiếng Việt>"}` cho thuật ngữ nước ngoài/ký hiệu mà giọng Việt dễ đọc sai.
2. `sokinl-ai/app/tools/pronounce-vi.json`: bảng mặc định cho thuật ngữ hay gặp (Wi-Fi→oai phai, AI→ây ai, CapCut→cáp cắt, Premiere→pờ-rì-mia, ChatGPT, iPhone, YouTube, TikTok, Gbps, MHz, GHz…). `draftProject` gộp: bảng mặc định (chỉ những từ có xuất hiện trong lời đọc) < `pronounce` model trả → ghi `script.json` `"pronounce"`. Khớp nguyên từ như `respell` của lõi (không thay một phần của từ khác).
3. Hậu kiểm: nếu lời đọc vẫn còn chữ phiên âm của thuật ngữ trong bảng (vd "oai phai") → đổi ngược về chính tả chuẩn trước khi ghi (không gọi LLM thêm).
4. Không làm hỏng: độ dài (`draftBudget`), ≤ 2 lần gọi LLM, khuôn kit, sự thật có nguồn, nhịp kể.
5. `simple-draft-pronounce.test.mjs` (không gọi mạng): gộp bảng, khớp nguyên từ, đổi ngược phiên âm.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `sokinl-core/**` (lõi đã hỗ trợ), `server.mjs`, `~/.agentvid`. File chạy cho job thật: viết bản tạm, `node --check` rồi thay MỘT lần. Không restart. Gọi LLM thật ≤ 20 lần.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 30 dòng: ví dụ 2 dòng (text → say) của mỗi ca thật.

# PHIEU-GEM-19: nghe 3 bản so mù, tìm chỗ cắt mất từ / câu vô nghĩa

- Giao: chỉ huy, 10/12/2026. Anh Long: "Không chọn cái nào hết. Rất nhiều nhịp cắt bị mất từ, cắt thành câu vô nghĩa. Em chuyển phần nghe cho Gem thực hiện."
- Bậc: R1 (chỉ đọc + chạy lệnh đọc; ghi trong write_scope).
- write_scope: `work/2026-12-08-mth-3ban/nghe-gem/`, `tmp/gem-19/`, `.agents/inbox/claude/TU-GEM-2026-12-10-19.md`.
- Không ghi chỗ khác. KHÔNG mở `so-mu/KHOA.md`, KHÔNG đọc `dsh/`, `pro/`, `gem/` (giữ so mù). Không đụng `skills/minimal-talking-head/`, không commit.

## Đầu vào (chỉ đọc)
- `work/2026-12-08-mth-3ban/so-mu/ban_A.mp4`, `ban_B.mp4`, `ban_C.mp4` (3 bản cắt từ cùng 1 clip, ~94-97 s, tiếng Việt).
- Lời gốc anh nói (để đối chiếu): `work/2026-12-08-mth-3ban/nguon/transcript.txt` + `transcript_ms.json`. whisper hay nghe sai tên riêng: «Minimor»→Minimal, «cloud team»→Claude Team, «Kim/Ski»→Kin, «Aetherbrook»→Aether Group.
- **Whisper ĐÃ CÓ SẴN, không cài gì:** faster-whisper large-v3, chạy offline, ~1 phút/bản. Lệnh đúng (đã chạy thử, ra 9 đoạn cho ban_A):
  `source ~/mth-env/env.sh && $MTH_PY work/2026-12-08-mth-3ban/qc/nghe_whisper.py work/2026-12-08-mth-3ban/so-mu/ban_A.mp4 work/2026-12-08-mth-3ban/nghe-gem/A.json`
  Ra JSON có mốc từng từ + xác suất. KHÔNG `pip install`, KHÔNG `import whisper` (gói đó không có), KHÔNG tải model `small.pt` (kém hơn large-v3, sẽ cho kết quả khác các bên khác). Thiếu `~/mth-env` thì dừng và báo, đừng tự cài.

## Việc (mỗi bản A, B, C làm riêng)
1. Chép lời có mốc từng từ. Nghe là chép từ âm thanh của file, không chép từ KICH-BAN.
2. Tìm mọi **chỗ nối** (nơi hai đoạn từ clip gốc ghép lại): dấu hiệu = khe lặng < 0,4 s, hoặc cú ngắt nhịp, hoặc đoạn lời không liền với đoạn trước theo `transcript.txt`. Lập bảng `| bản | t (s) | lời trước nối | lời sau nối | loại lỗi | bằng chứng |`.
3. Loại lỗi (ghi đúng nhãn):
   - `MAT-TU`: nuốt/cụt âm đầu hoặc cuối từ (vd «để em» mất «để»); bằng chứng = từ đó có trong `transcript.txt` ở mốc gốc nhưng không ra ở bản này, hoặc từ cụt dưới 0,15 s.
   - `CAU-VO-NGHIA`: ghép hai nửa thành câu không đủ chủ vị / sai nghĩa; trích nguyên câu nghe được.
   - `THUA-TU`: còn sót từ ngập ngừng/lặp ở mép.
   - `OK`: nối sạch (chỉ cần đếm, không liệt kê hết).
4. Với mỗi bản: tổng số chỗ nối, số `MAT-TU`, `CAU-VO-NGHIA`, `THUA-TU`, `OK`; liệt kê **top 5 chỗ tệ nhất** với giờ (s) để anh nghe lại đúng chỗ.
5. Xếp hạng 3 bản theo số lỗi (ít → nhiều), nêu rõ đây là kết quả **từ bản chép chữ**, Gem không nghe cảm âm; anh nghe tai là bản cuối.

## Acceptance
- `work/2026-12-08-mth-3ban/nghe-gem/BAO-CAO-NGHE-3-BAN.md` ≤ 80 dòng: 3 bảng chỗ nối + bảng tổng + xếp hạng + lệnh đã chạy.
- Mọi giờ (s) phải tự kiểm bằng `ffmpeg -ss <t-1> -t 3 -i ban_X.mp4 -vn` + whisper lại đoạn đó (đừng tin mốc whisper một lần), ghi mốc đã kiểm.
- Chỉ huy sẽ chạy lại 3 mốc ngẫu nhiên mỗi bản để đối chiếu; mốc sai thì trả phiếu.
- Dừng: xong báo cáo, báo `.agents/inbox/claude/TU-GEM-2026-12-10-19.md` 1 dòng. Không sửa video, không đề xuất tự dựng lại.

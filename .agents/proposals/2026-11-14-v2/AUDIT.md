# AUDIT — SoKinL Studio (studio.kimminso.com), 14/11/2026

Người viết: Claude (kỹ sư hệ thống). Đối chiếu khung 9 phân hệ trong "Engineering Master Prompt" anh Long gửi 13/11 với thứ đang chạy thật trên Mac mini.
Nhãn: **DONE** = đã chạy và có bằng chứng · **PARTIAL** = có một phần · **BLOCKED** = kẹt vì chờ quyết định/quyền · **NOT STARTED** = chưa có · **[CHƯA KIỂM]** = em chưa tự kiểm.
Nguồn: `HANDOFF.md`, `BAN_DO/*`, báo cáo kiểm kê của DSH ngày 13/11 (`ca-dem/2026-11-13/bao-cao/`), log job `.studio/jobs/*`, các lần em đo trực tiếp ngày 13–14/11.

## 1. Hiện trạng kỹ thuật (tóm tắt)

| Thành phần | Thực tế |
|---|---|
| Máy chủ | Node `sokinl-ai/app/server.mjs`, cổng 4317, LaunchAgent `com.sokinl.studio`, ra internet qua Cloudflare tunnel. Không có database: trạng thái là file JSON (`.studio/jobs/*.json`, `data/*.json` trong từng project). |
| Giao diện | HTML/JS thuần (`web/studio-next.*` là trang chủ từ 13/11; `studio-3d-live.*` là đường lùi). |
| Dựng video | 41 kit. Mỗi kit là một **thư mục template sao chép vào project** (`~/.claude/skills/agentvid-*`, `kits/kit-*`, `sokinl-ai/kits/*`), mang theo bộ script riêng: voice → align → music → timeline → snapshot → gate → render. HyperFrames (HTML + GSAP + Chrome headless) + ffmpeg. |
| AI | Nhiều file tự gọi model riêng: `review-llm.mjs`, `route-llm.mjs`, `simple-draft.mjs`, `rubric-score.mjs`, `voice-gen.py`, `ask.sh`, `sokinl-house/*`. **Không có cổng LLM chung.** |
| CI/phát hành | `tools/studio-ci/` (13 cổng), `release.sh` / `rollback.sh` có sao lưu. |
| Tỉ lệ job hỏng | 61/142 = 43% trong 14 ngày tới 13/11 [THEO DSH]; sau các bản vá 13/11 chưa đo lại đủ cửa sổ. |

## 2. Lỗi gốc tìm thấy 13–14/11 (đã đo)

1. **Gọi model ngoài ý muốn.** `review-llm.mjs` đặt `max_tokens: 1200`; DeepSeek 4.1 Flash tính phần suy nghĩ vào số này nên trả rỗng (21/28 lần trong 14 ngày), rồi rơi xuống `google/gemini-3.8-flash` (22 lần, tính tiền). **Đã sửa** (commit `3a3a42a`, DSH thi công, em nghiệm thu 3/3).
2. **Bộ chọn kiểu rơi về bộ từ khoá.** Cùng gốc: `route-llm.mjs` `max_tokens: 1600`, hết giờ 6 s. Câu "làm video về hesman" ra `source:"rules"` → kit `tech` (bộ từ khoá chỉ đúng 2/24 ca thử). Gốc thật (DSH đo): có lần DeepSeek mất 9 s > hạn 6 s. **Đã sửa + lên live** (commit `4f1a214`): hesman → `comic`.
3. **Model đã chết vẫn nằm trong mã.** `reflection/beam:free` trả 403 từ 04/11; 4 công cụ + 3 file của house còn dùng. **Đã sửa** 4 công cụ (commit `eeacbca`, `0092e80`); house chờ anh (cần restart dịch vụ house).
4. **Không có bước tìm hiểu chủ đề.** Luồng 1 câu đi thẳng tới viết kịch bản; `facts.md` rỗng; model tự bịa ("5 robot ghép lại…" cho Hesman). Bộ duyệt AI phát hiện và chấm **fail**, nhưng bộ duyệt chạy **sau** render nên người dùng vẫn nhận video.
5. **Nộp hai lần tạo hai project.** Người dùng 15:58 ngày 13/11 bấm 2 lần cách 9 giây → 2 project + 2 lần dựng giống hệt (`lam-video-ve-hesman`, `-2`).
6. **Sửa một lỗi phải sửa nhiều chỗ.** Lỗi align "nghe 0 từ" nằm trong script kit, và script kit có nhiều bản sao ở tầng đóng băng (`~/.claude/skills`) mà DSH headless không ghi được → studio phải vá vòng ngoài (`step-rescue.mjs`). Số bản sao/biến thể chính xác: chờ `c14-kit-matrix`.
7. **Kịch bản không do DeepSeek viết.** Có khoá FOSTA (`.agents/state/fosta.env`, 10/11) nên studio viết kịch bản bằng `cx/gpt-6.1-sol` qua `codex.fosta.app`. Trái với yêu cầu "chỉ dùng DS 4.1 Flash" nếu áp cho toàn hệ thống. **Chờ anh quyết.**

## 3. Đối chiếu 9 phân hệ của master prompt

| Phân hệ | Trạng thái | Ghi chú |
|---|---|---|
| A. Dashboard người dùng | PARTIAL | Có "Video của tôi", "Video gần đây", tiến độ %/ETA/huỷ. Chưa có thống kê sử dụng. ETA còn lệch (ghi 4–10 phút, thực tế 13–15 phút với kit tech). |
| B. Quản lý dự án | PARTIAL [CHƯA KIỂM đủ] | Tạo, danh sách, dựng lại, bản render có phiên bản. Chưa rõ: nhân bản, xoá/khôi phục, autosave khi sửa tay. Chưa chặn nộp trùng. |
| C. AI Studio | PARTIAL | Ý tưởng → chọn kiểu → kịch bản → dựng: chạy được. **Thiếu:** tìm hiểu chủ đề có nguồn, creative brief, duyệt kịch bản trước khi dựng (luồng 1 câu dựng luôn). |
| D. Hình ảnh & video | PARTIAL / BLOCKED | Nhận ảnh tải lên. Tạo ảnh AI (gflow nano-pro, 0 credit) chưa nối vào studio. Video AI (Veo) BLOCKED: cổng ngân sách chờ anh điền giá + trần. Nhất quán nhân vật: NOT STARTED. |
| E. Âm thanh | DONE (trong pipeline) | VieNeu TTS nhiều giọng, align, nhạc có license, mix −14 LUFS. Nhạc so với giọng: anh muốn thấp hơn 8–10 dB, kit đặt −12…−18 dB [CHƯA KIỂM từng kit]. |
| F. Trình biên tập | PARTIAL | FrameJam: timeline, ghim, transcript, góp ý. Chưa phải trình cắt ghép đầy đủ. |
| G. Lớp tích hợp AI | **NOT STARTED (đúng nghĩa)** | Mỗi file tự gọi model → lọt Gemini, lọt model chết, mỗi nơi một `max_tokens`. Đây là gốc của lỗi 1–3. |
| H. Tài khoản người dùng | NOT STARTED | Người dùng ẩn danh theo `clientId` trình duyệt. Studio public là chủ ý của anh (luật 9). Mở đăng nhập = việc bảo mật R3, anh quyết. |
| I. Admin / vận hành | NOT STARTED | Muốn biết bạn anh làm gì phải đọc log tay (em mất ~10 lệnh để tìm ca hesman). |

## 4. Bảo mật & độ tin cậy

- Token Command Code đã lộ trong transcript ngày 13/11, **chưa xoay** (việc của anh).
- Nhiều đường Gemini không qua Command Code còn trong mã (proxy 9788: `vision.mjs`, `vision-ask.py`, `vfx/*`, `review-proxy.mjs`, `media-vision.mjs`; `agy`: `sokinl-house/server/chat.mjs`). Tài khoản Gemini đã bị khoá vì ToS từ 09/11; LaunchAgent proxy `sh.dsh.gemini-provider` vẫn chạy. Tắt = việc R3, anh quyết.
- Rate limit, kiểm upload, chống spam nộp: [CHƯA KIỂM] — chưa thấy chặn nộp trùng.
- Sao lưu: APFS snapshot + Drive + bản `release-*.tgz` khi phát hành. Ổ còn ~12 GB.
- Ca 20h có đường tự đăng YouTube public (trái luật 1); tối 13/11 ca 20h chạy `idle` (không có video được chọn), không đăng.

## 5. Kiểm thử hiện có

CI `ci.sh` 13 cổng (giao diện, tiến trình, hợp đồng chữ cho ca tự động, phiên bản asset…), `node --test` 92 + 148 test đạt; `npm test` của studio đỏ từ trước (nợ cũ, chưa điều tra). Bộ kiểm mới 13–14/11 do em viết: `check-ds-only.mjs`, `check-ds-sweep.mjs`, `check-kit-matrix.mjs`, bộ chấm chọn kiểu 24 ca + 7 ca mơ hồ.

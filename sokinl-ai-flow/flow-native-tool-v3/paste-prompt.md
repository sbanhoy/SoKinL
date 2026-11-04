# Paste prompt — tạo Flow Tool v3 trong UI Flow

Hãy tạo một Flow-native Tool tên **Flow Film Director v3** với cấu hình sau:

**Inputs**
1. 1–3 ảnh tham chiếu, mỗi ảnh chọn vai trò: product / character / location.
2. 1 câu brief tự nhiên (tiếng Việt hoặc English).
3. Format: Tự động · Quảng cáo sản phẩm · Phim ngắn · Mood film · Fashion lookbook · UGC.
4. Runtime: 15 / 20 / 30 / 45 / 60 s.
5. Aspect: 9:16 / 16:9.
6. Model: Veo Lite / Fast / Omni Flash / Quality (chỉ 8s, không R2V).
7. Budget credit: mặc định 0 (chỉ xuất prompt, không generate).

**Output**
- Segment map: số clip theo runtime, mỗi clip có beat (hook/use/proof/payoff/cta), mục đích, duration, refs.
- Storyboard prompts cho Nano Banana Pro (9:16), có negative list: no text, no logo, no watermark, no extra fingers, no morphing, no jump cuts.
- Veo prompt 1 shot/clip, 5 thành phần: subject + action + location + composition/style + audio; kèm negative và câu nhắc ref.
- Prompt pack xuất được: markdown, JSON, gflow-commands.sh, Agent brief TOML.
- Credit estimate = số clip × credit model, hiện trước khi chạy.
- Checklist duyệt: storyboard → hero → batch → QC.

**Guardrails (bắt buộc)**
- Budget = 0 thì KHÔNG gọi video generation.
- Mỗi generation chỉ 1 hành động + 1 động tác máy, không montage trong clip.
- Không render text/logo/watermark/UI trong frame; thêm ở post.
- Không bịa số/claim/quote; số nào hiện ra cũng có trong brief/facts.
- Không dùng ảnh người thật ngoài ref được cung cấp; không fake testimonial.
- Hero clip trước, duyệt rồi mới batch; lỗi thì dừng, không retry mù.
- Ref phải được nhắc trong mọi shot liên quan; product/character phải khớp.

**UI**
- Cột trái: refs (3 slot có role), brief, format, runtime, aspect, model, budget.
- Tab Kịch bản: card từng clip, sửa được.
- Tab Storyboard: prompt ảnh + nút tạo ảnh + trạng thái duyệt.
- Tab Prompt Veo: từng shot, nút copy.
- Tab Credit: bảng estimate + nút "chỉ xuất pack (0 credit)" và "chạy hero".
- Footer: danh sách Agent brief card đang bật, link project Flow.

# Flow app — Dựng phim từ ảnh (v1)

## Link
https://flow.google.com/project/631f27e5-e7db-45d6-9970-588e719b5794/tool/c8537020-2ca1-49bf-9fc7-446fe257ef25

Mở: Flow → Công cụ → **Dựng phim từ ảnh**.

## Đây là gì
Flow-native Tool, không phải mock:
- **2 reference**: ảnh nhân vật chính + ảnh bối cảnh/đối tượng.
- **1 câu yêu cầu** tự nhiên.
- Tự nhận định dạng: quảng cáo sản phẩm / phim ngắn / mood film / fashion / UGC.
- **Viết kịch bản tức thì** bằng deterministic engine (không gọi AI ngoài, không treo).
- 3 card storyboard dùng **Nano Banana Pro** với `referenceImageMediaIds` của cả 2 ảnh.
- Prompt Veo 1 shot/clip; xuất JSON + Markdown.
- Credit guard: v1 **không sinh video**.

## Test thật
- Ảnh 1: cậu bé (`boy-user.jpg`).
- Ảnh 2: con trâu (`buffalo-user.jpg`).
- Yêu cầu: “Làm phim ngắn về tuổi thơ 1993 ở nông thôn, giữ nguyên khuôn mặt cậu bé; có con trâu ngoài đồng.”
- Kịch bản: 3 cảnh/15s, ra trong ~3s.
- Storyboard: 2/3 ảnh render xong; **cảnh 1 có cậu bé + con trâu**, cảnh 2 có cậu bé ngoài đồng.
- Không sinh video → không đốt credit video.

Ảnh proof: `out/flow-film-builder-storyboard.png`

## V1 gaps
- Script engine v1 vẫn thiên về mô-típ chung (diều, kem, bến sông); chưa bám ảnh 2 (con trâu) trong mọi cảnh.
- Duration mặc định 15s; cần chọn 30s nếu muốn 5 cảnh.
- Chưa có nút video; v2 mới nối Add to Scene → 4/6/8s.

## V1.1 / V2
- Thêm “Vai trò ảnh 2” (bối cảnh / đối tượng / nhân vật phụ) và ép script dùng ảnh 2 ở ≥2 cảnh.
- Chọn 30s/5 cảnh cho phim tuổi thơ.
- V2: video 4/6/8s, credit estimate trước khi chạy.

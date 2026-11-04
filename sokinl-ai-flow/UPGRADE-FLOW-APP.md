# Nâng cấp “app Flow” lên v3 — chính xác từng bước

## 1. “App Flow” cũ là gì, đang có gì

4 Flow-native Tools trong project `631f27e5-e7db-45d6-9970-588e719b5794`:

| Tool | Phiên bản | Gaps đã biết |
|---|---|---|
| Dựng cảnh sản phẩm | v1 | chỉ storyboard + prompt, không video; chưa rõ credit estimate |
| Dựng phim từ ảnh | v1 | 3 card/15s cố định; script thiên mô-típ chung, chưa bám ảnh 2 |
| Dựng phim từ ảnh | v2 | chỉ tạo 1 clip; 720p/16:9; watermark Veo; chưa có UI chọn cảnh ổn định |
| Ý tưởng thành phim | v1 | “Viết kịch bản” kẹt > 5 phút; chưa test được engine |

Bài học: **thứ đắt nhất là credit và sự kiên nhẫn của người dùng**, nên v3 ưu tiên
“soạn đúng trước, generate sau”, mọi bước free đều phải chạy được không cần đăng nhập.

## 2. v3 gồm những gì

1. **One deterministic engine** (không AI ngoài): brief → segment map → prompt pack → credit estimate.
   Trả kết quả tức thì, cùng input ra cùng output.
2. **Credit guard** mặc định 0 credit; bảng estimate; hero-first; lỗi dừng.
3. **Format-aware**: quảng cáo sản phẩm / phim ngắn / mood / fashion / UGC khác nhau về beat copy,
   không còn cảnh “bàn tay dùng sản phẩm” trong phim tuổi thơ.
4. **Ref identity**: refs có role, prompt nhắc ref từng shot, Agent brief khoá product/character.
5. **Agent brief** cài thẳng vào project Flow (credits-free) để mọi generation về sau đều theo look/rule của bạn.
6. **Handoff rõ**: storyboard Nano Banana → duyệt → hero clip → batch → QC → ghép master/ffmpeg → post.

## 3. Hai đường triển khai

### A. Đường tự động (không cần UI Flow) — app đang hỗ trợ
```bash
gflow auth login --browser chrome
cd sokinl-ai-flow && npm start         # http://127.0.0.1:4318
# bấm: Tạo Flow project → Cài Agent brief → Storyboard ảnh → Hero clip → Batch → QC → Ghép master
```
App chạy `gflow project create`, `gflow instructions apply`, `gflow image t2i`, `gflow video r2v/i2v`,
`gflow scene create`, `gflow data download`, rồi ffmpeg ghép. Đây là phần “code lên Flow” khả thi qua CLI.

### B. Đường Flow-native Tool (UI Flow) — cần đăng nhập + thao tác UI
1. Mở project Flow ở trên → **Công cụ/Tools** → tạo tool mới **Flow Film Director v3**
   (hoặc duplicate tool v2 cũ để sửa).
2. Dán nội dung `sokinl-ai-flow/flow-native-tool-v3/paste-prompt.md` / `tool-brief.md`.
3. Gắn refs mẫu; đặt budget mặc định 0; thêm nút “Xuất prompt pack” (0 credit) và “Chạy hero”.
4. Dán/áp `agent-instructions.toml` vào Agent brief của project.
5. Test 3 vòng: (a) brief → pack ra đủ; (b) storyboard ảnh đúng ref; (c) hero clip 8s giữ identity.
6. Ghi credit + result vào tool; chỉ khi hero đạt mới mở batch.

## 4. Vì sao không thể “deploy app lên flow.google.com” bằng code

- Google Flow là sản phẩm UI của Google Labs; **không có API/app store/sandbox cho app bên thứ ba**.
- `gflow` là CLI alpha điều khiển trình duyệt + route nội bộ, không phải SDK chính thức; route có thể đổi.
- Vì vậy “app trên Flow” thực tế = **Flow-native Tool tạo trong UI** + **Agent brief trong project** + **CLI automation**
  ở ngoài. SoKinL AI · Flow v3 làm đủ cả 3 phần: spec để tạo tool, brief để nhúng rule, CLI để chạy.
- Muốn “nâng cấp app flow” thành sản phẩm hoàn chỉnh: hoàn tất 3 vòng test ở mục 3B, rồi chốt tool;
  app local giữ vai trò xưởng sản xuất + QC, không phụ thuộc UI Flow thay đổi.

## 5. Trạng thái hiện tại / việc cần bạn

- Session gflow trên máy đã hết hạn (401/410) ⇒ mọi lệnh generate thật chưa chạy được.
- Cần bạn đăng nhập: mở app SoKinL AI · Flow → nút **Đăng nhập Flow** (hoặc chạy `gflow auth login --browser chrome`),
  dùng đúng tài khoản có Flow/Veo credits.
- Sau đó tôi có thể chạy tiếp: tạo project, cài Agent brief, storyboard, hero clip; còn bước tạo/sửa
  Flow-native Tool phải làm trong UI (tôi sẽ hướng dẫn từng click hoặc bạn cấp quyền điều khiển Chrome).

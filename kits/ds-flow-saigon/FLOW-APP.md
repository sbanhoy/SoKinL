# Flow App — Dựng cảnh sản phẩm (v1)

## Link
https://flow.google.com/project/631f27e5-e7db-45d6-9970-588e719b5794/tool/a29cdc7b-4da6-449b-a32f-19bf6e2ced61

Mở: Flow → Công cụ → **Dựng cảnh sản phẩm**.

## Đây là gì
Một **Flow-native Tool/mini-app**, không phải local mock. App nhận một ảnh packshot
sản phẩm, brief, recipe và duration; tạo 3 card Hook / Use / CTA với:
- storyboard ảnh 9:16 dùng **Nano Banana Pro** + `referenceImageMediaIds`;
- prompt Veo chi tiết, có **Flow "Add to Scene"** và ràng buộc sản phẩm khớp 100%;
- xuất prompt pack JSON;
- credit guard: v1 **không sinh video**, chỉ storyboard + prompt.

## Test với lon Ông Thọ
- Đã upload `can.png` vào Media Gallery và chọn trong app.
- Đã generate **một** ảnh Hook: lon Ông Thọ xuất hiện rõ trong cảnh quán cà phê,
  nhãn đỏ/380g được giữ; ảnh nằm trong Media Gallery của project.
- Ảnh proof: `out/flow-app-storyboard.png`
- UI có ảnh sản phẩm: `out/flow-app-ui.png`

## Credit
- Tạo Tool: **không tốn credit**.
- Test: 1 ảnh storyboard; **không sinh video**, nên không đốt credit video.
- Không bấm "Tạo storyboard" full 3 ảnh hay video khi chưa được anh duyệt.

## V2 (chưa làm)
- Nối **Flow "Add to Scene"** vào bước video để giữ lon xuyên suốt Hook/Use/CTA.
- Chọn 4/6/8s, tạo từng clip, QC, ghép VO/nhạc/text.
- Chỉ chạy sau khi anh duyệt credit estimate.

## Vì sao v1 chưa có video
Anh vừa chỉ ra em đốt credit vào video sai mục tiêu. Em khóa video generation ở v1
để app chứng minh đúng thứ anh cần trước: **một ảnh sản phẩm → storyboard/prompt
nhất quán, có lon Ông Thọ**. Khi anh OK, mới mở v2.

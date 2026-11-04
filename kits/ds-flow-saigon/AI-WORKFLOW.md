# AI workflow — research & hướng xây

## 1. App hiện tại có phải chỉ làm Ông Thọ?
Không. App `Dựng cảnh sản phẩm` nhận **bất kỳ ảnh packshot + tên + nhãn + brief**;
"Sữa đặc Ông Thọ" chỉ là default. Nó tạo 3 card Hook/Use/CTA, storyboard 9:16 và
prompt Veo có "Add to Scene".

Nhưng nó chỉ là **một template**: product storyboard. Nó không phải workflow builder
đa năng, không có batch, node graph, template library, multi-provider hay delivery.

## 2. Thị trường "AI workflow" bán gì?
### TobyFlow (labs.toby.vn)
- Chrome extension chạy trên **Google Flow / ChatGPT / Grok của chính người dùng**.
- Không tự tạo ảnh/video; tự động hóa thao tác trên tài khoản AI gốc.
- Tính năng: Batch Generate, Multi Task, **Workflow Builder** (9 node: Generate,
  Image, AI Agent, ChatGPT, Grok, Download, Delay, Telegram, Note), Template library,
  Albums, Auto Download, AI Agent MCP, Telegram Bot.
- Template bán sẵn: fashion motion, UGC cosmetic review, elevator outfit, POV,
  luxury lifestyle, v.v.
- Đây là **lớp automation + workflow + template**, không phải model.

### n8n templates
- "Product marketing assets generator with VEO 3, OpenAI & Airtable": upload ảnh +
  mô tả → flyer/video tự động.
- "Automated POV video creation": script → visual → YouTube.
- "UGC ad factory": form → product photos → UGC video 1080p.
- Pattern: **Input → AI script/prompt → image/video → voice/assembly → output**.

### FlowGraph (trong Flow của anh)
- Node-based workflow builder, visual graph, generation pipelines.
- Cho thấy Flow đã có workflow graph; app của mình mới là một template đơn.

## 3. Khoảng trống của app hiện tại
| Năng lực | App hiện tại | TobyFlow / n8n |
|---|---|---|
| Sản phẩm bất kỳ | Có (packshot + field) | Có |
| Nhiều template | 1 (product storyboard) | Nhiều |
| Batch nhiều prompt | Không | Có |
| Node canvas | Không | Có |
| Multi-provider | Flow only | Flow/ChatGPT/Grok |
| Auto download / Telegram | Không | Có |
| Trigger / lịch chạy | Không | Có |
| Bán workflow/template | Chưa | Có |

## 4. Ba hướng
### A. Flow-native multi-template app (khuyến nghị trước)
Mở rộng app hiện tại thành **Content Workflow**:
- Dropdown template: Product ad, UGC review, Fashion lookbook, Food recipe,
  Real estate tour.
- Field động theo template.
- 3 card output + prompt pack; v2 nối "Add to Scene" video.
- Vẫn nằm trong Flow; nhanh; không cần server.
- Giới hạn: không phải node canvas, không batch lớn.

### B. Workflow engine tự chủ (giống n8n/TobyFlow)
- YAML/JSON recipe + runner Python/Node.
- Node: input, research, script, prompt, image, video, voice, assemble, QC, deliver.
- Provider: Flow (gflow-cli), VieNeu-TTS, FFmpeg, Telegram/Drive.
- Template library: product ad, UGC, fashion, food, real estate, explainer.
- Batch, retry, credit guard, log.
- Không nằm trong Flow UI; mạnh hơn, dùng để bán workflow.

### C. Chrome extension giống TobyFlow
- Panel trên Flow, batch/tasks/node canvas/templates.
- Lớn nhất; cần extension, auth, selector maintenance, ToS risk.
- Chỉ làm nếu mục tiêu là sản phẩm thương mại.

## 5. Đề xuất
Làm **A trước** để có app đa-template trong Flow, rồi **B** để thành workflow machine
bán được. Không làm C trước khi A/B ổn.

## Nguồn
- [TobyFlow guide](https://labs.toby.vn/guide)
- [TobyFlow home](https://labs.toby.vn)
- [n8n product marketing assets with VEO 3](https://n8n.io/workflows/7487-product-marketing-assets-generator-with-veo-3-openai-and-airtable/)
- [n8n POV video workflow](https://n8n.io/workflows/11589-automated-pov-video-creation-with-ai-scripts-visual-generation-and-youtube/)
- [Google Flow Tools help](https://support.google.com/flow/answer/17104535)

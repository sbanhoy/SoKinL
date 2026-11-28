---
loai: design-doc
ngay: 2026-11-28
ban: 2 (sửa sau builder check)
trang_thai: cho-duyet
nguon: docs/research/2026-11-28-tiktok-he-thong-prompt-ai.md
chu_so_huu: chi-huy
---

# Chuẩn harness 7 khu cho DSH

## 1. Ý và lý do

Bảy khu đang tồn tại nhưng ranh giới bị xoá. `AGENTS.local.md` chở 9 mục chỉ còn con trỏ
(4.160 byte tính cả heading, nạp mỗi turn). `AGENTS.md` có 47 dòng bullet mang từ cấm nhưng
chỉ 3 dòng có cửa cho phép. Khu ký ức không trống như bản 1 của doc này viết: đã có
`.ecc/memory/project/lessons/` với 48 bài học, nhưng không ai đọc vì thiếu chỉ mục.

## 2. Mục tiêu

- Always-on từ 45,656 B xuống ≤ 30,000 B.
- Mỗi luật cấm có cửa cho phép, hoặc chuyển thành câu khẳng định.
- Khu 7 có chỉ mục, đọc được bằng một lệnh.

## 3. Không phải mục tiêu

- Không viết lại `.agents/PROTOCOL.md`, `WORKER.md`, thẻ vai.
- Không đổi cấu trúc `map/` (46 ghi chú đã có frontmatter và chủ sở hữu).
- Không đụng `tools/` ngoài hai chỗ ghi rõ ở mục 6 (bước 3 và bước 5).
- Không bật `dsh-fs-observation-policy`. Đó là thay đổi profile, cần duyệt riêng.
- Không cắt HOT skill ở đợt này. Khu 6 giữ 31, chỉ ghi ngân sách vào chuẩn.

## 4. Ràng buộc

- `AGENTS.md` vào git, `AGENTS.local.md` gitignored (`.gitignore` qua `~/.config/git/ignore:3`).
- `.ecc/` gitignored (`.gitignore:159`). Kho ký ức đã tách khỏi git.
- §12 cấm sửa `AGENTS.md` khi chưa có anh duyệt. Doc này là phần xin duyệt.
- §13.6 đã có luật phân loại; đợt này áp nó, không viết luật mới.
- Ước 172 tham chiếu dạng `AGENTS.md §N` nằm rải trong `map/`, `.agents/PROTOCOL.md`,
  thẻ vai, `tools/night/checks/`. Đổi số mục là phải quét lại toàn bộ.

## 5. Bảy khu và phép thử

| Khu | Nơi | Phép thử một câu | Ngân sách | Hiện tại |
|---|---|---|---|---|
| 0 Luật giọng | `~/.dsh/AGENTS.md` | Clone sang máy khác còn đúng? Không → không thuộc đây | ≤ 4 KB | 3.4 KB, đạt |
| 1 Khế ước | `AGENTS.md` | Việc này làm được trên máy khác? Có → khu 1 | ≤ 18 KB | 23.4 KB, vượt 5.4 |
| 2 Dữ kiện máy | `AGENTS.local.md` | `--help` của script trả lời được? Được → bỏ | ≤ 8 KB | 17.9 KB, vượt 9.9 |
| 3 Bản đồ | `map/` | Có `cap_nhat` + `chu_so_huu`? Chưa → không vào | 1 ghi chú ≤ 3 KB | 46/46 đạt, nhưng 37 ghi chú > 3 KB |
| 4 Thẻ vai | `.agents/roles/*/CARD.md` | Việc của đúng vai đang chạy? | ≤ 4 KB/thẻ | 3.2-4.0 KB, đạt |
| 5 Task | `.agents/tasks/<id>.md` | Chỉ đúng một task này? | không đặt | `effort=` chết, hỏng |
| 6 Skill | `~/.agents/skills` | Dùng lại được dự án khác? Có → skill | HOT ≤ 25 | 31 skill, vượt, để đợt sau |
| 7 Ký ức | `.ecc/memory/project/lessons/` | Còn đúng sau 1 tháng? Có → ghi | 1 fact ≤ 20 dòng | 48 file, không có chỉ mục |

Phép thử áp theo thứ tự 0 → 7. Khu đầu tiên trả lời "có" là khu của dòng đó. Không khu nào
nhận thì xoá.

## 6. Năm bước

### Bước 1: Dọn `AGENTS.local.md`, có danh sách cắt cụ thể

Số đo lại: 9 mục con trỏ = **4.160 B** tính cả heading. Sau khi xoá còn **13.708 B**,
vẫn vượt ngân sách 8 KB là **5.708 B**. Phải cắt thêm 5.7 KB nữa trong các mục còn sống.

| Mục | Byte | Xử |
|---|---|---|
| 9 mục con trỏ (0b, 4, 5, 8, 9, 10, 13, 17, 19) | 4.160 | Xoá, nhưng chuyển 3 fact trước (xem dưới) |
| §18 hai skill mattpocock | 1.059 | Gộp vào bảng skill chung, còn ~200 B |
| §6 emil 14 skill | 779 | Gộp vào bảng skill chung |
| §7 Motion/GSAP/three | 830 | Gộp vào bảng skill chung |
| §12 Impeccable | 935 | Gộp vào bảng skill chung |
| §2 Model vision | 1.325 | Giữ 4 dòng (model nào có vision), bỏ phần lịch sử sửa sai |
| §16 SRE daemon | 1.247 | Giữ 3 dòng trạng thái, chi tiết đã có `map/cong-cu/` |
| §14 Power Stack | 936 | Giữ lệnh router, bỏ danh sách 12 skill (đã có `skill-tiers.py`) |
| §0 workspace | 922 | Giữ, đây là ràng buộc thật |

Tổng cắt ước 7.2 KB, đưa về khoảng **10.7 KB**. Vẫn vượt 8 KB là 2.7 KB.
Hoặc chấp nhận ngân sách khu 2 là 11 KB thay vì 8 KB, hoặc cắt thêm §11 luật giọng
(1.181 B, hiện là bản sao con trỏ của `~/.dsh/AGENTS.md`).

**Ba fact phải chuyển trước khi xoá** (builder kiểm: chỉ sống trong `.agents/tasks/`, không có trong `map/`):

1. `web_search` hỏng, dùng `web_fetch` trên `https://html.duckduckgo.com/html/?q=...` (local §5, 0 trong map).
2. Đường dẫn `sokinl-ai/docs/KIT-FORMATION-RULE.md` + lệnh `theme-gate.mjs --strict` (local §5, 0 trong map).
3. Auto-archive `history/<id>__YYYYMMDD-HHMMSS.mp4` của `tools/house-review/build.mjs` (local §8).
   Đã có bản thay thế trong `AGENTS.md:216` và `tools/house-review/README.md`, nên chuyển sang trỏ README.

Chuyển vào `map/cong-cu/kiem-chat-luong.md` (fact 1, 2) và `map/quy-trinh/bao-cao-va-ban-giao.md`
(fact 3), mỗi fact một đoạn 2 dòng. Đổi lại phải cập nhật `cap_nhat` của hai ghi chú đó.

### Bước 2: Thêm cửa cho dòng cấm

Định nghĩa đếm, để acceptance kiểm được:

Định nghĩa đếm để acceptance kiểm được: dòng cấm là dòng bắt đầu bằng `-`, `*`, số hoặc `>`
và chứa một trong `CẤM|Không|không|Đừng|đừng|KHÔNG`; dòng đó gọi là có cửa khi cùng dòng chứa
một trong `trừ khi|chỉ khi|chỉ dùng|được phép|ngoại lệ|nếu không|khi nào`.

Số đo theo định nghĩa này: `AGENTS.md` **47 dòng cấm, 3 có cửa**. `AGENTS.local.md` **26 dòng cấm, 1 có cửa**.

Ba nhóm:

| Nhóm | Số dòng | Cách xử |
|---|---|---|
| Kỹ thuật, đổi được thành khẳng định | khoảng 28 | "Không render song song" → "Render chạy một lượt mỗi lúc; xem khoá bằng `render-lock.sh status`" |
| Có điều kiện tự nhiên | khoảng 22 | Viết rõ cửa: "…trừ khi anh nói rõ trong tin nhắn đó" |
| Guardrail cứng, hậu quả không sửa được | 16, liệt kê ở dưới | Giữ cấm, thêm một dòng hậu quả |

Mười sáu dòng guardrail cứng, giữ nguyên dạng cấm: bí mật/khoá (§5), `minimal-talking-head` (§16),
dữ liệu RM, ngân hàng và nội dung tiền bạc, bản quyền và nhãn AI, R3 không tự làm,
phạm vi `write_scope`, render song song, xoá backup chưa kiểm, xoá dữ liệu chưa có bản sao,
merge `main`, đẩy `feat/*` khi chưa duyệt, gọi `gflow` ngoài cổng ngân sách,
tự sửa `AGENTS.md` và bộ kiểm, đọc `ds-gu-anh-long` khi chưa gõ đúng cú pháp.

### Bước 3: Thêm mục Directive/Inquiry, chỉ cho chat

Chèn vào `AGENTS.md` §3, 6 dòng, **có câu giới hạn phạm vi ngay dòng đầu**:

```
- Mục này chỉ áp cho chat có người. Headless theo `.agents/WORKER.md`: task là lệnh, cứ làm.
- Đọc tin nhắn là **Directive** (lệnh làm) hay **Inquiry** (hỏi, phân tích)?
- Inquiry: chỉ đọc và trả lời, không sửa file, không chạy build.
- Directive: làm tới cùng trong phạm vi, chỉ hỏi khi thiếu dữ kiện chặn.
- Không chắc: coi là Inquiry, trả lời kèm một dòng "muốn em làm luôn thì nói".
- Ví dụ: "repo này có gì" = Inquiry. "lấy bài học từ repo này" = Directive.
```

### Bước 4: Viết chuẩn thành một ghi chú `map/`

`map/quy-trinh/chuan-harness.md`, có frontmatter theo `map-lint`, nội dung là bảng bảy khu
ở mục 5 cộng phép thử. Đây là nơi chuẩn sống, không phải file always-on.

### Bước 5: Khu 7 dùng ECC, không dựng kho mới

Bản 1 của doc này đề xuất `memory/` mới. Builder chỉ ra `.ecc/memory/project/lessons/` đã có
48 bài học, đã gitignored, và hai thẻ vai (`tho`, `truc-ca`) đã dặn chạy
`bash tools/brain/ecc.sh memory search "<từ khoá>" --limit 3` đầu phiên. Dựng kho thứ hai
là chia đôi bài học và mâu thuẫn với hai thẻ đang chạy.

Vậy bước 5 là làm chỉ mục, không phải làm kho:

- `bash tools/brain/ecc.sh memory index` sinh `.ecc/memory/INDEX.md`, mỗi bài học một dòng
  (id, tiêu đề, tag). Nếu lệnh chưa có thì viết vào `tools/brain/ecc.sh`, đây là chỗ thứ hai
  được đụng `tools/`.
- Thêm một dòng vào đầu `AGENTS.md` §7 (Brand memory): "Bài học vận hành ở `.ecc/memory/`;
  đầu phiên chat đọc `INDEX.md`, cần chi tiết thì `ecc.sh memory search`."
- Không tạo `memory/` ở gốc. Không có file nào vào git. `anh-long/` không tồn tại, nên
  không có chuyện đẩy ràng buộc cá nhân lên `origin`.

## 7. Đo thành công

| Chỉ số | Trước | Sau (đích) | Lệnh đo |
|---|---|---|---|
| Always-on | 45,656 B | ≤ 30,000 B | `wc -c AGENTS.md AGENTS.local.md ~/.dsh/AGENTS.md` |
| `AGENTS.local.md` | 17,868 B | ≤ 11,000 B | `wc -c AGENTS.local.md` |
| Dòng cấm có cửa | 3/47 và 1/26 | ≥ 80% | script ở mục 8 |
| Mục con trỏ | 9 | 0 | `grep -c 'lên `AGENTS.md' AGENTS.local.md` |
| Khu 7 có chỉ mục | không | `INDEX.md` ≥ 48 dòng | `wc -l .ecc/memory/INDEX.md` |
| `effort=` trong task template | 1 | 0 | `grep -c '^effort=' .agents/task-template.md` |

## 8. Kiểm sau khi làm

```bash
# 1. ngân sách
wc -c AGENTS.md AGENTS.local.md ~/.dsh/AGENTS.md

# 2. đếm dòng cấm có cửa (đúng định nghĩa mục 6 bước 2)
python3 - <<'EOF'
import re
ban=re.compile(r'\b(CẤM|Không|không|Đừng|đừng|KHÔNG)\b')
door=re.compile(r'(trừ khi|chỉ khi|chỉ dùng|được phép|ngoại lệ|nếu không|khi nào)',re.I)
for f in ['AGENTS.md','AGENTS.local.md']:
    bl=[l for l in open(f) if l.lstrip().startswith(('-','*','>')) or l.lstrip()[:2].rstrip('.').isdigit()]
    hit=[l for l in bl if ban.search(l)]
    withdoor=[l for l in hit if door.search(l)]
    pct = 100*len(withdoor)/max(len(hit),1)
    print(f"{f}: {len(hit)} dòng cấm, {len(withdoor)} có cửa ({pct:.0f}%)")
EOF

# 3. luật nào mất: so với bản lưu
diff <(grep -oE '\b(R3|scope-claim|RESULT\.json|theme-gate|impeccable-agent|ds-gu-anh-long|minimal-talking-head|ctx-meter|HANDOFF)\b' .agents/backup/agents-chuan-7-khu-20261128/AGENTS.md.bak | sort -u) \
     <(grep -oE '\b(R3|scope-claim|RESULT\.json|theme-gate|impeccable-agent|ds-gu-anh-long|minimal-talking-head|ctx-meter|HANDOFF)\b' AGENTS.md | sort -u)

# 4. bản đồ còn đúng
python3 tools/map-lint.py map

# 5. khu 7 đọc được
bash tools/brain/ecc.sh memory search "harness" --limit 3
```

`giong-check` hiện đỏ trên cả hai file luật: `AGENTS.md` 19 lỗi, `AGENTS.local.md` 21 lỗi,
gần hết là em-dash. Đợt này **không** đòi xanh toàn bộ. Chỉ sửa em-dash trên dòng bị đụng tới,
và ghi lại baseline đỏ vào báo cáo. Muốn xanh hết thì mở task riêng, vì sửa 40 dòng làm đổi
chữ của luật, không phải việc của đợt dọn cấu trúc.

Trước khi sửa phải lưu bản cũ vào `.agents/backup/agents-chuan-7-khu-20261128/`.

## 9. Cách làm đã cân nhắc và loại

| Cách | Vì sao loại |
|---|---|
| B: cắt thẳng, không viết chuẩn | Nhanh hơn 2 giờ, nhưng lần 09/11 đã cắt 21% rồi phình lại. Không chuẩn thì lặp lần thứ tư. |
| C đầy đủ: bê nguyên khối Codex/Gemini | Thêm 3-5 KB always-on, ngược mục tiêu giảm. Chỉ bê mục Directive/Inquiry. |
| Tách `AGENTS.md` thành nhiều file trỏ nhau | DSH không tự nạp file được trỏ tới; mỗi lần đọc thêm là một lượt. |
| Bỏ hẳn `AGENTS.local.md` | Còn dữ kiện thật (ngưỡng token, endpoint, đường dẫn). Chỉ cắt, không bỏ. |
| Dựng `memory/` song song ECC | Chia đôi bài học, mâu thuẫn hai thẻ vai đang chạy, lại thêm một kho phải chăm. |

## 10. Việc chờ anh quyết

**Một câu duy nhất: danh sách cắt ở bước 1 có đúng ý anh không?**

Cụ thể là bốn chỗ em tự quyết mà anh nên xem lại:

1. Gộp bốn mục skill (emil, Motion/GSAP/three, Impeccable, mattpocock) thành một bảng 10 dòng
   trong `AGENTS.local.md`. Mất phần "vì sao chọn skill này", giữ tên và đường dẫn.
2. §16 SRE daemon cắt còn 3 dòng trạng thái, chi tiết trỏ `map/cong-cu/`. Mất mô tả cơ chế
   tự cứu trong file always-on.
3. Ngân sách khu 2 là **11 KB**, không phải 8 KB. Muốn 8 KB thì phải cắt §11 luật giọng
   khỏi file local (nó đang là bản sao con trỏ của `~/.dsh/AGENTS.md`).
4. `giong-check` không đòi xanh trong đợt này, chỉ ghi baseline đỏ.

Em để ngỏ. Anh gật thì em làm bước 1, chạy đo, rồi bước 2.

---
loai: kiem-tra
cap_nhat: 2026-12-08
nguon: đối chiếu toàn bộ ghi chú với plans/claudeteam-th-suy-ngh-polished-fox.md và E:\AI\Claude\CLAUDE.md
chu_so_huu: claude-team-pc
---
# Kiểm tra bản đồ (25/11/2026)

Ghi chú này liệt kê ngắn những gì đã sửa ở lượt kiểm, và những chỗ còn "chưa xác minh".

## Đã sửa
- Bí mật: bỏ IP LAN và IP các node Tailscale khác khỏi `tong-quan-may`, chỉ giữ IP Tailscale của Mac. Bỏ chỉ dẫn đọc `cc-routing.json` trong `dsh-tho` (thư mục config chứa khoá, cấm đọc). Bỏ chi tiết liệt kê nội dung vùng RM trong `house` và `sao-luu`.
- Wikilink: `00-BAT-DAU` thành `00-bat-dau` trong `cau-truc-ws`, `so-sach`. Đổi link mô tả nấc thang model trong `so-sach` sang `chi-huy` và `dsh-tho`. Không còn link chết.
- Frontmatter: cả 42 ghi chú đủ `loai`, `cap_nhat`, `nguon`, `chu_so_huu`. Không ghi chú nào quá 120 dòng.
- Sai đường dẫn: sửa dấu gạch chéo ngược bị nhân đôi (`E:\\...`) trong `o-dia-va-don-dep`, `sao-luu`, `so-sach`, `nhan-dien`, `day-chuyen-video`.
- Sai sự thật so với kế hoạch và CLAUDE.md:
  - `noi-dung-nen-tang`: bỏ "41 video kit" (41 là số kit, kênh chỉ có 1 video public).
  - `kiem-tien-nen-tang`: bỏ hướng B2B (kế hoạch dừng dịch vụ cho shop).
  - `o-dia-va-don-dep`: macOS update thu 0–3 GB (không phải 0–8). Zalo media ghi chưa xác minh.
  - `am-thanh`: 8–10 dB là đề xuất của em, không phải anh chốt.
  - `anh-va-veo`: luật 5 nằm ở CLAUDE.md, không phải AGENTS.md.
  - `anh-long`: G5 không có trong kế hoạch. Thêm ngoại lệ chat không nới luật bảo vệ.
  - `gemini`: bỏ tên model và tài khoản không có trong nguồn.
  - `bi-mat`: quyết định P03 của anh ghi chưa xác minh.
  - `trend`: kế hoạch ghi key trong project upload, hồ sơ khảo sát đề nghị tách, chưa chốt.
  - `tong-quan-may`, `tang-2-claude-mac`: Claude Code trên Mac theo kế hoạch là tầng 2 qua môi trường SSH, CLAUDE.md còn ghi cũ.
  - `may-launchd`: SRE không canh cổng 4318 (Flow đã chết). Ca đêm, brief ghi rõ là kế hoạch, chưa cài.
  - `giao-viec-dsh`, `vung-cam`: thư mục `gates/` mới là dự kiến, bộ kiểm hiện ở `checks/`.
- Mâu thuẫn đã thống nhất: giao song song 3–4 phiên DSH nếu `write_scope` không giao nhau (`chi-huy`). Số giây footage chatgpt-wallet 181 s theo kế hoạch (`engine-footage-f1`, `day-chuyen-video`, `o-dia-va-don-dep`). Đường dẫn `tools/core/render-lock.sh` (`su-co-thuong-gap`). Vị trí `data/company` (`cau-truc-ws`, `house`, `vung-cam`). Tên "Claude PC" (`pro-ca-nhan`, `thu-tu-uu-tien`). P07 và `b03181e` (`dsh-tho`). Script `p03-sync-env.sh` dùng một lần (`su-co-thuong-gap`). Mục tiêu 72 giờ ghi là mục tiêu (`chi-huy`).
- Vùng cấm (kiểm 25/11): không lệnh nào trỏ vào RM hay `skills/minimal-talking-head` ngoài việc ghi là cấm. **Đổi từ 01/12:** AGENTS §16 cho Claude Team (toàn quyền) và Pro (theo việc giao) ghi skill, nên [[dsh-talking-head]] có lệnh trỏ vào skill (cổng D1 `checks/check-d1.sh`, bộ kiểm `checks/`), hợp lệ. DSH và Gem vẫn không ghi vào đó. RM vẫn chỉ được ghi là cấm (đối chiếu lại 08/12).

## Còn chưa xác minh
- ~~Nội dung trích từ `PROTOCOL.md`, `AGENTS.md`, `WORKER.md`, `MODEL-ROUTING.md`.~~ Đã đối chiếu 26/11 (Claude Mac tầng 2). Bậc R2 khớp PROTOCOL §2. Meta task: khối `<!-- meta -->`, `khoá=giá trị`. Ngưỡng chat ở AGENTS §0.2 mục 5 (không phải §13). Đã sửa `giao-viec-dsh`, `bao-cao-va-ban-giao`, `dsh-tho`, `chi-huy`, `mo-phien-tang-2`, `cau-claude-bridge`, `kiem-chat-luong`, `tong-quan-may`, `cau-truc-ws`, `lo-trinh` (khoá băm phủ bộ kiểm trong `$WS`, không phủ `~/claude-bridge/checks/*.py`; `result-check` chạy qua `fallback-result`; DSH không có nấc lên model; `lech_spec` bắt buộc theo WORKER).
- Các mã commit (`b03181e`, `d51d336`, `766f746`, `f2696de`, `ce33aee`...) và số liệu đo trên Mac ngày 25/11.
- Claude Code đã cài trên Mac hay chưa, và `CLAUDE.md` (PC) chưa được sửa theo kế hoạch §7.5.
- ~~Tên "Claude PC" trong AGENTS.md §16 có đúng là Pro cá nhân không.~~ Đã kiểm 25/11: đúng (lệnh gốc 20/11). Từ 01/12 §16 ghi thẳng «Claude Team» và «Claude Pro cá nhân». Thử nghiệm 25/11: agent Haiku chỉ đọc bản đồ trả lời đúng 8/8 câu nhận việc.
- Bậc rủi ro của việc tạo file `STOP`.
- Vị trí chính xác `data/company`.
- Số video cũ trên kênh Robert Kin cần xử lý.
- Ghi chú `do-thi-code`: đồ thị không chứa đường dẫn RM, và việc kéo đồ thị về PC có hợp quyết định "không kéo dữ liệu về PC" không.
- Drive for desktop, số dư credit gflow, trạng thái `result-check`, `trends/pull.mjs`, `long16`, nhãn AI trong `upload.mjs` (các mục này theo kiểm ngày 25/11, có thể đã đổi).

## Lệch ở file nguồn (đã xử lý 26/11)
- `task-template.md` `subagents=allow` → chú thích đổi sang `subagents=yes` (tối đa 4), khớp `run-task.sh`.
- `task-template.md` `risk=normal` → `risk=R1`; giữ `approved_by=lead` (quy ước 200 task đang dùng). Kèm vá `night-run.sh`: trước chỉ chặn đúng chữ `high`, task ghi `risk=R3` sẽ bị ca đêm chạy tự động (chưa xảy ra: night-run chưa cài, chưa task nào ghi R3). Fixture `03-demo-r3.md`, `--dry-run` in CHẶN.
- `MODEL-ROUTING.md`: gắn biển "lỗi thời một phần" đầu file, trỏ AGENTS §0.1–0.2 và [[dsh-tho]]. Thân file chưa viết lại.
- `PROTOCOL.md` §10: bản đồ là `map/`; `~/BAN_DO/` thôi làm bản đồ, riêng `~/BAN_DO/graph/` vẫn dùng (xem [[do-thi-code]]).

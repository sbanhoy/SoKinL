---
loai: cua-vao
cap_nhat: 2026-12-08
nguon:
  - C:\Users\Long\.claude\plans\claudeteam-th-suy-ngh-polished-fox.md (kế hoạch SoKinL v3, duyệt 24/11)
  - E:\AI\Claude\CLAUDE.md (hạ tầng, công cụ PC)
  - $WS/AGENTS.md v3 (commit 766f746, anh duyệt 25/11), $WS/.agents/PROTOCOL.md, $WS/.agents/MODEL-ROUTING.md, $WS/.agents/result.schema.json; plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 3 (anh duyệt 26/11)
chu_so_huu: chi-huy
---
# 00 - Bắt đầu: đọc file này trước mọi việc

File này ngắn. Đọc hết (khoảng 2 phút), rồi chỉ mở đúng ghi chú mình cần. Đừng đọc cả bản đồ.

## 1. Năm dòng cần nhớ

1. **Công ty:** SoKinL, công ty một người của anh Long. Xưởng video AI chạy 24/7 trên Mac mini. Dự án tên **Kiếm tiền Social** (anh chốt 08/12/2026): làm kênh YouTube bí danh "Kin" (ngách AI + tiền bạc, mặt thật), thêm FB và TikTok.
2. **Mục tiêu:** doanh thu từ nền tảng, không làm dịch vụ cho shop. Nhịp: 1 video dài 8-12 phút + 1 bản dọc mỗi tuần, anh chỉ tốn khoảng 4 giờ/tuần. Mốc gần: 08/12/2026 tập 1 public. Xem [[lo-trinh]].
3. **Ai quyết:** anh Long là chủ, duyệt R3b. Anh mở chat thì Claude Team trên PC là chỉ huy. Chỉ bên cầm gậy (chỉ huy hoặc DSH trực ca) được giao việc cho DSH. Thang người quyết: tick → [[truc-ca]] → [[team-nen]] → [[fable-quyet]] → anh. Xem [[chi-huy]] và [[anh-long]].
4. **Xưởng ở Mac:** `$WS` = `/Users/luongthanhvanlong/VScode/Content Creater`. Footage, render, sổ sách đều nằm ở Mac. PC chỉ ra lệnh và xem. Không kéo dữ liệu xưởng về PC.
5. **Em phải làm trước khi bắt tay:** (a) xác định mình là ai (bảng mục 2); (b) đọc đúng các ghi chú ở bảng đó; (c) nhìn `cap_nhat` của ghi chú, cũ hơn 30 ngày thì coi là nghi vấn; (d) không chắc thì dừng (mục 5).

## 2. Em là ai? Đọc ghi chú nào?

| Nếu em là | Đọc tiếp (theo thứ tự) |
|---|---|
| **DSH** (thợ DeepSeek, chạy headless theo task file; vai trực ca thì đọc [[truc-ca]] trước) | [[dsh-tho]], [[giao-viec-dsh]], [[r0-r3]], [[bi-mat]], [[vung-cam]], [[bao-cao-va-ban-giao]] |
| **Phiên Claude Code trên Mac** (tầng 2, mở từ PC qua SSH) | [[tang-2-claude-mac]], [[mo-phien-tang-2]], [[r0-r3]], [[bi-mat]], [[vung-cam]], [[tong-quan-may]] |
| **Subagent Claude** (do chỉ huy hoặc phiên khác sinh ra) | [[subagent]], [[r0-r3]], [[bi-mat]], [[vung-cam]], [[bao-cao-va-ban-giao]] |
| **Claude chỉ huy** (app Claude Team trên PC; bản chạy nền `team-run.sh` thì đọc [[team-nen]] trước) | [[chi-huy]], [[thu-tu-uu-tien]], [[day-chuyen-video]], [[lo-trinh]], [[_kiem-tra]] |
| **Claude Pro cá nhân** (app Claude trên PC, tài khoản Pro, tới 15/12) | [[pro-ca-nhan]], [[vung-cam]], [[r0-r3]], [[bi-mat]], [[bao-cao-va-ban-giao]]. Hộp việc mới (Mac): `.agents/inbox/pro/`; hộp cũ (PC, việc minimal): `E:\AI\Claude\hop-viec\pro-ca-nhan\` |
| **Script / launchd** (không phải agent, chỉ để tra) | [[may-launchd]], [[lich-chay]], [[dich-vu]] |

Sau đó mở thêm ghi chú theo đề tài của việc (mục 4). Tối đa 4-5 ghi chú cho một việc.

## 3. Mười luật không được phạm
1. Không tự làm R3. R3a (đăng bài, xoá backup đã kiểm, restart dịch vụ, push `feat/*`) chỉ qua phiếu, Fable hoặc Team nền duyệt. R3b (khoá, plist, tunnel, chi tiền ngoài kế hoạch, xoá dữ liệu chưa có bản sao đã kiểm, merge `main`) chỉ anh duyệt. Xem [[r0-r3]].
2. Không in, chép, ghi giá trị khoá/token/`.env`/file cấu hình có khoá vào chat, log, RESULT, git. Chỉ ghi đường dẫn. Xem [[bi-mat]].
3. Không đọc, ghi, sao chép dữ liệu RM ngân hàng (`rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*`). RM đã xoá 26/11, không cào lại. Xem [[vung-cam]].
4. `skills/minimal-talking-head/` tới 15/12/2026: chỉ Claude Team sửa skill (`SKILL.md`, script, kiến thức); Pro, Gem, DSH được dùng skill, đầu ra ghi vào `work/` (AGENTS.md §16, sửa 09/12). Xem [[vung-cam]], [[pro-ca-nhan]].
5. Không tên ngân hàng, không dữ liệu khách thật, không khuyên sản phẩm cụ thể, không lead tài chính. Xem [[ngan-hang-ymyl]].
6. Không làm nội dung hàng loạt kiểu mẫu chung, TTS + slideshow, clip người khác, giọng AI tư vấn tài chính. Phải gắn nhãn AI. Xem [[noi-dung-nen-tang]].
7. Không báo "xong" khi chưa có artifact + `RESULT.json` hợp lệ + mọi `qc=` xanh chạy lại độc lập. Chưa kiểm thì ghi "chưa nghiệm thu". Xem [[bao-cao-va-ban-giao]].
8. Không ghi vào thư mục khi chưa `scope-claim`; thấy `BỊ GIỮ` thì dừng. Không chạy hai render cùng lúc. Xem [[giao-viec-dsh]].
9. Không gọi `gflow` tiêu credit ngoài cổng ngân sách `gflow_gate.py`. Xem [[anh-va-veo]].
10. Không sửa `AGENTS.md`, bộ kiểm (`gates/`, `checks/`) khi chưa được duyệt. Xem [[thu-tu-uu-tien]].

## 4. Mục lục theo thư mục

### phong-ban (ai làm gì)

| Ghi chú | Một dòng |
|---|---|
| [[chi-huy]] | Claude Team trên PC: chọn đề, viết task, nghiệm thu, giữ sổ, cầm gậy khi chat |
| [[truc-ca]] | DSH trực ca, bậc 1: chia kế hoạch ngày thành task R0-R1, lập phiếu |
| [[team-nen]] | Claude Team Opus nền, bậc 2: kế hoạch ngày, duyệt R2/R3a, 6 lượt/ngày |
| [[fable-quyet]] | Fable 5.2, bậc 3: duyệt đăng, kế hoạch tuần, leo thang, kiểm toán; 15$ + 5$ |
| [[tang-2-claude-mac]] | Phiên Claude Code trên Mac: IT, dọn ổ, sửa cầu, đọc log tại chỗ |
| [[subagent]] | Claude con: phản biện, nghiên cứu; trên 3 agent phải anh gật |
| [[dsh-tho]] | DSH + DeepSeek V4.1 Flash: nháp, code, dựng; task hẹp |
| [[may-launchd]] | Tầng 5: launchd và script, 0 token |
| [[anh-long]] | Chủ: mục tiêu, duyệt R3b, các cổng G1-G4 |
| [[gemini]] | Gemini ngoài bộ máy: anh dùng tay, không dùng tài khoản sở hữu kênh |
| [[pro-ca-nhan]] | Pro cá nhân là worker, nhận việc từ chỉ huy (tới 15/12) |

### luat (không được phạm)

| Ghi chú | Một dòng |
|---|---|
| [[r0-r3]] | Bậc rủi ro R0-R3b và ai duyệt |
| [[bi-mat]] | Khoá một cửa `~/.config/sokinl/secrets.env`, file cấm đọc, việc làm khi lộ |
| [[ngan-hang-ymyl]] | Luật ngân hàng và nội dung tiền bạc |
| [[noi-dung-nen-tang]] | Inauthentic, nhãn AI, bản quyền, luật từng nền tảng |
| [[vung-cam]] · [[goc-repo]] | Thư mục và dữ liệu cấm đụng · gốc repo chỉ có mục trong `tools/root-allow.txt` (`root-lint.sh`) |
| [[thu-tu-uu-tien]] | Luật mâu thuẫn thì theo thứ tự nào |

### quy-trinh (làm việc thế nào)

| Ghi chú | Một dòng |
|---|---|
| [[giao-viec-dsh]] | Task file, `write_scope`, `qc=`, `run-task.sh`, `verify-task.sh` |
| [[mo-phien-tang-2]] | Mở phiên Claude Code trên Mac và các lệnh `mac-run` |
| [[bao-cao-va-ban-giao]] | RESULT v2, định nghĩa "xong", báo cáo cho anh |
| [[gem-tham-dinh-video]] | Gem soi bản dựng: phiếu mẫu, anh thả video từ Telegram, chỉ huy cắt khung xác nhận |
| [[ho-so-viec]] | `JOB.md` chung bốn bên: đang cầm, bảng bước, dùng lại đầu ra, cầm tiếp khi hết quota |
| [[chuan-harness]] · [[den-bao-context]] · [[trung-thuc-va-nghiem-thu]] | Chuẩn bảy khu · đèn context · sáu cổng §13 ([[cong-quy-trinh]]) · báo cáo trung thực |

### he-thong (máy và dịch vụ)

| Ghi chú | Một dòng |
|---|---|
| [[tong-quan-may]] | Mac mini M4, PC, Tailscale, SSH |
| [[dich-vu]] | Dịch vụ launchd đang chạy, cổng 4317 và 7787 |
| [[lich-chay]] | Ca 20h/00h/06h/17h, night-run, brief 06:30 |
| [[cau-claude-bridge]] | `~/claude-bridge`: run-task, verify-task, wrapper |
| [[studio]] | `sokinl-ai`: studio dựng video, release và rollback |
| [[house]] | `sokinl-house` |
| [[su-co-thuong-gap]] | Sự cố hay gặp và cách xử |

### cong-cu (công cụ sản xuất)
| Ghi chú | Một dòng |
|---|---|
| [[long16]] | Engine master 16:9, DỰ KIẾN, v0 trước 05/12 |
| [[studio-kits]] | Kit video SoKinL và Engine Motion v2 |
| [[chon-skill]] · [[kho-skill]] · [[ref-scan]] | Việc nào dùng skill nào (`skill-router.sh`) · kho chung `skills/` + `skill-sync.sh` (4 bên cùng thấy) · quét repo tham chiếu 3 hãng |
| [[am-thanh]] | Giọng VieNeu, phụ đề whisper, nhạc, chuẩn âm lượng |
| [[anh-va-veo]] | Ảnh AI và Veo qua gflow (Gemini làm B-roll, project Long-Sokinl), cổng ngân sách |
| [[kiem-chat-luong]] | QC video, gates, bộ kiểm |
| [[dang-bai-youtube]] | Cổng duyệt đăng YouTube, `publish-gate.mjs` |
| [[trend]] | Nguồn trend, chấm điểm, lọc đề |
| [[do-thi-code]] | graphify: hỏi đồ thị code trước khi SSH đọc file |
| [[dsh-talking-head]] | Anh đang training AI: upgrade, bản nâng cao, Kallaway; cả ba về một skill |
| [[deepseek-connect]] | Hàng đợi việc MCP cho agent: server, console, plugin DSH, worker headless |

### du-lieu (dữ liệu và ổ đĩa)

| Ghi chú | Một dòng |
|---|---|
| [[cau-truc-ws]] | Cấu trúc thư mục `$WS` trên Mac |
| [[o-dia-va-don-dep]] | Ổ Mac, ngưỡng trống, luật dọn an toàn |
| [[sao-luu]] | Backup, Drive (bật lại qua Drive API 27/11), git |
| [[so-sach]] | Sổ run, token, chi phí, kênh |

### kenh (chiến lược kênh)

| Ghi chú | Một dòng |
|---|---|
| [[dinh-vi]] | Định vị "AI đọc - Kin soi", ngách, rào chắn nhiều ngách |
| [[nhan-dien]] | Nhận diện SoKinL v1.2 |
| [[day-chuyen-video]] | Dây chuyền 1 video mỗi tuần, cổng G1-G4 |
| [[kiem-tien-nen-tang]] | Luật kiếm tiền YouTube, FB, TikTok ở Việt Nam |
| [[lo-trinh]] | Mốc 08/12, 24/12, 22/02/2027, 24/05/2027 và ngưỡng đổi hướng |

## 5. Khi gặp chuyện

- **Sự cố** (dịch vụ chết, render treo, lệnh lỗi lạ): mở [[su-co-thuong-gap]] trước, đừng tự đoán.
- **Không chắc** (luật mơ hồ, việc ngoài phạm vi, hai tài liệu nói khác nhau): dừng, ghi `RESULT.json` với `status=blocked` và mục `needs_user`, hỏi chỉ huy. Luật mâu thuẫn: xem [[thu-tu-uu-tien]].
- **Đụng R3** (đăng, chi tiền, xoá, bảo mật, plist): dừng ngay, lập phiếu (`tools/brain/decisions.mjs`). R3b thì chuẩn bị sẵn, để anh bấm. Xem [[r0-r3]].
- **DSH báo lỗi:** dừng, báo lại, không tự đoán làm tiếp. Fail 2 lần thì `run-task.sh` sinh phiếu `fail2`, không vòng 3.
- **Thấy bí mật bị in ra:** coi là sự cố S2, báo chỉ huy ngay. Xem [[bi-mat]].

## 6. Cách cập nhật bản đồ

- **Bản gốc:** `$WS/map/` trên Mac, có git. Tạo 25/11/2026 (commit `9d6a7b4`). Mở bằng Obsidian trên Mac (cài 08/12, vault `map/`); mọi agent chạy trên Mac, PC chỉ SSH vào.
- **Khi hệ thống đổi** (dịch vụ, lịch, luật, đường dẫn): sửa ghi chú liên quan trong cùng ngày, đổi `cap_nhat`, commit.
- **Kiểm trước khi commit:** chạy `python3 tools/map-lint.py map`. Lint kiểm: frontmatter đủ 4 khoá, wikilink trỏ đúng file, mỗi ghi chú ≤120 dòng, `00-bat-dau.md` ≤150 dòng, không có chuỗi giống khoá. Kết quả kiểm 25/11: [[_kiem-tra]].
- **Ai được sửa gì:** Claude chỉ huy sửa mọi ghi chú (`luat/` phải khớp `AGENTS.md`; sửa `AGENTS.md` cần anh duyệt).
  - Phiên Claude trên Mac: `he-thong/`, `du-lieu/`, `cong-cu/` khi chỉ huy giao việc.
  - DSH: chỉ sửa file nằm trong `write_scope` của task; bản sửa do chỉ huy duyệt rồi mới tính.
  - Subagent: không sửa; trả đề xuất trong báo cáo.
- **Ghi chú chỉ TÓM TẮT, trỏ tới nguồn thật** (`AGENTS.md`, `PROTOCOL.md`, `MODEL-ROUTING.md`, `result.schema.json`). Không chép nguyên văn. Mâu thuẫn thì nguồn thật thắng, rồi sửa ghi chú. Chỗ chưa kiểm ghi "chưa xác minh", không bịa.

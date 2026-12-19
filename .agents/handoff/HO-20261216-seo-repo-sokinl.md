# Handoff 16/12: đưa repo SoKinL lên Google (chat chỉ huy)
Xong: README + LICENSE CC BY-NC 4.0 (d25a73a, 506de40), mô tả + 10 topics, release v1.0.0, homepage repo = studio.kimminso.com,
trang giới thiệu SEO https://sbanhoy.github.io/SoKinL/ (nhánh gh-pages, nghiệm thu browse.mjs 0 lỗi; trỏ về Studio 4 chỗ).
Đang chờ: PHIEU-GEM-34 (Studio trang chủ studio-next.html trỏ ngược về repo + trang giới thiệu). Khi có TU-GEM-2026-12-16-34:
chỉ huy kiểm grep/diff, restart 4317, nghiệm thu trình duyệt studio.kimminso.com theo checklist, commit riêng file studio-next.html.
Chờ anh: Google Search Console (mã xác minh thẻ HTML → gắn vào gh-pages index.html, nộp sitemap.xml); tải og.png làm Social preview.
- 16/12: đã gắn mã xác minh Google vào gh-pages index.html; chờ anh bấm Xác minh + nộp sitemap.xml.
- 16/12: anh đã xác minh Search Console + nộp sitemap, không lỗi. Việc SEO đóng; còn tuỳ chọn: xác minh miền kimminso.com (DNS), Social preview og.png, đăng link lấy backlink.
- 16/12: Studio studio.kimminso.com đã xác minh Search Console (mã riêng từng trang, không dùng chung) + yêu cầu lập chỉ mục. Còn lại duy nhất: anh tự tải ~/Downloads/sokinl-social-preview.png làm Social preview.
- 16/12: bật secret scanning + push protection + Dependabot alerts/fixes (0 cảnh báo lúc bật); repo hồ sơ sbanhoy/sbanhoy: anh không muốn thêm repo, đã chuyển private, chờ xoá (thiếu quyền delete_repo); bio + website hồ sơ.
- 16/12: tắt Wiki, Projects, Discussions (đều trống); giữ Issues cho người góp ý.
- 16/12: tắt Dependabot auto-fix (tạo 5 PR rác), đã đóng PR #4-#8 + xoá nhánh; giữ alerts: 54 mở (critical 11, high 25) toàn ở kits/, skills/minimal-talking-head/remotion, skills/design-dna, tools/browse-deps; sokinl-ai không có. Cần phiếu nâng thư viện có render thử. Lưu ý kit tên shinhan-mylife-9x16 đang public.
- 16/12: DSH nâng browse-deps + design-dna (0 lỗ hổng, test 9/9, chỉ huy chạy lại xanh). Còn: minimal-talking-head/remotion (Claude Team) + kits cũ. Kit shinhan gỡ ở f801091+f70bc58.
- 16/12: anh đóng chat. Việc còn lại (Remotion minimal-talking-head + kits cũ, 46 cảnh báo; tên shinhan trong _archive/lịch sử) anh giao Gem phân tích kiểu thao tác người dùng, Gem báo về chỉ huy sau.
- 16/12 (chat 8) gộp gh-pages vào main/docs (f91b942), Pages nguồn main /docs, đã xoá nhánh gh-pages; trang 200 + mã Search Console còn.

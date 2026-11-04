# App — Ý tưởng thành phim (Image to Film)

## Link
https://flow.google.com/project/631f27e5-e7db-45d6-9970-588e719b5794/tool/dd573ab5-b2c8-49e5-b5dc-cf969fd2fa38

## Mục tiêu
Một ảnh + một câu yêu cầu → app tự hiểu thể loại → viết treatment/kịch bản →
shot list/storyboard → prompt Flow/Veo. Không hardcode sản phẩm.

## Đã có trong UI
- Ảnh tham chiếu: upload local hoặc Flow Gallery.
- Yêu cầu text; mô tả ảnh optional.
- Định dạng: Tự động, Quảng cáo sản phẩm, Phim ngắn, Mood film, Fashion lookbook, UGC.
- Thời lượng 15/20/30s; tỷ lệ 16:9/9:16; tông cảm xúc.
- 3 tab: Kịch bản, Storyboard, Prompt Veo.
- Credit guard: không tự render video; viết kịch bản/prompt free.

## Trạng thái test
- Upload ảnh trâu qua Gallery: OK.
- Nút "Viết kịch bản": đang kẹt ở bước AI khi test (quá 5 phút), chưa trả kết quả.
- Không sinh ảnh/video; không đốt credit trong test này.
- Cần fix: script engine phải trả ngay (deterministic template hoặc AI call có timeout/fallback).

## Script mẫu
`script-buffalo-1993.md` — phim ngắn 30s, 5 cảnh, viết tay để chứng minh hiểu
yêu cầu "tuổi thơ 1993 ở nông thôn".

## Next
1. Fix script engine (instant fallback).
2. Test lại với ảnh trâu + câu yêu cầu.
3. v2: "Dựng phim" nối Add to Scene → video 4/6/8s, chỉ sau khi duyệt credit.

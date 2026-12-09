# Content safety: keep a video eligible for TikTok and Facebook Reels

Source: `plans/reports/research-261022-1500-tiktok-suppression-policy-report.md` (22/10/2026). Read its section 1 once: TikTok does **not**
publish a banned-word list, it judges by behaviour. Official rules cover scams and get-rich-quick offers, exaggerated health and
weight claims, reused content that adds nothing, undisclosed commercial content and unlabelled realistic AI media. The word table below
is community experience (GHTK, Sapo, GHN blogs, which copy each other), so it is a **cheap risk cut, never a promise** that a video
will or will not be limited. Gate A warns; it blocks only the few words that cost most where they are read first.

## What the lint reads
The platform reads the voice (ASR), the text on screen (OCR) and the post caption. Change the **script**, not only the screen:
a word still spoken is still heard. Never hide a word with dots, icons or misspellings ("K.i.ế.m t.i.ề.n", "Sàn S"); the sources say
the platform recognises them and a viewer finds them odd. Say the thing another way (`content-safety-terms.json` has the swap per word).

| Place | Zone | Level of a table word of `error` level |
|---|---|---|
| first sentence of the intro narration (first spoken line in motion) | opening | **error** |
| intro on-screen text and the script title (the cover, first frame); first storyboard scene in motion | cover | **error** |
| scene titles, title-like fields (`title`, `heading`, `headline`, `hook`, `kicker`) | title | **error** |
| first line of the post caption (`publish-copy.md` or `caption.txt` in the project) | caption-first | **error** |
| everything else spoken or written | body / caption | warning |
| words of `warn` level (soft: "kiếm tiền", "mua ngay", "nhanh tay", names of marketplaces, contact words) | any | warning |

Groups: violence (chết, giết, đâm, bom hàng, nổ đơn, tử huyệt), body (béo, mập, giảm cân), get-rich (làm giàu nhanh, x2, không cần vốn,
đa cấp, thu nhập thụ động), scam (hack, lừa đảo, buff view), bait (nhanh tay, cháy hàng), claim (trị dứt điểm, vĩnh viễn), contact (SĐT,
Zalo, Shopee), gambling. "100%" / "tuyệt đối" / "chắc chắn" are already warned by the absolute-claim check of gate A, so they are not
repeated here. Money amounts are **never** flagged: an example price is the channel's choice. The promise is what breaks the rule
("x2 tiền sau 7 ngày"), not the word "tiền".

## Fix, allow, or tune
1. **Fix** (default): use the swap in the message. "Tồn kho chết" → "tồn kho nằm lâu"; "đâm đơn" → "đơn dồn về"; "hack thuật toán" → "mẹo cho thuật toán".
2. **Allow on purpose**: a word the owner approved (a series name, a quote of the law about scams) goes in the project's script
   (`script.json` for explainers, `data/script.json` for motion):
   ```json
   "contentSafety": {"allow": [{"term": "tồn kho chết", "why": "tên chủ đề do chủ kênh duyệt 22/10"}]}
   ```
   An entry with no `why` is ignored and warned. The lint reads `term` as a phrase: allowing "tồn kho chết" silences "chết" inside it only.
3. **Tune per theme** in `theme.json`: `"contentSafety": {"add": [{"group": "niche", "pattern": "dư nợ", "level": "warn", "say": "khoản còn phải trả"}], "remove": ["giảm cân"]}`
   (a health theme that must talk about weight removes the word and keeps its own rules in `review.risks`).

## Not words, still on the checklist (do these when the video goes out)
- **Commercial disclosure**: a video that promotes your own course, product or shop needs the platform's disclosure switch (TikTok API
  `brand_organic_toggle`); without it the video can lose reach after a 24-hour notice. A pure lesson with no call to buy may not need it.
- **AI label**: drawn HTML/SVG scenes need none. Realistic AI photos or people do. A cloned voice that sounds like a real person: the
  careful choice is `is_aigc` on (owner decides).
- **QR codes**: never show a scannable one. The lint warns when an asset file name or the script mentions a QR; run the `kits/media-redact`
  scan and blur (`craft.md`, "Sensitive info"). Do not print phone numbers, Zalo, links or promo codes on screen or in the voice.
- **Originality**: each video has its own script and pictures; do not post two near-identical videos. No other app's watermark on a clip.
- **Posting**: one distinct caption per video (2–3 relevant hashtags, no marketplace names or money-fast tags), spaced times.

## Reviewer questions (gate A)
- Did the opening line or the cover use a word from the violence / body / get-rich groups? If it stays, is it in `contentSafety.allow` with a reason the owner would repeat?
- Does anything promise an income, a percentage gain or a time to money?
- Is a marketplace or contact name needed to teach the point, or can it say "các sàn"?

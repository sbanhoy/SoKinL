# Writing voice: plain, human narration for people outside the field

Every voiced video is written for one real person who knows **nothing** about the field. If that person could not retell a
scene to a friend after hearing it once, the scene is not finished. Facts and sources (see `evidence-discipline.md`) make
a video true; this file makes it understood. `review-script.py` checks the mechanical rules below, and gate A blocks
until a reviewer playing `script.json.audience` has retold every scene (see the review gates section of SKILL.md).

These rules are for every theme of the explainer kit and every voiced motion theme, not one channel: a theme only adds its own examples (its glossary, its sample openers). Wording that costs reach on TikTok / Reels is `content-safety.md`.

Motion projects: the same rules, with the field names of `data/script.json` (`audience` at the top, each scene's spoken text is its `lines[].text`; `review-motion-script.py` checks them and, for themes with `review.plainAudience`, `review/plain-retell.json` is asked for per scene id).

## 1. Pick the viewer first, per video
Before any line, fill `script.json.audience` for THIS topic (the theme's `audienceHints` are only a starting list):
```json
"audience": {"who": "chủ shop quần áo online 2 năm, bán trên sàn, tự làm hết",
             "knows": "biết giá nhập, giá bán; chưa từng tính phí sàn từng đơn",
             "wants": "biết giảm giá bao nhiêu thì vẫn có lãi",
             "worry": "sợ không sale thì mất khách"}
```
One person, concrete (job, situation, what they already do), never "mọi người" or "người dùng". Two topics in the same niche
usually have different viewers: "du học" speaks to a parent paying, "hướng nghiệp" to the 16-year-old student.

## 2. Write the story first, then fit it into the fields
1. Write `review/story-draft.md`: the whole video as you would **say** it to that person over coffee, 150–250 words, no
   field limits, no lists. Read it aloud in your head; if you would not say a sentence to a friend, rewrite it.
2. Only then cut it into `intro` / `scenes[]` / `outro`. Screen text (titles, widgets, `before`/`after`) may be short and
   telegraphic: it is a label. `vo` is speech and keeps whole, natural sentences.

## 3. Rules for every scene's narration
- **Open from the viewer's life, not from the rule.** A moment they recognise first ("Bạn vừa chạy sale 20%, đơn về ầm ầm,
  cuối tháng tính lại thì…"), then the point. A scene that only states a rule is a slide, not a scene.
- **One idea per scene.** If a scene needs "và", "ngoài ra" twice, it is two scenes or one idea too many: cut, don't cram.
- **At most one new term per scene, explained in the same breath** with everyday words: "phí sàn, tức là tiền sàn thu trên
  mỗi đơn". Prefer the everyday word outright when one exists. The theme's `glossary` lists the usual swaps.
- **Numbers carry their meaning.** Not "lãi 18%" but "cứ 100 nghìn bán ra, còn lại chừng 18 nghìn". Round when exact digits
  add nothing; keep the exact figure on screen if the source has it.
- **Give a picture.** A comparison or a small example the viewer can see: "giảm 10% là mất gần nửa phần lãi, như bán hai
  đơn mà chỉ lời một".
- **Talk to the person**: "bạn/mình", questions they would ask, short reactions ("Nghe thì ít, nhưng…"). Vary sentence length;
  ≤ 25 words per sentence, a comma or full stop at least every 25 words.
- **Link scenes like speech** ("Vậy thì…", "Nhưng khoan…", "Chỗ này hay bị nhầm nhất"). Never number them out loud.
- **End with one action they can do today**, in their words, not a slogan. Invite, do not order: see section 7.
- **Write in the voice's region** (section 6): the words and the on-screen text read like the person who speaks them.

## 4. Banned: AI-slop patterns (checked automatically, VI + EN)
| Pattern | Why it fails | Say instead |
|---|---|---|
| "Một. … Hai. … Ba." / "Thứ nhất, thứ hai" spoken openers | sounds like reading a list | link words ("Chỗ thứ hai hay bị nhầm…") or nothing |
| "Cùng tìm hiểu / khám phá / xem nhé", "Hãy cùng…", "Let's dive in" | empty promise, delays the point | start with the point |
| "Không chỉ… mà còn…", "not only… but also" | filler symmetry | two plain sentences |
| "Đừng X, hãy Y", "It's not X, it's Y" as a slogan | the most recognisable AI cadence | say what to do and why |
| "đóng vai trò quan trọng", "chìa khoá", "bí quyết", "giải pháp tối ưu", "nâng tầm", "hành trình" | marketing fog | the concrete thing |
| "trong thời đại số / ngày nay", "in today's fast-paced world" | throat-clearing | cut it |
| "Tóm lại", "Nói chung", "In conclusion" | the outro already concludes | the action itself |
| Three adjectives in a row, rhetorical question + answer in every scene | template rhythm | vary |

The list lives in `plain_language_checks.py` (`SLOP`) with the reason; a theme may add its own in `review.slop`.

## 5. Before and after (law, NĐ 356, scene 3)
- Before: "Ba. Sự đồng ý phải rõ ràng và kiểm chứng được, qua văn bản, ghi âm, tin nhắn hay email. Ô tick sẵn hay mặc định
  đồng ý là không hợp lệ."
- After: "Bạn tải một app, màn hình đầu có sẵn dấu tick ở ô *đồng ý cho dùng dữ liệu*. Từ năm 2026, kiểu tick sẵn đó không
  còn tính là bạn đồng ý. Bạn phải tự bấm, và bên kia phải giữ được bằng chứng là bạn đã bấm."

The after version: a moment the viewer has lived, one rule, no list of channels, a consequence they can check.

## 6. Region of the voice (south / north), per theme or video
The narrator speaks one regional Vietnamese. A Southern voice reading Northern phrasing sounds like a script read aloud,
and the owner hears it at once. Declare the region once: theme.json `voice.region` (`"south"` for ecommerce, whose narrator is
the channel's Southern voice) or, for one video, `script.json` `"voice": {"region": "north"}` (the script wins). `review-script.py`
then warns on every narration and on-screen text that contains the OTHER region's phrasing; the reviewer fixes it or writes why it stays.
- Lists live in `plain_language_checks.py` (`REGION_RULES`) and are short on purpose. A theme extends them:
  `"voice": {"region": "south", "regionRules": {"south": [{"pattern": "\bđấy\b", "say": "đó"}]}}` (keyed by the voice's region;
  `pattern` = the other region's phrasing, `say` = what to write instead).
- Southern voice, avoid: "rõ việc" (say "rõ ràng", or say what happens: "bấm xong biết ra sao"), "(như) thế này" ("(như) vầy"), "đấy" ("đó"),
  "nhỉ" ("hen"), "vâng" ("dạ"), "hộ" as in "làm hộ" ("giùm"), "thìa/bát/lợn" ("muỗng/chén/heo").
- Northern voice, avoid: "vầy", "nghen/hen", "dạ", "giùm/dùm", "muỗng/chén/heo".
- Do not overdo it: ordinary, neutral Vietnamese is right. Heavy dialect (a word half the country does not know) is worse than neutral.
- Before and after (south): "Ghi câu rõ việc trên nút" -> "Ghi câu cho khách biết bấm xong ra sao, ví dụ: Đặt hàng, trả tiền khi nhận".

## 7. The closing: invite a try, like a person
A closing built from a title "Việc cần làm", a heading "Làm ngay tuần này" and a first sentence "Tuần này, bạn…" is the same in every
video and reads like a form. Say the next step the way you would to a friend, with their own site, shop or phone in it.
- Do not title the last scene "Việc cần làm", do not head its list "Làm ngay tuần này", do not open its narration with "Tuần này,"
  (`review-script.py` warns on all three; answer the warning or rewrite).
- Do: name the thing they will try and what they will see. Good openers: "Bắt đầu thử ngay: mở trang sản phẩm của bạn…",
  "Thử với website của bạn xem sao: …", "Mở điện thoại lên, nhìn trang của bạn một lát…".
- Before: title "Việc cần làm", heading "Làm ngay tuần này", vo "Tuần này, mở trang sản phẩm của bạn rồi nheo mắt nhìn. Chưa thấy nút mua thì đổi màu."
- After: title "Thử ngay với trang của bạn", heading "Thử trong năm phút", vo "Bắt đầu thử ngay nha: mở trang sản phẩm của bạn trên điện thoại rồi nheo mắt nhìn. Chưa thấy nút mua thì đổi màu thử xem sao."
- The outro receipt: heading "Cảm ơn đã theo dõi" (not "Cảm ơn quý khách": that is a shop clerk, the channel talks to viewers), and its three
  lines are plain benefits the viewer gets ("Nút nổi bật, dễ thấy hơn", "Khách bấm mua nhiều hơn"), not a slogan; its narration says the same in a sentence.

## 8. Screen text sounds like a person too
Scene titles, widget headings, labels (`before`/`after`), the outro lines and any caption are read by the viewer as speech. A title that
sounds like an AI label ("Một câu nói cho rõ việc", "Tối ưu hoá trải nghiệm", "Việc cần làm") breaks the spell even when the narration is warm.
- Say what the scene is, in the words you would use out loud: "Giải thích dễ hiểu", "Hỏi nhanh, đáp gọn", "Nút nào nổi nhất?", "Trang dài thì lặp lại nút".
- Widgets that draw a screen (button label, price, product name) use real labels a shop would write, never placeholders.
- Gate A: the reviewer reads the on-screen text aloud together with the narration (the retell template lists `screen` beside `vo`) and
  marks any line a person would not say.
- Draw the interface when the content IS an interface (which button stands out, what a label says, what a long page repeats):
  the `ui-mock` widget draws a product page with real buttons and states, and `faq-flip` can draw an illustration per question.
  A row of generic icons for "a main button, a quiet button, fewer buttons" shows nothing; the button itself shows it.

## 9. The opening: a friend's first words, then straight to the point
The intro `vo` can start the way a person starts when they lean over to someone they know: one short filler in the narrator's regional
voice, then the matter at once. It makes the first second sound spoken, not read. This is guidance only: no check asks for a filler, none blocks one
(the plain-language checks and `review-script.py` pass these openers; a false positive is a bug to fix, not a reason to drop the line).
- **Length:** the filler is at most 6 words; the next words are the point (a number, a situation, a question). Never a second filler line before the point.
- **One style per video, never the same as the neighbouring video** (the one made right before or after in the series): rotate the styles below.
- **Keep a list per channel**: `openers.md` in the channel's folder (next to the series' projects) with one line per finished video: its first words and the style used. Before writing an opener, read the last 5 lines and pick a different first word and style; after the video is approved, add its line. The files are the channel's, not the skill's; no channel folder = keep the list in your notes and compare with the neighbouring video by hand.
- **Mid-video:** one or two short fillers in a scene are fine when the narrator would really say them ("Ê, chỗ này hay nhầm lắm"). Do not stud every scene or every sentence.
- **Screen text stays plain:** the filler is for the voice; the hook and title on screen carry the point, not "Nè.. nè..".
- **Southern voice, sample openers to rotate or to write in the same spirit:**
  - "Nè.. nè.. nè.." then the thing to look at ("Nè.. nè.. nè.. bạn nhìn cái giỏ hàng này coi.")
  - "Toang.. toang luôn nếu bạn không biết là.." then the cost or the rule
  - "Lỗ nè.. chỗ này lỗ chắc nè.." then the number that shows it
  - "Ê.. biết gì hông.." then the surprising fact
  - A question to the viewer's situation: "Livestream hả? Có biết tính sao cho lời không?"
- **Northern voice, in the same spirit:** "Này.. nhìn cái này xem.", "Ơ.. thế mà lại sai đấy.", "Có biết không nhỉ.. chỗ này hay bị nhầm.", then the point; a question about the viewer's own situation also works.
- Other regions or themes write their own in the same spirit (short, spoken, from that region), and list them under theme `review` or the theme's SKILL.md.
- Write the filler as it is said, with the dots as pauses (`..`); the TTS keeps the pause, the captions show the words.
- Before (stiff): "Hôm nay mình sẽ nói về cách tính lời khi bán livestream." After: "Livestream hả? Có biết tính sao cho lời không?"

## 10. The outro: thank, then what the viewer gets
The last card thanks the viewer and says the benefit in plain words (section 7). Heading "Cảm ơn đã theo dõi"; three short benefit lines; the narration says the same in one or two sentences and invites one small try. No slogan, no "quý khách", no order ("Hãy…"). The outro credit says the numbers are an example or names the source.

## 11. Platform-safe wording
Spoken words, titles, the cover and the first caption line are also read by the platform. Avoid the violence / body / get-rich-quick / hack words and any promise of income (`content-safety.md`; gate A lints it). Write the replacement into the story draft from the start: it is cheaper than fixing a rendered video.

## 12. Self-check before gate A
- Read only the `vo` lines, in order, as one text. Does it sound like one person talking? Any sentence you would not say aloud?
- For each scene: what will the viewer **do or understand differently**? If you cannot say it in one line, the scene is unclear.
- Every term on screen is either everyday Vietnamese or explained in that scene's narration.
- Read the titles, headings and outro aloud. Would the narrator say them? Do they match the voice's region? Does the closing invite a try instead of listing duties?
- Does the first line sound like a friend starting to talk (section 9), and differ from the neighbouring video's opening (`openers.md`)?
- Did gate A report a content-safety word in the opening, the cover or a title (`content-safety.md`)? Fix it or allow it with a reason.

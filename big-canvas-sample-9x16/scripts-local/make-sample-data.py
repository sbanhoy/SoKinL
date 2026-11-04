#!/usr/bin/env python3
# Sinh data/script.json + storyboard.json + cues.json cho video mau big-canvas
# ("Mot video AI gom nhung gi") va tu kiem anchor/icon/label truoc khi chay TTS.
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
THEME = json.loads((ROOT / "data/theme.json").read_text())
ICONS = set(THEME["icons"]["names"] if isinstance(THEME["icons"], dict) else THEME["icons"])
TONES = {"ink", "blue", "teal", "purple", "magenta", "orange", "green", "brown", "red"}

def norm(w):
    w = w.lower()
    w = re.sub(r"[^\w\-àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]+", "", w)
    return w.strip("-")

SCRIPT = {
  "title": "Một video AI gồm những gì",
  "source": "Tự viết từ chính quy trình làm video của studio SoKinL AI. Không có số liệu đo, không claim kết quả.",
  "language": "vi",
  "audience": {
    "who": "người mới tập làm video ngắn, tưởng chỉ cần bật công cụ là ra video",
    "knows": "đã từng quay hoặc dựng vài clip bằng điện thoại, quen với việc cắt ghép thủ công",
    "wants": "hiểu một video ngắn gồm những lớp việc nào để không bỏ sót",
    "worry": "sợ làm video mất thời gian mà người xem vẫn lướt qua"
  },
  "voice": {"engine": "vieneu", "voice": "Hải Đăng", "tempo": 1},
  "align": "auto",
  "scenes": [
    {"id": "s01-hook", "lines": [
      {"text": "Một video ba mươi giây, nhìn thì rất đơn giản."},
      {"text": "Nhưng để nó chạy được, mình phải làm sáu lớp việc."},
      {"text": "Mình vẽ ra cho bạn xem, từng lớp một."}]},
    {"id": "s02-y-tuong", "lines": [
      {"text": "Lớp đầu tiên là ý tưởng."},
      {"text": "Ba giây đầu, người xem phải thấy ngay một câu hỏi hoặc một điều lạ."},
      {"text": "Mình chốt một câu duy nhất cho cả video, rồi mọi thứ khác xoay quanh câu đó."},
      {"text": "Câu chốt mà nhạt thì làm bao nhiêu cũng phí."},
      {"text": "Mình thử nhiều câu rồi bỏ, cuối cùng chỉ giữ một."}]},
    {"id": "s03-kich-ban", "lines": [
      {"text": "Lớp thứ hai là kịch bản."},
      {"text": "Video ngắn chỉ cần bốn nhịp: mở, thân, chốt, kết."},
      {"text": "Mỗi nhịp nói một ý, câu ngắn, đọc lên nghe tự nhiên."},
      {"text": "Chữ trên màn hình thì ít thôi, vì mắt người xem không đọc kịp."},
      {"text": "Đọc to lên là biết chỗ nào lấn, chỗ nào thừa."}]},
    {"id": "s04-giong-doc", "lines": [
      {"text": "Lớp thứ ba là giọng đọc."},
      {"text": "Mình thu một lần cho cả bài, để giọng giữ nguyên từ đầu đến cuối."},
      {"text": "Đọc vừa phải, nghỉ đúng chỗ, không lên gân như đọc quảng cáo."},
      {"text": "Giọng là thứ giữ người xem ở lại lâu nhất."},
      {"text": "Một giọng đều còn hơn ba giọng hay."}]},
    {"id": "s05-nhac-nen", "lines": [
      {"text": "Lớp thứ tư là nhạc nền."},
      {"text": "Nhạc chạy phía dưới, nhỏ hơn giọng khoảng bốn đến năm đề-xi-ben."},
      {"text": "Tiếng lật giấy, tiếng bút, tiếng bấm nhẹ đánh dấu từng nhịp."},
      {"text": "Nhạc không để lấn giọng, chỉ để video có nhịp thở."},
      {"text": "Chọn nhạc xong mới biết cảnh nào cần dài hơn."}]},
    {"id": "s06-hinh-anh", "lines": [
      {"text": "Lớp thứ năm là hình."},
      {"text": "Khung dọc chín trên mười sáu, mọi thứ quan trọng nằm trong vùng an toàn."},
      {"text": "Chuyển cảnh theo nhịp nói, chữ hiện đúng lúc giọng nhấn."},
      {"text": "Không hiệu ứng thừa, vì mắt đã phải theo lời."},
      {"text": "Mỗi cảnh một ý, đừng nhồi hai ý vào một cảnh."}]},
    {"id": "s07-kiem-tra", "lines": [
      {"text": "Lớp cuối là kiểm tra."},
      {"text": "Xem lại đúng khung, đúng âm lượng, không có khung hình đen."},
      {"text": "Soát từng chữ trên màn hình, sửa hết lỗi dấu và lỗi chính tả."},
      {"text": "Video đăng được hay không thường nằm ở lớp này."},
      {"text": "Một lỗi dấu trên màn hình cũng đủ làm người xem khựng."}]},
    {"id": "s08-recap", "outro": True, "lines": [
      {"text": "Vậy là sáu lớp: ý tưởng, kịch bản, giọng đọc, nhạc nền, hình, và kiểm tra."},
      {"text": "Người xem chỉ thấy ba mươi giây bên ngoài, còn mình thấy cả sáu lớp."},
      {"text": "Làm đúng thứ tự này, video đỡ phải sửa đi sửa lại."},
      {"text": "Bạn thử bắt đầu từ câu chốt xem sao."}]},
  ],
}

STORYBOARD = {
  "topic": "Một video AI gồm những gì",
  "root": {"label": "Một video AI", "tone": "ink"},
  "scenes": [
    {"id": "s01-hook", "type": "hook", "rootAt": "vẽ",
     "sticky": {"lines": [{"text": "Một video AI", "at": "video"}, {"text": "= sáu lớp việc", "at": "sáu"}]}},
    {"id": "s02-y-tuong", "type": "branch",
     "node": {"label": "Ý tưởng", "tone": "blue", "side": "left", "row": -1, "icon": "lightbulb",
              "at": "tưởng", "sub": "ba giây đầu", "subAt": "giây",
              "note": "= câu chốt duy nhất", "noteAt": "chốt"},
     "parts": [{"kind": "list", "items": [
       {"text": "Câu hỏi", "icon": "search", "at": "hỏi"},
       {"text": "Điều lạ", "icon": "sparkles", "at": "lạ"},
       {"text": "Một câu chốt", "icon": "target", "at": "nhất"}]}]},
    {"id": "s03-kich-ban", "type": "branch",
     "node": {"label": "Kịch bản", "tone": "teal", "side": "right", "row": -1, "icon": "file-text",
              "at": "kịch", "sub": "bốn nhịp", "subAt": "nhịp",
              "note": "= mỗi nhịp một ý", "noteAt": "ý"},
     "parts": [{"kind": "list", "items": [
       {"text": "Mở", "icon": "book-open", "at": "mở"},
       {"text": "Thân", "icon": "list-checks", "at": "thân"},
       {"text": "Chốt", "icon": "target", "at": "chốt"}]}]},
    {"id": "s04-giong-doc", "type": "branch",
     "node": {"label": "Giọng đọc", "tone": "purple", "side": "left", "row": 0, "icon": "mic",
              "at": "giọng", "sub": "một lần cho cả bài", "subAt": "lần",
              "note": "= giọng giữ người xem", "noteAt": "giữ"},
     "parts": [{"kind": "list", "items": [
       {"text": "Một lần thu", "icon": "mic", "at": "thu"},
       {"text": "Tốc độ vừa", "icon": "clock", "at": "phải"},
       {"text": "Nghỉ đúng chỗ", "icon": "list-checks", "at": "nghỉ"}]}]},
    {"id": "s05-nhac-nen", "type": "branch",
     "node": {"label": "Nhạc nền", "tone": "orange", "side": "right", "row": 0, "icon": "repeat",
              "at": "nhạc", "sub": "dưới giọng vài dB", "subAt": "dưới",
              "note": "= nhịp thở của video", "noteAt": "thở"},
     "parts": [{"kind": "list", "items": [
       {"text": "Nền nhỏ", "icon": "layers", "at": "nhỏ"},
       {"text": "Tiếng động", "icon": "bell", "at": "tiếng"},
       {"text": "Giữ nhịp", "icon": "clock", "at": "nhịp"}]}]},
    {"id": "s06-hinh-anh", "type": "branch",
     "node": {"label": "Hình ảnh", "tone": "magenta", "side": "left", "row": 1, "icon": "image",
              "at": "hình", "sub": "khung dọc 9:16", "subAt": "khung",
              "note": "= chuyển cảnh theo nhịp", "noteAt": "chuyển"},
     "parts": [{"kind": "list", "items": [
       {"text": "Khung dọc", "icon": "smartphone", "at": "dọc"},
       {"text": "Vùng an toàn", "icon": "scan-line", "at": "vùng"},
       {"text": "Chuyển cảnh", "icon": "refresh-cw", "at": "cảnh"}]}]},
    {"id": "s07-kiem-tra", "type": "branch",
     "node": {"label": "Kiểm tra", "tone": "green", "side": "right", "row": 1, "icon": "check",
              "at": "kiểm", "sub": "trước khi đăng", "subAt": "đăng",
              "note": "= lớp dễ bỏ qua nhất", "noteAt": "này"},
     "parts": [{"kind": "list", "items": [
       {"text": "Đúng khung", "icon": "scan-line", "at": "khung"},
       {"text": "Đúng âm lượng", "icon": "zap", "at": "lượng"},
       {"text": "Soát chữ", "icon": "file-search", "at": "chữ"}]}]},
    {"id": "s08-recap", "type": "recap",
     "sticky": {"items": [
       {"text": "1. ý tưởng", "at": "tưởng"},
       {"text": "2. kịch bản", "at": "kịch"},
       {"text": "3. giọng đọc", "at": "giọng"},
       {"text": "4. nhạc nền", "at": "nhạc"},
       {"text": "5. hình", "at": "hình"},
       {"text": "6. kiểm tra", "at": "kiểm"}],
       "closing": {"lines": ["Sáu lớp việc", "một video."], "at": "chốt"}}},
  ],
}

CUES = [
  {"sfx": "page", "scene": "s01-hook", "at": 0.2, "vol": 0.3},
  {"sfx": "pencil", "scene": "s01-hook", "at": 3.2, "vol": 0.25},
  {"sfx": "swish", "scene": "s02-y-tuong", "at": 0.1, "vol": 0.25},
  {"sfx": "pencil", "scene": "s03-kich-ban", "at": 0.1, "vol": 0.25},
  {"sfx": "swish", "scene": "s04-giong-doc", "at": 0.1, "vol": 0.25},
  {"sfx": "swish", "scene": "s05-nhac-nen", "at": 0.1, "vol": 0.25},
  {"sfx": "swish", "scene": "s06-hinh-anh", "at": 0.1, "vol": 0.25},
  {"sfx": "swish", "scene": "s07-kiem-tra", "at": 0.1, "vol": 0.25},
  {"sfx": "swish", "scene": "s08-recap", "at": 0.1, "vol": 0.3},
  {"sfx": "page", "scene": "s08-recap", "at": 2.8, "vol": 0.3},
]

def words_of(scene):
    out = []
    for line in scene["lines"]:
        out += [norm(w) for w in line["text"].split()]
    return out

def anchors_of(sb):
    out = []
    def walk(node, path):
        if isinstance(node, dict):
            for k, v in node.items():
                if k.startswith("at") or k.endswith("At") or k == "rootAt":
                    out.append((path + "." + k, v))
                else:
                    walk(v, path + "." + k)
        elif isinstance(node, list):
            for i, v in enumerate(node):
                walk(v, f"{path}[{i}]")
    walk(sb, "sb")
    return out

def main():
    errors = []
    sc_by_id = {s["id"]: s for s in SCRIPT["scenes"]}
    total_words = 0
    for sc in SCRIPT["scenes"]:
        n = len(words_of(sc))
        total_words += n
        print(f"{sc['id']:16s} {n:3d} từ  ~{n/4.1:5.1f}s")
    print(f"{'TOTAL':16s} {total_words:3d} từ  ~{total_words/4.1:5.1f}s")

    if [s["id"] for s in SCRIPT["scenes"]] != [s["id"] for s in STORYBOARD["scenes"]]:
        errors.append("scene id script != storyboard")
    if len(STORYBOARD["scenes"]) - 2 < 6 or len(STORYBOARD["scenes"]) - 2 > 10:
        errors.append(f"số nhánh {len(STORYBOARD['scenes'])-2} ngoài 6..10")
    seen = set()
    for sc in STORYBOARD["scenes"]:
        sid = sc["id"]
        words = set(words_of(sc_by_id[sid]))
        for path, val in anchors_of(sc):
            if isinstance(val, (int, float)):
                continue
            w = norm(str(val).split("#")[0])
            if w not in words:
                errors.append(f"{sid}: anchor {path}={val!r} không có trong lời thoại")
        if sc["type"] == "branch":
            n = sc["node"]
            if len(n["label"]) > 12: errors.append(f"{sid}: label >12 ký tự ({n['label']})")
            if n["tone"] not in TONES: errors.append(f"{sid}: tone lạ {n['tone']}")
            if n.get("icon") and n["icon"] not in ICONS: errors.append(f"{sid}: icon lạ {n['icon']}")
            for p in sc.get("parts", []):
                if p.get("kind") not in {"list", "chips", "tree", "loop", "cards", "icon", "note", "sub"}:
                    errors.append(f"{sid}: kind lạ {p.get('kind')}")
                for it in p.get("items", []):
                    if isinstance(it, dict) and it.get("icon") and it["icon"] not in ICONS:
                        errors.append(f"{sid}: item icon lạ {it['icon']}")
            key = (n.get("side"), n.get("row"))
            if key in seen: errors.append(f"{sid}: trùng side+row {key}")
            seen.add(key)
    if errors:
        print("\nLỖI:")
        for e in errors: print(" -", e)
        sys.exit(1)
    (ROOT / "data/script.json").write_text(json.dumps(SCRIPT, ensure_ascii=False, indent=2) + "\n")
    (ROOT / "data/storyboard.json").write_text(json.dumps(STORYBOARD, ensure_ascii=False, indent=2) + "\n")
    (ROOT / "data/cues.json").write_text(json.dumps(CUES, ensure_ascii=False, indent=2) + "\n")
    (ROOT / "data/music-plan.json").write_text(json.dumps({"source": "synth"}, ensure_ascii=False) + "\n")
    (ROOT / "data/facts.md").write_text(
        "# Facts — Một video AI gồm những gì\n\n"
        "Nguồn: quy trình sản xuất nội bộ của studio SoKinL AI (không có số liệu thị trường, không claim kết quả).\n\n"
        "| Ý trên map | Thực tế quy trình |\n|---|---|\n"
        "| 3 giây đầu giữ người xem | quy tắc hook của playbook content |\n"
        "| 4 nhịp kịch bản | cấu trúc mở–thân–chốt–kết của video ngắn |\n"
        "| một take cho giọng | generate-voiceover thu một lần để giọng không đổi |\n"
        "| nhạc nhỏ hơn giọng 4–5 dB | measure-mix-balance.py đo trên bản mix |\n"
        "| khung 9:16, vùng an toàn | aspect.json 1080x1920 + safe box của kit |\n"
        "| kiểm tra trước khi đăng | render-and-verify + qc-video gate |\n")
    print("\nOK: data/script.json, data/storyboard.json, data/cues.json, data/music-plan.json, data/facts.md")

main()

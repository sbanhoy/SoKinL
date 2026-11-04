import re
import json

def parse_srt(srt_path):
    with open(srt_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    pattern = r'(\d+)\s*\n(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*\n((?:[^\n]+\n?)+)'
    cues = []
    for m in re.finditer(pattern, content):
        idx = int(m.group(1))
        s1 = int(m.group(2))*3600 + int(m.group(3))*60 + int(m.group(4)) + int(m.group(5))/1000.0
        s2 = int(m.group(6))*3600 + int(m.group(7))*60 + int(m.group(8)) + int(m.group(9))/1000.0
        text = m.group(10).strip().replace('\r\n', ' ').replace('\n', ' ')
        cues.append({
            "idx": idx,
            "start": round(s1, 3),
            "end": round(s2, 3),
            "text": text
        })
    return cues

# Load raw words
with open("hypit-lab/wifi7/assets/whisper_raw_words.json", "r", encoding="utf-8") as f:
    raw_words = json.load(f)

srt_cues = parse_srt("hypit-lab/wifi7/assets/captions.srt")
print(f"Loaded {len(srt_cues)} SRT cues and {len(raw_words)} whisper raw words.")

# Merge fragmented punctuation words like "Wi", "-Fi", "2", ",4"
cleaned_words = []
i = 0
while i < len(raw_words):
    w = raw_words[i]
    word_text = w["word"].strip()
    start = w["start"]
    end = w["end"]
    
    # Check if next word is continuation (e.g. "-Fi" or ",4" or punctuation)
    while i + 1 < len(raw_words) and (raw_words[i+1]["word"].startswith("-") or raw_words[i+1]["word"].startswith(",") or raw_words[i+1]["word"].startswith(".")):
        i += 1
        word_text += raw_words[i]["word"].strip()
        end = raw_words[i]["end"]
    
    cleaned_words.append({
        "word": word_text,
        "start": start,
        "end": end
    })
    i += 1

print(f"Cleaned words: {len(cleaned_words)}")

# Now for each SRT cue, assign matching words by time window and text
final_cues = []
for cue in srt_cues:
    cue_text_words = cue["text"].split()
    cue_start = cue["start"]
    cue_end = cue["end"]
    
    # Find whisper words falling roughly within cue_start - 0.3 to cue_end + 0.3
    matched_whisper = [w for w in cleaned_words if not (w["end"] < cue_start - 0.2 or w["start"] > cue_end + 0.3)]
    
    # If we have matched whisper words that match the count or can be mapped:
    words_for_cue = []
    
    dur = max(0.1, cue_end - cue_start)
    total_chars = sum(len(w) for w in cue_text_words)
    curr_t = cue_start
    
    for wi, w_text in enumerate(cue_text_words):
        # Check if there is an exact or close whisper match in matched_whisper
        w_dur = dur * (len(w_text) / max(1, total_chars))
        fallback_start = round(curr_t, 3)
        fallback_end = round(curr_t + w_dur, 3)
        curr_t += w_dur
        
        # Look for whisper match
        best_match = None
        for cand in matched_whisper:
            clean_cand = cand["word"].lower().replace("-", "").replace(",", "").replace(".", "")
            clean_target = w_text.lower().replace("-", "").replace(",", "").replace(".", "").replace("?", "")
            if clean_cand == clean_target or clean_target in clean_cand or clean_cand in clean_target:
                best_match = cand
                matched_whisper.remove(cand)
                break
        
        if best_match and best_match["start"] >= cue_start - 0.5 and best_match["end"] <= cue_end + 0.5:
            words_for_cue.append({
                "word": w_text,
                "start": max(cue_start, round(best_match["start"], 3)),
                "end": min(cue_end, max(best_match["start"] + 0.05, round(best_match["end"], 3)))
            })
        else:
            words_for_cue.append({
                "word": w_text,
                "start": fallback_start,
                "end": fallback_end
            })
            
    final_cues.append({
        "idx": cue["idx"],
        "start": cue["start"],
        "end": cue["end"],
        "text": cue["text"],
        "word": cue["text"],
        "words": words_for_cue
    })

# Also create the pure flat words list:
flat_words = []
for c in final_cues:
    for w in c["words"]:
        flat_words.append({
            "word": w["word"],
            "start": w["start"],
            "end": w["end"]
        })

print(f"Constructed {len(final_cues)} cues with {len(flat_words)} total word timings.")

with open("hypit-lab/wifi7/assets/words.json", "w", encoding="utf-8") as f:
    json.dump(final_cues, f, ensure_ascii=False, indent=2)

with open("hypit-lab/wifi7/assets/words_flat.json", "w", encoding="utf-8") as f:
    json.dump(flat_words, f, ensure_ascii=False, indent=2)

print("Saved hypit-lab/wifi7/assets/words.json and words_flat.json")

# Build data/radicals.json: the 214 Kangxi radicals (bộ thủ) with names, meanings, explanations and
# examples, plus the radical of every character in the app.
#
# Inputs
#   data/radicals_skeleton.json   number / main form / strokes / variants (tools/radicals_skeleton.py)
#   data/radicals/part_*.json      learner content per radical (names, meanings, examples, words, sentence)
#   data/characters.json           the 469 book characters (tools/build_data.py)
# Needs: pip install cnradical pypinyin
#
# The radical of a character comes from cnradical (modern simplified-dictionary radicals such as 讠 钅 饣),
# mapped back to its Kangxi number through the variant table. 阝 is ambiguous: left-side 阝 is 阜 (170),
# right-side 阝 is 邑 (163); the side is read from hanzi-writer-data's `radStrokes` (left radical = strokes
# starting at 0). Audio keys use the same md5 scheme as tools/gen_audio.py, so run gen_audio.py afterwards.
import json, io, os, glob, hashlib, shutil, collections
from cnradical import Radical, RunOption
from pypinyin import pinyin, Style

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "data")
HW = os.path.join(ROOT, "node_modules", "hanzi-writer-data")
key = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:16]
RAD = Radical(RunOption.Radical)

skeleton = json.load(io.open(os.path.join(D, "radicals_skeleton.json"), encoding="utf-8"))
content = {}
for f in sorted(glob.glob(os.path.join(D, "radicals", "part_*.json"))):
    try:
        for r in json.load(io.open(f, encoding="utf-8")):
            content[r["no"]] = r
    except Exception as ex:  # a part still being written / invalid JSON: skip it, report below
        print("WARN cannot load", os.path.basename(f), ex)

# any written form -> Kangxi number (main form first, so 月 -> 74 and 阝 handled below)
FORM = {}
for r in skeleton:
    FORM.setdefault(r["char"], r["no"])
for r in skeleton:
    for v in r["variants"]:
        FORM.setdefault(v, r["no"])
# forms cnradical returns that are not listed as variants
FORM.update({"丷": 12, "巳": 49, "采": 165, "乛": 5, "㔾": 26, "⺼": 130})

def stroke_data(ch):
    f = os.path.join(HW, ch + ".json")
    return json.load(io.open(f, encoding="utf-8")) if os.path.exists(f) else None

def radical_no(ch):
    r = RAD.trans_ch(ch)
    if not r or r == "None":
        return None, None
    if r == "阝":
        sd = stroke_data(ch)
        left = bool(sd and sd.get("radStrokes") and sd["radStrokes"][0] == 0)
        return (170 if left else 163), r
    return FORM.get(r), r

chars = json.load(io.open(os.path.join(D, "characters.json"), encoding="utf-8"))
by_char = {}
book_chars = collections.defaultdict(list)
for c in chars:
    no, form = radical_no(c["char"])
    if no:
        by_char[c["char"]] = {"no": no, "form": form}
        book_chars[no].append(c["char"])

# how common each radical is: characters of the app's own texts (book chars + compounds + examples)
usage = collections.Counter()
seen = set()
for c in chars:
    txt = c["char"] + "".join(x["zh"] for x in c["compounds"]) + c["example"]["zh"] + "".join(x["zh"] for x in c.get("extraExamples", []))
    for ch in txt:
        if "一" <= ch <= "鿿" and ch not in seen:
            seen.add(ch)
            no, _ = radical_no(ch)
            if no:
                usage[no] += 1
common = {no for no, _ in usage.most_common(60)}

def py_of(ch):
    return pinyin(ch, style=Style.TONE)[0][0]

warnings = []
out = []
for s in skeleton:
    no = s["no"]
    e = content.get(no, {})
    if not e:
        warnings.append(f"#{no} {s['char']}: no content")
    ex = []
    for x in e.get("examples", []):
        x = dict(x)
        rno, _ = radical_no(x["char"])
        x["match"] = rno == no  # False = the dictionary files it under another radical (still contains the part)
        x["audio"] = key(x["char"])
        x["inBook"] = any(c["char"] == x["char"] for c in chars)
        ex.append(x)
        if not x["match"]:
            warnings.append(f"#{no} {s['char']}: example {x['char']} is filed under radical #{rno}")
    words = [dict(w, audio=key(w["zh"])) for w in e.get("words", [])]
    sent = e.get("sentence") or {}
    if sent.get("zh"):
        sent = dict(sent, audio=key(sent["zh"]))
    shown = s["variants"][0] if s["variants"] and s["variants"][0] not in "西母斗" else s["char"]
    out.append({
        "no": no, "char": s["char"], "strokes": s["strokes"], "variants": s["variants"],
        # the form learners meet most in simplified Chinese (亻 for 人, 讠 for 言 ...), shown big in the list
        "display": shown,
        "hanviet": e.get("hanviet", ""), "pinyin": e.get("pinyin") or py_of(s["char"]), "nameZh": e.get("name_zh", ""),
        "meaning": e.get("meaning", {}), "explain": e.get("explain", {}),
        "examples": ex, "words": words, "sentence": sent,
        "bookChars": book_chars.get(no, []), "usage": usage.get(no, 0), "common": no in common,
        "audio": key(s["char"]),
    })

json.dump({"radicals": out, "byChar": by_char},
          io.open(os.path.join(D, "radicals.json"), "w", encoding="utf-8"), ensure_ascii=False)

# stroke data for radical forms and example characters (stroke animation on the radical page)
dst = os.path.join(D, "strokes")
copied = 0
for r in out:
    for ch in [r["char"], *r["variants"], *[x["char"] for x in r["examples"]]]:
        src = os.path.join(HW, ch + ".json")
        if os.path.exists(src) and not os.path.exists(os.path.join(dst, ch + ".json")):
            shutil.copy(src, dst); copied += 1

print("radicals:", len(out), "with content:", len(content), "common:", len(common))
print("book chars mapped:", len(by_char), "/", len(chars), " stroke files added:", copied)
print("warnings:", len(warnings))
for w in warnings[:60]:
    print("  ", w)

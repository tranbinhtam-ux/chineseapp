# Merge base.json + enrich/*.json -> data/characters.json, copy stroke data for needed chars.
import json, io, os, glob, shutil, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "data")
base = json.load(io.open(os.path.join(D, "base.json"), encoding="utf-8"))
enrich = {}
for f in sorted(glob.glob(os.path.join(D, "enrich", "part_*.json"))):
    try:
        for e in json.load(io.open(f, encoding="utf-8")):
            enrich[e["id"]] = e
    except Exception as ex:
        print("WARN cannot load", f, ex)

audio_index = {}
ai = os.path.join(D, "audio_index.json")
if os.path.exists(ai):
    audio_index = json.load(io.open(ai, encoding="utf-8"))

def clean_zh(z):
    return re.split(r"[（(;；]", z)[0].strip()

scenes = {}
sp = os.path.join(D, "scenes.json")
if os.path.exists(sp):
    try:
        scenes = json.load(io.open(sp, encoding="utf-8"))
    except Exception as ex:
        print("WARN cannot load scenes.json", ex)

def clean_comp(x):
    # some components have no Unicode glyph and carry an explanation in the char field: keep the glyph only
    x = dict(x)
    ch = str(x.get("char", "")).strip()
    if len(ch) > 2:
        head = re.split(r"[\s(（/,，]", ch)[0]
        note = ch[len(head):].strip(" ()（）")
        x["char"] = head
        if note:
            x["en"] = (x.get("en", "") + " (" + note + ")").strip()
    return x

# misprints in the source book that would confuse learners
FIX_ZH = {"鸡蛋里挑": "鸡蛋里挑骨头"}

out = []
for i, b in enumerate(base):
    e = enrich.get(b["id"], {})
    comps_base = [c for c in b["compounds"] if not c["zh"].startswith("**")]
    comps_en = [c for c in e.get("compounds", []) if not c["zh"].startswith("**")]
    compounds = []
    for k, c in enumerate(comps_base):
        ec = comps_en[k] if k < len(comps_en) and comps_en[k]["zh"] == c["zh"] else next((x for x in comps_en if x["zh"] == c["zh"]), {})
        compounds.append({
            "zh": FIX_ZH.get(c["zh"], c["zh"]), "py": ec.get("py") or c["py"], "en": ec.get("en") or c["en"],
            "vi": ec.get("vi", ""), "hanviet": ec.get("hanviet", ""),
            "audio": audio_index.get(clean_zh(c["zh"]), ""),
        })
    ee = e.get("example", {})
    ex = dict(b["example"]); ex["vi"] = ee.get("vi", ""); ex["py"] = ee.get("py") or ex["py"]; ex["en"] = ee.get("en") or ex["en"]
    ex["en"] = re.sub(r"\s*\[sic\]", "", ex["en"]).replace("alway ", "always ")
    ex["audio"] = audio_index.get(ex["zh"], "")
    extra = []
    for x in e.get("extra_examples", []):
        x = dict(x); x["audio"] = audio_index.get(x["zh"], ""); extra.append(x)
    pinyin = b["pinyin"]
    rec = {
        "id": b["id"], "n": i + 1, "book": b["book"], "page": b["printedPage"],
        "char": b["char"], "trad": b["trad"] if b["trad"] and len(b["trad"]) <= 2 else "",
        "alsoChar": b.get("also_char", ""),
        "pinyin": pinyin, "hanviet": e.get("hanviet", ""),
        "meaning": {"en": b["meaning_en"], "vi": e.get("meaning_vi", ""), "zh": e.get("meaning_zh", "")},
        "strokes": b["strokes"],
        "etymology": {"en": e.get("etymology_en") or b["etymology_en"], "vi": e.get("etymology_vi", ""), "zh": e.get("etymology_zh", "")},
        "components": [clean_comp(x) for x in e.get("components", [])],
        "mnemonic": {"en": e.get("mnemonic_en", ""), "vi": e.get("mnemonic_vi", ""), "zh": e.get("mnemonic_zh", "")},
        "category": e.get("category", "abstract"),
        "compounds": compounds, "example": ex, "extraExamples": extra,
        "audio": audio_index.get(b["char"], ""),
        # audio for the Chinese explanation texts (read-aloud buttons)
        "zhAudio": {k: audio_index.get((e.get(f) or "").strip(), "") for k, f in
                    (("meaning", "meaning_zh"), ("etym", "etymology_zh"), ("mnem", "mnemonic_zh"))},
        "scene": scenes.get(b["id"], {}),
    }
    if rec["id"] == "b3_p145":
        rec["pinyin"] = "tū"; rec["alsoChar"] = "凹"; rec["alsoPinyin"] = "āo"
    out.append(rec)

json.dump(out, io.open(os.path.join(D, "characters.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("characters:", len(out), "enriched:", sum(1 for r in out if r["hanviet"]))

# stroke data subset
src = os.path.join(ROOT, "node_modules", "hanzi-writer-data")
dst = os.path.join(D, "strokes"); os.makedirs(dst, exist_ok=True)
need = set()
for r in out:
    for s in (r["char"], r["trad"], r["alsoChar"]):
        for ch in s or "":
            need.add(ch)
    for c in r["components"]:
        for ch in c.get("char", ""):
            if "一" <= ch <= "鿿" or "⺀" <= ch <= "⿟":
                need.add(ch)
    for c in r["compounds"]:
        for ch in clean_zh(c["zh"]):
            if "一" <= ch <= "鿿":
                need.add(ch)
copied = 0; missing = []
for ch in need:
    f = os.path.join(src, ch + ".json")
    if os.path.exists(f):
        shutil.copy(f, os.path.join(dst, ch + ".json")); copied += 1
    else:
        missing.append(ch)
print("stroke files copied:", copied, "missing:", "".join(missing))

# flag which traditional / paired forms can be animated
for r in out:
    r["tradAnim"] = bool(r["trad"]) and all(os.path.exists(os.path.join(dst, ch + ".json")) for ch in r["trad"])
json.dump(out, io.open(os.path.join(D, "characters.json"), "w", encoding="utf-8"), ensure_ascii=False)

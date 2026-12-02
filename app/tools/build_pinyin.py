# Build data/pinyin.json: the Mandarin syllable chart (initial x final) with one common, unambiguous
# character per syllable+tone, used for pronunciation audio. Requires: pip install pypinyin
import json, io, os, re, hashlib, collections
from pypinyin import pinyin, Style
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "data")
key = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:16]

# character familiarity: frequency inside the app's own texts (book + compounds + examples)
freq = collections.Counter()
for c in json.load(io.open(os.path.join(D, "characters.json"), encoding="utf-8")):
    txt = c["char"] * 20 + "".join(x["zh"] for x in c["compounds"]) + c["example"]["zh"] + "".join(x["zh"] for x in c.get("extraExamples", []))
    freq.update(ch for ch in txt if "一" <= ch <= "鿿")

def gb2312(level):
    rows = range(0xB0, 0xD8) if level == 1 else range(0xD8, 0xF8)
    for hi in rows:
        for lo in range(0xA1, 0xFF):
            try:
                yield bytes([hi, lo]).decode("gb2312")
            except UnicodeDecodeError:
                pass

cands = collections.defaultdict(list)  # "ma1" -> [(score, ch)]
for level in (1, 2):
    for i, ch in enumerate(gb2312(level)):
        r = pinyin(ch, style=Style.TONE3, heteronym=True, neutral_tone_with_five=True)[0]
        # prefer single-reading characters (TTS can't pick the wrong reading); polyphonic ones only
        # as a fallback, and only for their default (first) reading
        poly = len(r) != 1
        p = r[0].replace("v", "ü")
        if not re.fullmatch(r"[a-zü]+[1-4]", p):
            continue
        score = (0 if freq[ch] else 1, int(poly), -freq[ch], level, i)
        cands[p].append((score, ch))

INITIALS = ["", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "zh", "ch", "sh", "r", "z", "c", "s"]
FINALS = ["a", "o", "e", "er", "ai", "ei", "ao", "ou", "an", "en", "ang", "eng", "ong",
          "i", "ia", "ie", "iao", "iu", "ian", "in", "iang", "ing", "iong",
          "u", "ua", "uo", "uai", "ui", "uan", "un", "uang", "ueng",
          "ü", "üe", "üan", "ün"]
ZERO = {"yi": "i", "ya": "ia", "ye": "ie", "yao": "iao", "you": "iu", "yan": "ian", "yin": "in", "yang": "iang",
        "ying": "ing", "yong": "iong", "yu": "ü", "yue": "üe", "yuan": "üan", "yun": "ün", "wu": "u", "wa": "ua",
        "wo": "uo", "wai": "uai", "wei": "ui", "wan": "uan", "wen": "un", "wang": "uang", "weng": "ueng"}

def split(s):
    if s in ZERO: return "", ZERO[s]
    for ini in sorted(INITIALS, key=len, reverse=True):
        if ini and s.startswith(ini) and len(s) > len(ini):
            fin = s[len(ini):]
            if ini in ("j", "q", "x") and fin.startswith("u"): fin = "ü" + fin[1:]
            if fin == "ue": fin = "üe"
            return ini, fin
    return "", s

cells = {}
for p, lst in cands.items():
    syl, tone = p[:-1], p[-1]
    ini, fin = split(syl)
    if fin not in FINALS:
        continue
    lst.sort()
    ch = lst[0][1]
    cell = cells.setdefault(syl, {"i": ini, "f": fin, "t": {}})
    cell["t"][tone] = {"c": ch, "k": key(ch)}

# extra drills: tone sandhi and contrast pairs (text -> audio key)
EXTRA = ["你好", "很好", "老虎", "水果", "不是", "不要", "不对", "不好", "不来", "一样", "一定", "一起", "一天", "一年",
         "妈妈", "爸爸", "朋友", "东西", "谢谢", "学生", "老师", "中国", "汉字", "电话", "飞机"]
# example words of the initials / finals tables and the review list (renderer/pinyin_info.js, `w: '...'`)
import re
INFO = io.open(os.path.join(ROOT, "renderer", "pinyin_info.js"), encoding="utf-8").read()
for w in re.findall(r"(?<![a-z])(?:w|sc): '([^']+)'", INFO):  # example words + recitation characters
    if w not in EXTRA:
        EXTRA.append(w)
# human recordings copied by tools/import_syllable_audio.py (assets/syllables/<syl><tone>.mp3, ü = "uu")
REC_DIR = os.path.join(ROOT, "assets", "syllables")
REC = sorted(f[:-4] for f in os.listdir(REC_DIR) if f.endswith(".mp3")) if os.path.isdir(REC_DIR) else []
json.dump({"initials": INITIALS, "finals": FINALS, "cells": cells, "extra": {w: key(w) for w in EXTRA}, "rec": REC},
          io.open(os.path.join(D, "pinyin.json"), "w", encoding="utf-8"), ensure_ascii=False)
n = sum(len(c["t"]) for c in cells.values())
print("syllables:", len(cells), "syllable+tone:", n, "recordings:", len(REC))

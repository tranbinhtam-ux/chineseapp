# Copy human-recorded syllable audio into assets/syllables/ (one file per syllable + tone).
#
# Source: https://github.com/davinfifield/mp3-chinese-pinyin-sound  (The Unlicense = public domain)
#   git clone --depth 1 https://github.com/davinfifield/mp3-chinese-pinyin-sound.git <dir>
#   python tools/import_syllable_audio.py <dir>/mp3
# File names in that set are "<syllable><tone>.mp3" with ü written as "uu" (lüe4 -> luue4.mp3);
# they are kept as they are. Only the syllable + tone slots used by data/pinyin.json (and the letter
# recitations of the pronunciation page) are copied.
# Afterwards run tools/build_pinyin.py: it lists the copied files in data/pinyin.json -> "rec",
# and the pronunciation page plays a recording when there is one (otherwise the generated voice).
import io, json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else None
if not src or not os.path.isdir(src):
    sys.exit("usage: python tools/import_syllable_audio.py <folder with the mp3 files>")
dst = os.path.join(ROOT, "assets", "syllables")
os.makedirs(dst, exist_ok=True)
P = json.load(io.open(os.path.join(ROOT, "data", "pinyin.json"), encoding="utf-8"))

def is_mp3(path):
    head = open(path, "rb").read(4)
    return head[:3] == b"ID3" or (len(head) > 1 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0)

copied = missing = 0
for syl, cell in P["cells"].items():
    for tone in cell["t"]:
        name = syl.replace("ü", "uu") + tone + ".mp3"
        f = os.path.join(src, name)
        if os.path.exists(f) and is_mp3(f):
            shutil.copyfile(f, os.path.join(dst, name)); copied += 1
        else:
            missing += 1
# also the recitation syllables of the letters (renderer/pinyin_info.js, field sp: "fó" -> fo2), some of which
# are not in the chart (fo)
import re, unicodedata
MARK = {"\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4"}
info = io.open(os.path.join(ROOT, "renderer", "pinyin_info.js"), encoding="utf-8").read()
for sp in re.findall(r"(?<![a-z])sp: '([^']+)'", info):
    d = unicodedata.normalize("NFD", sp)
    tone = next((MARK[c] for c in d if c in MARK), "")
    base = "".join(c for c in d if c not in MARK).replace("u\u0308", "uu")
    name = base + tone + ".mp3"
    f = os.path.join(src, name)
    if tone and not os.path.exists(os.path.join(dst, name)) and os.path.exists(f) and is_mp3(f):
        shutil.copyfile(f, os.path.join(dst, name)); copied += 1
print("copied", copied, "recordings; no recording for", missing, "slots (generated voice is used there)")

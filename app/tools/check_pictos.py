# Validate assets/pictos/<id>.svg against tools/PICTO_SPEC.md
import json, io, os, re, sys
import xml.etree.ElementTree as ET
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
chars = json.load(io.open(os.path.join(ROOT, "data", "characters.json"), encoding="utf-8"))
P = os.path.join(ROOT, "assets", "pictos")
NS = "{http://www.w3.org/2000/svg}"
BAD_TAGS = {"script", "foreignObject", "style", "image", "use", "animate", "animateTransform", "set"}
missing, bad = [], []
for c in chars:
    f = os.path.join(P, c["id"] + ".svg")
    if not os.path.exists(f):
        missing.append(c["id"]); continue
    txt = io.open(f, encoding="utf-8").read()
    errs = []
    if len(txt.encode()) > 9000: errs.append("size %d" % len(txt.encode()))
    try:
        root = ET.fromstring(txt)
    except ET.ParseError as e:
        bad.append((c["id"], c["char"], ["xml: %s" % e])); continue
    if root.get("viewBox") != "0 0 720 260": errs.append("viewBox " + str(root.get("viewBox")))
    classes = set()
    for el in root.iter():
        tag = el.tag.replace(NS, "")
        if tag in BAD_TAGS: errs.append("tag " + tag)
        for k in el.attrib:
            if k.lower().startswith("on") or k.endswith("href"): errs.append("attr " + k)
        classes.update((el.get("class") or "").split())
    for need in ("s1", "s2", "s3", "a1", "a2", "st", "hz"):
        if need not in classes: errs.append("no ." + need)
    hz = [el for el in root.iter() if "hz" in (el.get("class") or "").split()]
    if hz and (hz[0].text or "").strip() != c["char"]: errs.append("hz text %r != %r" % (hz[0].text, c["char"]))
    if errs: bad.append((c["id"], c["char"], errs))
print("present:", len(chars) - len(missing), "/", len(chars), " problems:", len(bad))
for b in bad: print(" ", *b)
if missing: print("missing:", " ".join(missing[:40]), "..." if len(missing) > 40 else "")

# Crop the illustrated cartoon panel (bordered box at the top of each character page) from the scanned PDFs.
import sys, os, io, json
import numpy as np, pymupdf
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.path.dirname(ROOT)
OUT = os.path.join(ROOT, "assets", "panels")
DPI = 200

def long_runs(mask, axis_len, frac):
    # rows (or cols) where the longest run of dark pixels exceeds frac of the length
    res = []
    for i, row in enumerate(mask):
        if row.sum() < axis_len * frac: res.append(False); continue
        # longest run
        d = np.diff(np.concatenate(([0], row.astype(np.int8), [0])))
        starts = np.where(d == 1)[0]; ends = np.where(d == -1)[0]
        res.append((ends - starts).max() >= axis_len * frac)
    return np.array(res)

def group(flags):
    lines = []; i = 0; n = len(flags)
    while i < n:
        if flags[i]:
            j = i
            while j + 1 < n and flags[j + 1]: j += 1
            lines.append((i, j)); i = j + 1
        else: i += 1
    return lines

def find_panel(gray):
    for thr, frac in ((110, 0.55), (150, 0.45), (175, 0.35), (200, 0.28)):
        box = find_panel_at(gray, thr, frac)
        if box: return box
    return None

def find_panel_at(gray, thr, frac):
    h, w = gray.shape
    dark = gray < thr
    # merge each row with its neighbours so slightly tilted or broken borders still form one long run
    dark = dark | np.roll(dark, 1, axis=0) | np.roll(dark, -1, axis=0)
    rows = group(long_runs(dark, w, frac))
    # panel = first pair of long horizontal lines with a tall gap (the bordered illustration)
    best = None; ai = bi = None
    for a in range(len(rows)):
        for b in range(a + 1, len(rows)):
            top, bot = rows[a][0], rows[b][1]
            if h * 0.28 < bot - top < h * 0.62 and top < h * 0.25:
                best = (top, bot); ai, bi = a, b; break
        if best: break
    if not best: return None
    top, bot = best
    # left/right = extent of the longest dark run along the top and bottom border lines
    def run_extent(r0, r1):
        xs0, xs1 = [], []
        for r in range(r0, r1 + 1):
            row = dark[r].astype(np.int8)
            d = np.diff(np.concatenate(([0], row, [0])))
            st, en = np.where(d == 1)[0], np.where(d == -1)[0]
            keep = (en - st) >= 40  # border segments (the line can be broken by scan noise)
            if keep.any(): xs0.append(st[keep].min()); xs1.append(en[keep].max() - 1)
        return min(xs0), max(xs1)
    ta, tb = run_extent(*rows[ai])
    ba, bb = run_extent(rows[bi][0], bot)
    left, right = min(ta, ba), max(tb, bb)
    return int(left), int(top), int(right), int(bot)

def main(ids=None):
    base = json.load(io.open(os.path.join(ROOT, "data", "base.json"), encoding="utf-8"))
    docs = {b: pymupdf.open(os.path.join(PROJ, f"Fun With Chinese Characters {b}.pdf")) for b in (1, 2, 3)}
    report = {}
    for e in base:
        if ids and e["id"] not in ids: continue
        pg = docs[e["book"]][e["pdfPage"] - 1]
        pix = pg.get_pixmap(dpi=DPI, colorspace="gray")
        gray = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
        box = find_panel(gray)
        if not box:
            # every panel sits at nearly the same place on the page: fall back to the typical frame
            box = (100, 40, 1275, 650); print("fallback frame", e["id"])
        l, t, r, b = box
        if r - l < 1050 or l > 200:  # border line partly missing: widen to the typical frame
            l, r = min(l, 100), max(r, 1275)
        pad = 6
        crop = Image.fromarray(gray).crop((max(0, l - pad), max(0, t - pad), min(pix.width, r + pad + 1), min(pix.height, b + pad + 1)))
        crop.save(os.path.join(OUT, e["id"] + ".webp"), "WEBP", quality=72, method=6)
        report[e["id"]] = [l, t, r, b, pix.width, pix.height]
    json.dump(report, io.open(os.path.join(ROOT, "data", "panels.json"), "w", encoding="utf-8"))
    print("done", sum(1 for v in report.values() if v), "/", len(report))

if __name__ == "__main__":
    main(set(sys.argv[1:]) or None)

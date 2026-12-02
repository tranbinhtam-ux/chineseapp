# The 214 Kangxi radicals (number order) with stroke counts and common variant / simplified forms.
# Writes data/radicals_skeleton.json, the base that tools/build_radicals.py enriches.
import json, io, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BY_STROKES = [
    (1, "一丨丶丿乙亅"),
    (2, "二亠人儿入八冂冖冫几凵刀力勹匕匚匸十卜卩厂厶又"),
    (3, "口囗土士夂夊夕大女子宀寸小尢尸屮山巛工己巾干幺广廴廾弋弓彐彡彳"),
    (4, "心戈戶手支攴文斗斤方无日曰月木欠止歹殳毋比毛氏气水火爪父爻爿片牙牛犬"),
    (5, "玄玉瓜瓦甘生用田疋疒癶白皮皿目矛矢石示禸禾穴立"),
    (6, "竹米糸缶网羊羽老而耒耳聿肉臣自至臼舌舛舟艮色艸虍虫血行衣襾"),
    (7, "見角言谷豆豕豸貝赤走足身車辛辰辵邑酉釆里"),
    (8, "金長門阜隶隹雨青非"),
    (9, "面革韋韭音頁風飛食首香"),
    (10, "馬骨高髟鬥鬯鬲鬼"),
    (11, "魚鳥鹵鹿麥麻"),
    (12, "黃黍黑黹"),
    (13, "黽鼎鼓鼠"),
    (14, "鼻齊"),
    (15, "齒"),
    (16, "龍龜"),
    (17, "龠"),
]
# variant / positional / simplified forms (first = the form most often seen in simplified Chinese)
VARIANTS = {
    "乙": "乚", "人": "亻", "刀": "刂", "尢": "尣", "巛": "川", "彐": "彑", "心": "忄⺗", "戶": "户",
    "手": "扌", "攴": "攵", "无": "旡", "歹": "歺", "毋": "母", "水": "氵氺", "火": "灬", "爪": "爫",
    "爿": "丬", "牛": "牜", "犬": "犭", "玉": "王", "疋": "⺪", "示": "礻", "糸": "纟糹", "网": "罒⺲",
    "老": "耂", "聿": "⺻", "肉": "⺼", "艸": "艹", "衣": "衤", "襾": "覀西", "見": "见", "言": "讠訁",
    "貝": "贝", "足": "⻊", "車": "车", "辵": "辶", "邑": "阝", "金": "钅釒", "長": "长", "門": "门",
    "阜": "阝", "韋": "韦", "頁": "页", "風": "风", "飛": "飞", "食": "饣飠", "馬": "马", "竹": "⺮",
    "魚": "鱼", "鳥": "鸟", "鹵": "卤", "麥": "麦", "黃": "黄", "黽": "黾", "齊": "齐", "齒": "齿",
    "龍": "龙", "龜": "龟", "青": "靑", "麻": "", "鬥": "斗",
}
out = []
n = 0
for strokes, chars in BY_STROKES:
    for ch in chars:
        n += 1
        out.append({"no": n, "char": ch, "strokes": strokes, "variants": list(VARIANTS.get(ch, ""))})
assert n == 214, n
json.dump(out, io.open(os.path.join(ROOT, "data", "radicals_skeleton.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("radicals:", n)

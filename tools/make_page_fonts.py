# Makes the bits of Noto fonts that the demo page carries (examples/fonts/):
# a page reads no system fonts, so the characters beyond Latin that the
# demos show come with it. Each keeps its layout rules (GSUB, GPOS) for
# the characters kept: Arabic letters' joined forms, emoji sequences,
# Devanagari's conjuncts. page-variable.ttf is the variable Noto Sans
# (weight and width axes: NotoSans[wdth,wght].ttf from
# github.com/notofonts/latin-greek-cyrillic), its variations kept, for the
# sample the text demo moves along them; give its path second.
#
#     pip install fonttools
#     python3 tools/make_page_fonts.py [/usr/share/fonts [NotoSans[wdth,wght].ttf]]
import os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts"
variable = sys.argv[2] if len(sys.argv) > 2 else None
FONTS = [
    # (output, font, its number in a collection, text, layout rules kept)
    ("page-cjk.otf", "opentype/noto/NotoSansCJK-Regular.ttc", 0, "你好こんにちは안녕하세요", False),
    ("page-emoji.ttf", "truetype/noto/NotoColorEmoji.ttf", 0,
        "\U0001F600\U0001F389\U0001F44D\u2764\uFE0F"
        "\U0001F468\u200D\U0001F469\u200D\U0001F467\U0001F1E9\U0001F1EA1\uFE0F\u20E3", True),
    ("page-arabic.ttf", "truetype/noto/NotoSansArabic-Regular.ttf", 0, "مرحبا بالعالم", True),
    ("page-hebrew.ttf", "truetype/noto/NotoSansHebrew-Regular.ttf", 0, "שלום עולם", True),
    ("page-devanagari.ttf", "truetype/noto/NotoSansDevanagari-Regular.ttf", 0, "नमस्ते दुनिया क्षत्रिय", True),
]
if variable:
    FONTS.append(("page-variable.ttf", variable, 0, "Handgloves: one font, thin to black, narrow to wide.", True))

for out, path, index, text, rules in FONTS:
    o = subset.Options()
    o.layout_features = ["*"] if rules else []
    o.name_IDs = ["*"]
    o.notdef_outline = True
    o.font_number = index
    o.hinting = False       # (no hints: smaller files)
    f = subset.load_font(os.path.join(root, path), o)
    s = subset.Subsetter(o)
    s.populate(text=text + " ")
    s.subset(f)
    f.save(os.path.join("examples/fonts", out))
    print(out, os.path.getsize(os.path.join("examples/fonts", out)), "bytes")

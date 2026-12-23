"""Subset the site fonts to the characters actually used, and merge the export fonts.

Web:    bodoni-moda.woff2, hanken-grotesk.woff2 (variable), noto-serif-sc-600.woff2
Export: export-zh-display.ttf (Bodoni Moda + Noto Serif SC), export-zh-text.ttf (Hanken Grotesk + Noto Sans SC)
        export-en-display.ttf (Bodoni Moda), export-en-text.ttf (Hanken Grotesk)
The export fonts are only downloaded when someone saves an image or a PDF.
"""
import glob
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

from fontTools import merge, subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.varLib import instancer

src, out = sys.argv[1], sys.argv[2]
ASCII = {chr(c) for c in range(0x20, 0x7F)}
# Shared marks. Chinese pages take them full width from the Chinese font, English pages from the Latin one.
MARKS = set("–—‘’“”…")


def used():
    chars = set()
    for pattern in ("src/**/*.ts", "src/**/*.tsx", "src/**/*.astro", "src/**/*.json"):
        for name in glob.glob(pattern, recursive=True):
            chars |= set(open(name, encoding="utf8").read())
    return {c for c in chars if c >= " "} | ASCII


def cut(font, chars, flavor=None, features=("*",)):
    options = subset.Options()
    options.layout_features = list(features)
    options.flavor = flavor
    options.notdef_outline = True
    options.name_IDs = [1, 2, 3, 4, 6, 13, 14]
    options.drop_tables += ["STAT", "MVAR"] if "fvar" not in font else []
    tool = subset.Subsetter(options)
    tool.populate(text="".join(chars))
    tool.subset(font)
    font.flavor = flavor
    return font


def job(kind):
    chars = used()
    latin = {c for c in chars if c < "\u0370"}
    if kind == "bodoni":
        font = instancer.instantiateVariableFont(TTFont(f"{src}/bodoni.ttf"), {"opsz": 11, "wght": 600})
        cut(font, latin | MARKS, "woff2").save(f"{out}/bodoni-moda.woff2")
    elif kind == "hanken":
        cut(TTFont(f"{src}/hanken.ttf"), latin | MARKS, "woff2").save(f"{out}/hanken-grotesk.woff2")
    elif kind == "serif":
        font = TTFont(f"{src}/serifsc.ttf")
        cut(font, chars - latin)
        font = instancer.instantiateVariableFont(font, {"wght": 600})
        font.flavor = "woff2"
        font.save(f"{out}/noto-serif-sc-600.woff2")
    else:
        roman, han, axes, weight, name = {
            "display": ("bodoni.ttf", "serifsc.ttf", {"opsz": 11, "wght": 600}, 600, "NOEMA Display"),
            "text": ("hanken.ttf", "sanssc.ttf", {"wght": 400}, 400, "NOEMA Text"),
        }[kind]
        english = instancer.instantiateVariableFont(cut(TTFont(f"{src}/{roman}"), latin | MARKS), axes)
        scale_upem(english, 1000)
        english["glyf"].padding = 4
        english.save(f"{out}/export-en-{kind}.ttf")
        a = instancer.instantiateVariableFont(cut(TTFont(f"{src}/{roman}"), latin, features=()), axes)
        have = set(map(chr, a.getBestCmap()))
        b = instancer.instantiateVariableFont(cut(TTFont(f"{src}/{han}"), chars - have, features=()), {"wght": weight})
        scale_upem(a, b["head"].unitsPerEm)
        paths = []
        for font in (a, b):
            for table in ("GSUB", "GPOS", "GDEF", "vhea", "vmtx", "VORG", "BASE", "gasp", "prep", "fpgm", "cvt ", "STAT", "avar", "HVAR", "MVAR", "DSIG", "meta"):
                if table in font:
                    del font[table]
            path = tempfile.mktemp(suffix=".ttf")
            font.save(path)
            paths.append(path)
        merged = merge.Merger().merge(paths)
        for record in merged["name"].names:
            if record.nameID in (1, 4):
                record.string = name
            elif record.nameID == 6:
                record.string = name.replace(" ", "")
        # The PDF embedder writes 16-bit glyph offsets, which only work when every glyph is padded.
        merged["glyf"].padding = 4
        merged.save(f"{out}/export-zh-{kind}.ttf")
        missing = {c for c in chars if ord(c) not in merged.getBestCmap() and c.isprintable()}
        print(kind, len(merged.getGlyphOrder()), "glyphs; not covered:", "".join(sorted(missing)))
    return kind


if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        list(pool.map(job, ["bodoni", "hanken", "serif", "display", "text"]))

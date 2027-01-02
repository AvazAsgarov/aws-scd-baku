"""Writes api/_glyphs.ts: the letters of the site's typeface as SVG paths, for pictures that cannot load a font.

GitHub shows README pictures without fonts, so the countdown and the buttons are drawn from these shapes.
Run it only when the typeface or the list of letters changes:

    pip install fonttools brotli
    python docs/images/glyphs.py
"""
import json
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:"


def contours(glyphs, name):
    """The glyph as a list of closed shapes"""
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    shape = []
    for step in pen.value:
        shape.append(step)
        if step[0] in ("closePath", "endPath"):
            yield shape
            shape = []


def path(shapes, scale):
    """SVG path, 1000 units to the em, y pointing down"""
    pen = SVGPathPen(None, ntos=lambda v: str(round(v)))
    flat = lambda p: (p[0] * scale, -p[1] * scale)
    for shape in shapes:
        for name, points in shape:
            getattr(pen, name)(*[p and flat(p) for p in points])
    return pen.getCommands()


def area(shape):
    pen = AreaPen()
    for name, points in shape:
        getattr(pen, name)(*points)
    return pen.value


def kerning(font, names, scale):
    """Pairs of letters that stand closer or further than usual"""
    gpos, found = font["GPOS"].table, {}
    wanted = {i for f in gpos.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
    letter = {name: one for one, name in names.items()}
    for index in sorted(wanted):
        for sub in gpos.LookupList.Lookup[index].SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if sub.LookupType != 2:
                continue
            for left in sub.Coverage.glyphs:
                if left not in letter:
                    continue
                if sub.Format == 1:
                    pairs = {r.SecondGlyph: r.Value1 for r in sub.PairSet[sub.Coverage.glyphs.index(left)].PairValueRecord}
                else:
                    row = sub.Class1Record[sub.ClassDef1.classDefs.get(left, 0)].Class2Record
                    pairs = {right: row[sub.ClassDef2.classDefs.get(right, 0)].Value1 for right in letter}
                for right, value in pairs.items():
                    move = round((getattr(value, "XAdvance", 0) or 0) * scale)
                    key = letter[left] + letter.get(right, "")
                    if right in letter and key not in found:
                        found[key] = move
    return {key: move for key, move in found.items() if move}


out = {}
for weight in (600, 800):
    font = instantiateVariableFont(TTFont("public/fonts/geologica-basic.woff2"), {"wght": weight})
    scale, glyphs, cmap = 1000 / font["head"].unitsPerEm, font.getGlyphSet(), font.getBestCmap()
    names = {one: cmap[ord(one)] for one in LETTERS}
    made = {}
    for one, name in names.items():
        shapes = list(contours(glyphs, name))
        made[one] = [round(glyphs[name].width * scale), path(shapes, scale)]
        # the digits also without their holes, so that no number looks through the one in front of it
        if weight == 800 and one.isdigit():
            way = area(max(shapes, key=lambda s: abs(area(s)))) > 0
            made[one].append(path([s for s in shapes if (area(s) > 0) == way], scale))
    out[weight] = {"glyphs": made, "kern": kerning(font, names, scale)}

with open("api/_glyphs.ts", "w", encoding="utf-8", newline="\n") as file:
    file.write("// Written by docs/images/glyphs.py, do not edit by hand. Geologica, SIL Open Font License 1.1.\n")
    file.write("// For each weight: letter, its width and its path, 1000 units to the em. Digits in 800 also without holes.\n")
    file.write("export type Face = { glyphs: Record<string, [width: number, path: string, solid?: string]>; kern: Record<string, number> };\n")
    file.write("export const FACES: Record<600 | 800, Face> = " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n")
print({w: (len(f["glyphs"]), len(f["kern"])) for w, f in out.items()})

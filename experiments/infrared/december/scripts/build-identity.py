"""Outline the on-site wordmark. Optional Python 3.11 tools:
fonttools==4.60.1 brotli==1.2.1 uharfbuzz==0.57.0
The resulting review asset has no browser, font or network dependency.
"""
from io import BytesIO
from pathlib import Path
import subprocess
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

project = Path(__file__).resolve().parents[1]
out = project / "assets" / "identity"
out.mkdir(parents=True, exist_ok=True)
font_dir = project / "public" / "fonts"
source = TTFont(font_dir / "newsreader.woff2")
# The opening only needs the distinct letters and a space. Preserve the
# weight axis, kerning and licence records. Use the full file for other prose.
letters = TTFont(font_dir / "newsreader.woff2", recalcTimestamp=False)
options = subset.Options()
options.name_IDs += [13, 14]
cut = subset.Subsetter(options=options)
cut.populate(text="PRESTIGE GROUP")
cut.subset(letters)
letters.save(font_dir / "prestige-letters.woff2")
font = instantiateVariableFont(source, {"wght": 465})
font.flavor = None
data = BytesIO()
font.save(data)
face = hb.Font(hb.Face(data.getvalue()))
glyphs = font.getGlyphSet()
buf = hb.Buffer()
buf.add_str("PRESTIGE GROUP")
buf.guess_segment_properties()
hb.shape(face, buf, {"kern": True, "liga": False})


def number(value):
    return ("%.3f" % value).rstrip("0").rstrip(".")


pen = SVGPathPen(glyphs, ntos=number)
bounds = BoundsPen(glyphs)
offset = 0
scale = 58 / font["head"].unitsPerEm
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    glyph = glyphs[font.getGlyphName(info.codepoint)]
    transform = (scale, 0, 0, -scale, offset + pos.x_offset * scale, -pos.y_offset * scale)
    for target in (pen, bounds):
        glyph.draw(TransformPen(target, transform))
    offset += pos.x_advance * scale + 58 * 0.076
left, top, right, bottom = bounds.bounds
mark = (project / "public" / "prestige.svg").read_text(encoding="utf-8")
geometry = mark[mark.index("<defs>"):mark.rindex("</svg>")].strip()
lockup = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {number(right-left+134)} 120" fill="none">
  <title>Prestige Group</title>
  <g transform="translate(6 10)">
    {geometry}
  </g>
  <path fill="#F4F3F0" transform="translate({number(121-left)} {number(60-(top+bottom)/2)})" d="{pen.getCommands()}"/>
</svg>
"""
(out / "Prestige-Group.svg").write_text(lockup, encoding="utf-8", newline="\n")
subprocess.run(["node", "--input-type=module", "-e", """
import sharp from 'sharp';
const dir='assets/identity/';
await sharp('public/prestige.svg',{density:1200}).resize({height:1200}).png().toFile(dir+'Prestige-shield.png');
await sharp(dir+'Prestige-Group.svg',{density:480}).resize({width:3000}).png().toFile(dir+'Prestige-Group.png');
const mark=await sharp(dir+'Prestige-Group.svg',{density:300}).resize({width:1100}).png().toBuffer();
await sharp({create:{width:1440,height:480,channels:3,background:'#060608'}})
  .composite([{input:mark,gravity:'centre'}]).png().toFile(dir+'Preview.png');
"""], check=True, cwd=project)

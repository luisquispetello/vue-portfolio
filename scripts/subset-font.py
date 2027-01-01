"""Genera src/assets/fonts/LQSans.woff2 a partir de Mona Sans.

La licencia OFL reserva el nombre «Mona», así que la versión recortada se llama «LQ Sans».

Uso, desde la raíz y con `fonttools` y `brotli` instalados en un entorno virtual:
  git show "vue-final:src/assets/fonts/MonaSansVF[wdth,wght,opsz].woff2" > /tmp/mona.woff2
  python scripts/subset-font.py /tmp/mona.woff2 src/assets/fonts/LQSans.woff2
"""

import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FAMILY = "LQ Sans"
POSTSCRIPT = "LQSans"
# Latín básico y Latin-1, más comillas, guiones, puntos suspensivos, euro y flechas.
UNICODES = "U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+20AC,U+2122,U+2190-2193,U+2197,U+2212"
FEATURES = ["kern", "mark", "mkmk", "ccmp", "locl", "liga", "rlig", "case", "tnum", "pnum"]

source, target = sys.argv[1:3]

font = TTFont(source)
# wdth 125 y opsz 20 son los ejes de «Mona Sans Expanded», la variante que usa el Figma.
font = instancer.instantiateVariableFont(
    font, {"wdth": 125, "opsz": 20, "ital": None, "wght": (200, 400)}
)

options = subset.Options(layout_features=FEATURES, name_IDs=["*"], notdef_outline=True)
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
subsetter.subset(font)

names = font["name"]
renamed = {1: FAMILY, 3: f"{POSTSCRIPT}-2.008", 4: FAMILY, 6: POSTSCRIPT, 16: FAMILY, 25: POSTSCRIPT}
for record in list(names.names):
    if record.nameID in renamed:
        names.setName(renamed[record.nameID], record.nameID, record.platformID, record.platEncID, record.langID)
    elif record.nameID not in (0, 2, 5, 8, 9, 11, 12, 13, 14, 17) and record.nameID < 26:
        names.removeNames(nameID=record.nameID)

font.flavor = "woff2"
font.save(target)

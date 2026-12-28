"""A tall obelisk of pink granite with a golden tip and a column of carved pictures on each side."""

import math

from egypt import battered, gold, sandstone, sign
from kit import material
from shop import HERE, put, spot


@material
def granite(n, colour="#d99a80", dark="#b06e5c"):
    at = n.attribute("local", vector=True)
    specks = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", inputs={"Vector": at, "Scale": 16.0})
    shade = n.mix(n.smooth(n.noise(at, 1.6, 3.0), 0.35, 0.7, 0.0, 0.5), colour, dark)
    shade = n.mix(n.smooth(specks, 0.22, 0.12, 0.0, 0.5), shade, "#f0c9b4")
    return n.finish(shade, 0.42, height=specks, bump=0.002, edges=0.5)


def build(kit):
    stone = sandstone()
    for size, z, high in ((1.9, 0.0, 0.3), (1.62, 0.3, 0.3), (1.36, 0.6, 0.42)):
        put(kit, HERE, kit.box((size, size, high), 0.04, 3), stone, (0, 0, z + high / 2), tint=0.4 + z / 2)
    base, high, lean = 1.02, 5.9, 0.032
    battered(kit, spot((0, 0, base)), 1.08, 1.08, high, lean, granite(), 0.03)
    top = 1.08 / 2 - lean * high
    tip = kit.mesh([(-top - 0.02, -top - 0.02, 0), (top + 0.02, -top - 0.02, 0), (top + 0.02, top + 0.02, 0), (-top - 0.02, top + 0.02, 0), (0, 0, 0.85)], [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], smooth=False)
    put(kit, spot((0, 0, base + high)), tip, gold(0.24), tint=0.55)
    signs = ("sun", "bird", "water", "lotus", "eye", "papyrus")
    for side in range(4):
        for i, kind in enumerate(signs):
            z = 0.62 + i * 0.83
            y = -(1.08 / 2 - lean * z) - 0.006
            sign(kit, spot((0, 0, 0), (0, 0, 90 * side)) @ spot((0, y, base + z), (-math.degrees(math.atan(lean)), 0, 0)), signs[(i + side * 2) % 6], 0.5 - 0.02 * i)

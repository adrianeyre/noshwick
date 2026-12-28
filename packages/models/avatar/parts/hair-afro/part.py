"""A full, rounded afro."""

import math

from head import add_hair, clump, hairline, scalp, way
from kit import material

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


@material
def coils(n):
    """Tight coils, which show as small, soft clumps."""
    at = n.attribute("local", vector=True)
    big = n.add("ShaderNodeTexVoronoi", output="Distance", feature="SMOOTH_F1", inputs={"Vector": at, "Scale": 62.0})
    small = n.noise(at, 150.0, 3.0, 1.5)
    height = n.math("ADD", n.math("MULTIPLY", n.math("SUBTRACT", 1.0, big), 0.7), n.math("MULTIPLY", small, 0.4))
    shade = n.mix(n.smooth(height, 0.45, 0.95), "#a7a09e", "#f0edeb")
    return n.finish(shade, 0.8, height=height, bump=0.006, creases=0.55)


def reach(turn, tilt):
    """How far the hair stands out from the scalp. It is a ball, so it is thinner towards the hairline."""
    above = tilt - hairline(turn)
    return 0.012 + 0.074 * min(1, max(0, above + 2) / 26) ** 0.55 * (1 - 0.1 * max(0, math.sin(math.radians(tilt))))


def build(kit):
    turns, rings = kit.pick(132, 66, 34), kit.pick(46, 26, 13)
    rows = []
    for i in range(rings + 1):
        row = []
        for j in range(turns):
            turn = 360 * (j + 0.5 * (i % 2)) / turns
            edge = hairline(turn) - 2
            tilt = edge + (89.5 - edge) * i / rings
            # The clumps are placed by direction, so that they are the same in every body shape.
            lump = clump(way(turn, tilt) * 0.24, 0.036) * kit.pick(0.016, 0.016, 0.012) * min(1, i / (rings * 0.12))
            row.append(scalp(kit, turn, tilt, reach(turn, tilt) - 0.006 + lump if i else -0.004))
        rows.append(row)
    add_hair(kit, kit.sheet(rows), coils(), tint=0.45, density=1.0)

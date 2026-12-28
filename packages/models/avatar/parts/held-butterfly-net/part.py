"""A net for butterflies, with one on its rim that got away."""

import math

from held import TEXTURES, Holder, timber  # noqa: F401
from kit import material, paint, plain
from mathutils import Matrix, Vector
from tailor import loop

SETTINGS = {}


@material
def mesh_(n):
    """Fine white netting. It is drawn as cloth, with the holes only painted on."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", inputs={"Vector": at, "Scale": 105.0, "Randomness": 0.0})
    return n.finish(n.mix(n.smooth(cells, 0.3, 0.45), "#a9c4b4", "#fbfbf4"), 0.8, height=cells, bump=0.0006, creases=0.4)


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.2, 0.25, 0.0125, timber("#c98f52"), segments=14, density=0.8)
    hold.rod(0.225, 0.262, 0.0165, paint("#3d7a37", 0.4), segments=16)
    ring, tilt = Vector((0, 0, 0.36)), 0.0
    turns = [2 * math.pi * j / kit.pick(32, 18, 12) for j in range(kit.pick(32, 18, 12))]
    hoop = lambda r, y: [ring + Vector((math.cos(a) * r, y, math.sin(a) * r)) for a in turns]
    hold.add(loop(kit, hoop(0.1, 0), 0.0068), paint("#3d7a37", 0.4), density=0.9)
    # The bag trails behind, and droops towards its end.
    rows = [[p + Vector((0, 0, -drop)) for p in hoop(r, y)] for r, y, drop in ((0.098, 0.004, 0), (0.094, 0.05, 0.008), (0.08, 0.1, 0.028), (0.054, 0.142, 0.054), (0.02, 0.165, 0.074))]
    rows.append([ring + Vector((0, 0.168, -0.076))] * len(turns))
    for faces in ("out", "in"):
        hold.cap(rows, mesh_(), faces=faces, density=1.1, tint=0.6, shelter=0.4)
    if kit.detail != "low":
        # The butterfly.
        spot = ring + Vector((-0.062, -0.012, 0.092))
        for way in (-1, 1):
            for size, up in ((0.032, 0.014), (0.024, -0.013)):
                wing = Matrix.Translation(spot) @ Matrix.Rotation(way * math.radians(28), 4, "Z") @ Matrix.Translation((way * size * 0.52, 0, up))
                hold.add(kit.ball((size, 0.005, size * 1.05), 14), paint("#4f9dde" if up > 0 else "#f7b733", 0.4, edges=0), matrix=wing, density=1.4)
        hold.ball((0.0085, 0.0095, 0.04), plain("#33363f", 0.5), at=spot, segments=10)

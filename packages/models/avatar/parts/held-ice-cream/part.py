"""Two scoops in a cone: strawberry on mint, with sauce, a wafer and a cherry."""

import math

from held import TEXTURES, Holder, timber  # noqa: F401
from kit import material, paint, plain

SETTINGS = {}


@material
def waffle(n):
    """A baked cone, pressed into squares."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", distance="CHEBYCHEV", inputs={"Vector": at, "Scale": 78.0, "Randomness": 0.0})
    return n.finish(n.mix(n.smooth(cells, 0.3, 0.46), "#c98a43", "#eec07a"), 0.7, height=cells, bump=0.002, creases=0.4)


def build(kit):
    hold = Holder(kit)
    cone = [(0.0, -0.09), (0.006, -0.088), (0.034, 0.055), (0.038, 0.06), (0.038, 0.078), (0.034, 0.082), (0.0, 0.082)]
    hold.turned(cone, waffle(), segments=30, density=1.3)
    mint, pink = plain("#a4dcbd", 0.6, 60.0, 0.0025), plain("#f29ab0", 0.6, 60.0, 0.0025)
    hold.ball((0.094, 0.094, 0.082), mint, at=(0, 0, 0.108), segments=26, density=1.2)
    hold.ball((0.08, 0.08, 0.072), pink, at=(0.003, 0, 0.165), segments=26, density=1.2)
    if kit.detail != "low":
        for z, r, surface in ((0.082, 0.041, mint), (0.142, 0.037, pink)):
            count = kit.pick(9, 6, 0)
            for k in range(count):
                a = 2 * math.pi * k / count
                hold.ball((0.03, 0.03, 0.018 + 0.006 * (k % 3)), surface, at=(math.cos(a) * r, math.sin(a) * r, z), segments=kit.pick(10, 16, 8), density=0.9)
    # Sauce that runs down from the top.
    count = kit.pick(30, 20, 12)
    sauce = []
    for tilt, lift in ((88, 0.0025), (62, 0.003), (38, 0.003), (24, -0.002)):
        row = []
        for j in range(count):
            a = 2 * math.pi * j / count
            t = math.radians(tilt - (16 * math.cos(a * 5) if tilt < 50 else 0))
            row.append((0.003 + math.cos(a) * math.cos(t) * (0.04 + lift), math.sin(a) * math.cos(t) * (0.04 + lift), 0.165 + math.sin(t) * (0.036 + lift)))
        sauce.append(row)
    hold.cap(sauce, paint("#5f2f1c", 0.16, edges=0), density=1.0, tint=0.6)
    hold.ball(0.026, paint("#c4202c", 0.1, edges=0), at=(0.003, -0.002, 0.212), segments=16, density=1.3)
    if kit.detail != "low":
        hold.tube([(0.003, -0.002, 0.222), (0.008, 0, 0.242), (0.02, 0, 0.252)], [0.0016, 0.0016, 0.002], plain("#4f7a35", 0.6), segments=6, along=5)
    hold.tube([(0.02, 0.016, 0.17), (0.046, 0.03, 0.25)], [0.0085, 0.0085], timber("#d99f55"), segments=12, along=2)

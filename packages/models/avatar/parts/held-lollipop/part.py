"""A flat swirl of a lollipop, with a bow on its stick."""

import math

from held import TEXTURES, Holder  # noqa: F401
from kit import paint, plain
from mathutils import Vector

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.12, 0.2, 0.0085, plain("#f7f3ea", 0.6), segments=12)
    middle = Vector((0, 0, 0.275))
    colours = ("#e0457b", "#fbf3e4", "#f7b733", "#4fb3c9")
    for k, colour in enumerate(colours):
        # Each colour winds out from the middle, a quarter of a turn after the one before.
        line, many = [], kit.pick(30, 16, 8)
        for i in range(many + 1):
            t = i / many
            a = 2 * math.pi * (k / 4 + 1.25 * t)
            line.append(middle + Vector((math.cos(a), 0, math.sin(a))) * (0.006 + 0.068 * t))
        rows, turns = [], kit.pick(8, 6, 4)
        for i, p in enumerate(line):
            ahead = (line[min(many, i + 1)] - line[max(0, i - 1)]).normalized()
            side = ahead.cross(Vector((0, 1, 0)))
            wide = 0.0045 + 0.0135 * min(1.0, i / many * 1.6) if i < many else 0.004
            rows.append([p + side * math.cos(b) * wide + Vector((0, math.sin(b) * 0.017, 0)) for b in [2 * math.pi * j / turns for j in range(turns)]])
        hold.cap(rows, paint(colour, 0.14, edges=0), density=1.1, tint=0.55, shelter=0.7)
    hold.add(kit.rod(0.066, 0.02, 34, 0.006), paint("#fbf3e4", 0.14, edges=0), at=middle, turn=(90, 0, 0), density=0.7)
    blue = plain("#7a5ab8", 0.6)
    for x in (-1, 1):
        hold.ball((0.05, 0.016, 0.03), blue, at=(x * 0.026, -0.008, 0.165), turn=(0, -x * 18, 0), segments=16)
    hold.ball(0.021, blue, at=(0, -0.011, 0.165), segments=12)

"""A furled umbrella with a crook handle and deep folds in raspberry and cream."""

import math

from held import TEXTURES, Holder, gold, iron, timber  # noqa: F401
from kit import plain
from mathutils import Vector

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.tube([(0, 0.075, -0.118), (0, 0.078, -0.145), (0, 0.055, -0.175), (0, 0.022, -0.172), (0, 0.004, -0.14), (0, 0, -0.09), (0, 0, 0.0), (0, 0, 0.07)], [0.0145, 0.0145, 0.014, 0.0135, 0.013, 0.013, 0.013, 0.012], timber("#7d4a2b"), segments=14, along=30, density=0.9)
    hold.rod(0.05, 0.42, 0.0062, iron(), segments=10)
    folds, count = 8, kit.pick(64, 32, 16)
    profile = ((0.082, 0.012), (0.088, 0.034), (0.11, 0.0385), (0.2, 0.0345), (0.3, 0.0215), (0.375, 0.0085), (0.38, 0.004))
    for k, colour in enumerate(("#c23f68", "#f6ead2")):
        # Alternate folds are pieces of their own, so that each has a clean edge.
        for f in range(k, folds, 2):
            across = count // folds
            rows = []
            for z, r in profile if kit.detail != "low" else profile[1:]:
                row = []
                for j in range(across + 1):
                    t = j / across
                    a = 2 * math.pi * (f + t) / folds + (z - 0.08) * 3.2
                    bulge = r * (0.76 + 0.3 * math.sin(math.pi * t) ** 0.7)
                    row.append((math.cos(a) * bulge, math.sin(a) * bulge, z))
                rows.append(row)
            middle = 2 * math.pi * (f + 0.5) / folds + 0.25
            hold.cap(rows, plain(colour, 0.62, 80.0), closed=False, faces=Vector((math.cos(middle), math.sin(middle), 0)), density=1.0, tint=0.55, shelter=0.5)
    hold.rod(0.37, 0.43, 0.0065, gold(), segments=12, top=0.004)
    hold.rod(0.196, 0.214, 0.0415, plain("#8f2848", 0.6), segments=24)
    if kit.detail != "low":
        hold.ball(0.013, gold(), at=(0, -0.042, 0.205), segments=12)

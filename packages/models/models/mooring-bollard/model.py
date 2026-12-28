"""Twin iron mooring posts on a plate, with rope wound round them in a figure of eight."""

import math

from city import dome
from harbour import rope, steelwork
from kit import metal


def build(kit):
    iron = steelwork("#3f4a63", 0.45)
    kit.add(kit.box((1.2, 0.74, 0.09), 0.03, 3), iron, at=(0, 0, 0.045), tint=0.45)
    post = [(0.0, 0.08), (0.235, 0.08), (0.215, 0.12), (0.175, 0.15), (0.16, 0.2), (0.155, 0.62), (0.2, 0.655), (0.222, 0.69), *dome(0.222, 0.7, 0.0, 0.83, kit.pick(7, 4, 2))]
    for x in (-0.31, 0.31):
        kit.add(kit.lathe(post, 40, sharp=55), iron, at=(x, 0, 0), tint=0.55)
    if kit.detail != "low":
        for x in (-0.52, 0.0, 0.52):
            for y in (-0.29, 0.29):
                kit.add(kit.lathe([(0.0, 0.03), (0.03, 0.03), (0.042, 0.015), (0.042, -0.01)], 6 if kit.detail == "medium" else 12, sharp=30), metal("steel", 0.35, 0.8), at=(x, y, 0.09), tint=0.6)
    # Three figures of eight, each above the last. The two crossing strands pass over and under each other.
    r = 0.052
    for turn in range(3):
        z = 0.24 + turn * r * 2.25
        points = []
        for i in range(24):
            t = 2 * math.pi * i / 24
            x = 0.53 * math.sin(t)
            y = 0.215 * math.sin(2 * t) * (1.0 if abs(x) > 0.2 else 1.0)
            points.append((x, y, z + 0.028 * math.cos(t)))
        rope(kit, points, r, closed=True, along=40, tint=0.4 + 0.12 * turn)
    # The free end runs down to the plate.
    rope(kit, [(0.1, -0.13, 0.42), (-0.02, -0.24, 0.36), (-0.1, -0.32, 0.2), (-0.17, -0.33, 0.145), (-0.36, -0.31, 0.145)], r, along=18, tint=0.6)

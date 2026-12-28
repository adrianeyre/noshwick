"""A big packing case with cross braces and rope handles."""

import math

from harbour import decking, rope
from kit import metal, plain, wood
from mathutils import Matrix
from shop import spot


def build(kit):
    w, h, t = 1.5, 1.5, 0.07
    frame = wood("#b97a40")
    kit.add(kit.box((w - 0.12, w - 0.12, h - 0.14), 0.01, 1), decking("#e0b070", 0.222, 2), at=(0, 0, h / 2), tint=0.5, grain=0)
    for turn in (0, 90, 180, 270):
        face = spot((0, 0, 0), (0, 0, turn)) @ Matrix.Translation((0, -w / 2 + t / 2, 0))
        # Rails run between the posts, and one brace goes from corner to corner.
        for z in (0.085, h - 0.085):
            kit.add(kit.box((w - 0.3, t, 0.17), 0.016, 2, bend=0.002), frame, matrix=face @ Matrix.Translation((0, 0, z)), tint=0.4 + turn / 900)
        for x in (-1, 1):
            kit.add(kit.box((0.155, t + 0.012, h), 0.016, 2, bend=0.002), frame, matrix=face @ Matrix.Translation((x * (w / 2 - 0.0775 - 0.0), 0.0, h / 2)), tint=0.6)
        slope = math.atan2(h - 0.34, w - 0.31)
        long = math.hypot(h - 0.34, w - 0.31) - 0.1
        kit.add(kit.box((long, t * 0.8, 0.15), 0.014, 2), frame, matrix=face @ Matrix.Translation((0, 0.012, h / 2)) @ Matrix.Rotation(slope if turn % 180 else -slope, 4, "Y"), tint=0.5)
        if kit.detail != "low":
            for x in (-1, 1):
                for z in (0.05, 0.12, h - 0.12, h - 0.05):
                    kit.add(kit.ball((0.032, 0.02, 0.032), 8), metal("#6d6670", 0.4, 0.6), matrix=face @ Matrix.Translation((x * (w / 2 - 0.08), -t / 2 - 0.008, z)), tint=0.6, density=0.6)
    # The lid.
    kit.add(kit.box((w - 0.18, w - 0.18, 0.04), 0.01, 1), decking("#e0b070", 0.222, 0), at=(0, 0, h - 0.06), tint=0.6, grain=1)
    for side in (-1, 1):
        kit.add(kit.box((w - 0.02, 0.15, 0.05), 0.014, 2), frame, at=(0, side * (w / 2 - 0.085), h - 0.03 + 0.003), tint=0.55)
        kit.add(kit.box((0.15, w - 0.33, 0.05), 0.014, 2), frame, at=(side * (w / 2 - 0.085), 0, h - 0.03 + 0.003), tint=0.65)
        # A rope handle on each end.
        rope(kit, [(side * (w / 2 + 0.0), -0.2, 1.13), (side * (w / 2 + 0.035), -0.13, 1.0), (side * (w / 2 + 0.035), 0.0, 0.95), (side * (w / 2 + 0.035), 0.13, 1.0), (side * (w / 2 + 0.0), 0.2, 1.13)], 0.028, along=18, tint=0.6)
    # A painted anchor on the lid.
    ink = plain("#2f6ea8", 0.6)
    top = Matrix.Translation((0, 0, h - 0.038)) @ Matrix.Rotation(math.radians(-90), 4, "X")
    kit.add(kit.box((0.075, 0.012, 0.6), 0.004, 1), ink, matrix=top @ Matrix.Translation((0, 0, 0.0)), tint=0.5)
    kit.add(kit.box((0.34, 0.0125, 0.07), 0.004, 1), ink, matrix=top @ Matrix.Translation((0, 0, 0.17)), tint=0.5)
    steps = kit.pick(16, 10, 6)
    arc = lambda r: [(r * math.cos(math.pi * i / steps), -0.02 - r * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    kit.add(kit.plate([*arc(0.33), *reversed(arc(0.25))], 0.0128, 0.003, 1), ink, matrix=top, tint=0.5)
    ring = [(r * math.cos(2 * math.pi * i / 20), 0.37 + r * math.sin(2 * math.pi * i / 20)) for r in (0.1,) for i in range(20)]
    kit.add(kit.plate(ring, 0.0126, 0.003, 1), ink, matrix=top, tint=0.5)

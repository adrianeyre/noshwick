"""Braids that lie close to the head in rows from front to back, and hang at the nape."""

import math

import numpy as np
from head import add_hair, close_cap, hairline, scalp, way
from kit import material
from mathutils import Vector

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


@material
def plaited(n):
    at = n.attribute("local", vector=True)
    fine = n.noise(n.stretch(at, (1.6, 80.0, 80.0)), 3.0, 2.0)
    shade = n.mix(n.smooth(fine, 0.3, 0.65), "#b5aeac", "#f2f0ee")
    return n.finish(shade, 0.55, height=fine, bump=0.002, creases=0.85)


@material
def between(n):
    """The close hair and parted skin between the rows."""
    at = n.attribute("local", vector=True)
    grain = n.noise(at, 160.0, 2.0)
    return n.finish(n.mix(n.smooth(grain, 0.35, 0.7), "#8f8886", "#b9b2b0"), 0.75, height=grain, bump=0.001, creases=0.5)


def row_path(kit, across, count):
    """Points over the head along one row, and which way is out at each. across is from -1 to 1."""
    lean = math.radians(across * 64)
    aim = lambda t: Vector((math.sin(lean), -math.cos(lean) * math.cos(t), math.cos(lean) * math.sin(t)))
    angles = lambda way_: (math.degrees(math.atan2(way_.x, -way_.y)), math.degrees(math.asin(max(-1, min(1, way_.z)))))
    # It begins where this row crosses the hairline.
    start = next(t for t in (math.radians(step) for step in range(-20, 90)) if angles(aim(t))[1] > hairline(angles(aim(t))[0]) + 1.5)
    end = math.radians(214 - 8 * abs(across))
    spots, outs = [], []
    for k in range(count):
        # The rows come together at the nape.
        t = start + (end - start) * k / (count - 1)
        gather = max(0.0, (k / (count - 1) - 0.62) / 0.38)
        way_ = aim(t)
        way_.x *= 1 - 0.42 * gather**1.4
        way_.normalize()
        turn, tilt = angles(way_)
        spots.append(scalp(kit, turn, tilt, 0.013))
        outs.append(way_)
    return spots, outs


def side_path(kit, side, count):
    """The row above the ear, which goes back from the temple."""
    spots, outs = [], []
    for k in range(count):
        turn = 52 + 112 * k / (count - 1)
        tilt = float(np.interp(turn, [52, 70, 95, 120, 164], [9, 8, 7, -4, -34]))
        spots.append(scalp(kit, side * turn, tilt, 0.012))
        outs.append(way(side * turn, tilt))
    return spots, outs


def build(kit):
    close_cap(kit, 0.007, between(), segments=(60, 40, 22), rings=(12, 8, 5))
    rows = kit.pick(11, 11, 9)
    for r in range(rows):
        # The first and last go above the ears.
        if r in (0, rows - 1):
            spots, outs = side_path(kit, -1 if r == 0 else 1, 20)
        else:
            spots, outs = row_path(kit, (r - 1) / (rows - 3) * 2 - 1, 26)
        # Then it hangs, clear of the neck.
        last = spots[-1]
        for k in range(1, 6):
            spots.append(last + Vector((0, 0.012 * min(k, 3) - 0.004 * max(0, k - 3), -0.024 * k)))
            outs.append(Vector((0, 1, 0)))
        braid(kit, spots, outs, kit.pick(0.0145, 0.0165, 0.021), 0.45 + 0.1 * (r % 2))


def braid(kit, spots, outs, size, tint):
    """Three strands that cross over each other. At a distance they are one lumpy rope."""
    strands_, sides = kit.pick(3, 1, 1), kit.pick(4, 5, 3)
    steps = kit.pick(40, 28, 13)
    line, facing = kit.curve(spots, steps), kit.curve(outs, steps)
    for s in range(strands_):
        rows = []
        for i, spot in enumerate(line):
            ahead = (line[min(i + 1, steps)] - line[max(i - 1, 0)]).normalized()
            up = (facing[i] - ahead * facing[i].dot(ahead)).normalized()
            side = ahead.cross(up)
            taper = min(1, 0.45 + i / 5) * min(1, 0.35 + (steps - i) / 4)
            if strands_ == 3:
                a = i * 0.8 + s * 2 * math.pi / 3
                spot = spot + (side * math.sin(a) * size * 0.62 + up * math.sin(2 * a) * size * 0.34) * taper
                wide = size * 0.56 * taper
            else:
                wide = size * taper * (1 + 0.2 * math.cos(i * math.pi))
            rows.append([spot + side * math.cos(b) * wide + up * math.sin(b) * wide * 0.85 for b in [2 * math.pi * j / sides for j in range(sides)]])
        add_hair(kit, kit.sheet(rows), plaited(), sides, tint=tint + 0.12 * s, density=1.0)

"""Full, springy curls."""

import math
import random

from head import add_hair, clump, coil, hairline, scalp, scalp_cap, strands, way

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


def lumps(kit):
    """All the curls as one layer, for the simplest version. Separate ones would be too small for its texture."""
    turns, rings = 34, 12
    rows = []
    for i in range(rings + 1):
        row = []
        for j in range(turns):
            turn = 360 * (j + 0.5 * (i % 2)) / turns
            edge = hairline(turn) - 2
            tilt = edge + (89.5 - edge) * i / rings
            lift = 0.03 * min(1, i / 2) + 0.03 * clump(way(turn, tilt) * 0.2, 0.052)
            row.append(scalp(kit, turn, tilt, lift if i else -0.004))
        rows.append(row)
    add_hair(kit, kit.sheet(rows), strands(30.0, 0.005), tint=0.5)


def build(kit):
    if kit.detail == "low":
        return lumps(kit)
    shuffle = random.Random(9)
    scalp_cap(kit, 0.02, strands(30.0, 0.005))
    golden = math.pi * (3 - math.sqrt(5))
    count = kit.pick(120, 100, 0)
    for i in range(count):
        # Spread evenly over the whole head, leaving out what is below the hairline.
        up = 1 - 1.72 * (i + 0.5) / count
        turn = math.degrees(golden * i) % 360
        tilt = math.degrees(math.asin(up))
        size, lean = shuffle.uniform(0.03, 0.039) * kit.pick(1, 1.08, 0), shuffle.uniform(0, 6.3)
        if tilt < hairline(turn) + 3:
            continue
        spot, out = scalp(kit, turn, tilt, 0.026 + 0.014 * max(0, up)), way(turn, tilt)
        side = out.orthogonal().normalized()
        side = side * math.cos(lean) + out.cross(side) * math.sin(lean)
        # One turn and a half of a thick coil, which ends inside the hair.
        path = []
        for k in range(6):
            a = lean + k * 1.75
            path.append(spot + (side * math.cos(a) + out.cross(side) * math.sin(a)) * size * 0.62 + out * (0.017 - 0.008 * k) * 0.9)
        around = kit.pick(6, 5, 0)
        sizes = [size * share for share in (0.1, 0.5, 0.62, 0.58, 0.45, 0.1)]
        add_hair(kit, coil(kit, path, sizes, around, kit.pick(11, 5, 0)), strands(30.0, 0.005), around, tint=shuffle.random())

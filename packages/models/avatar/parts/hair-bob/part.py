"""Straight hair cut level with the jaw, with a full fringe."""

import random

from head import add_hair, close_cap, falling, lock, lock_sides, scalp, spin, strands, way

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


def build(kit):
    shuffle = random.Random(11)
    close_cap(kit, 0.014, strands(60.0, 0.0028), segments=(60, 36, 20), rings=(10, 6, 4))
    around = lock_sides(kit)
    for ring, (count, spread, lift, width) in enumerate(((kit.pick(27, 27, 17), 0.026, 0.016, 0.031), (kit.pick(21, 19, 11), 0.036, 0.026, 0.034))):
        for i in range(count):
            turn = (360 * i / count + spin(ring, count) + shuffle.uniform(-2, 2) + 180) % 360 - 180
            # The face stays clear.
            if abs(turn) < 56:
                continue
            end = 1.092 + 0.004 * ring + shuffle.uniform(-0.004, 0.004)
            path, out = falling(kit, turn, end, spread, lift, inwards=0.022)
            wide = width * kit.pick(1, 1.05, 1.5)
            data = lock(kit, path, [wide * 0.5, wide, wide * 1.05, wide * 1.05, wide, wide * 0.72], 0.34, along=15, out=out)
            add_hair(kit, data, strands(60.0, 0.0028), around, tint=0.35 + 0.4 * shuffle.random(), density=1.1)
    # The fringe falls straight from the crown to just above the brows.
    count = kit.pick(11, 9, 7)
    for i in range(count):
        s = i / (count - 1) * 2 - 1
        turn = s * 60
        path, out = [], []
        for tilt, lift in ((80, 0.022), (62, 0.034), (45, 0.037), (31, 0.034), (17.5 + 1.5 * abs(s), 0.017)):
            path.append(scalp(kit, turn, tilt, lift + 0.003 * (i % 2)))
            out.append(way(turn, tilt))
        wide = kit.pick(0.024, 0.027, 0.034)
        add_hair(kit, lock(kit, path, [wide * 0.5, wide * 0.9, wide, wide, wide * 0.62], 0.4, along=10, out=out), strands(60.0, 0.0028), around, tint=0.4 + 0.3 * shuffle.random(), density=1.4)

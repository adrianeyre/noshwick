"""Loose waves to the shoulders, parted at one side."""

import math
import random

from head import add_hair, close_cap, falling, lock, lock_sides, scalp, spin, strands, way

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}
# Where the parting is, from the front.
PARTING = 28


def build(kit):
    shuffle = random.Random(6)
    close_cap(kit, 0.014, strands(50.0, 0.0032), segments=(60, 36, 20), rings=(10, 6, 4))
    around = lock_sides(kit)
    for ring, (count, spread, lift, width) in enumerate(((kit.pick(25, 25, 16), 0.026, 0.018, 0.032), (kit.pick(21, 19, 12), 0.042, 0.03, 0.035))):
        for i in range(count):
            turn = (360 * i / count + spin(ring, count) + shuffle.uniform(-3, 3) + 180) % 360 - 180
            if -50 < turn < 58:
                continue
            end = 1.085 + 0.022 * ring + shuffle.uniform(-0.008, 0.008)
            path, out = falling(kit, turn, end, spread, lift, wave=0.012, phase=turn / 40 + shuffle.uniform(-0.4, 0.4), start=84, steps=12, inwards=0.006, parting=PARTING if abs(turn) < 105 else None)
            wide = width * kit.pick(1, 1.05, 1.5)
            data = lock(kit, path, [wide * 0.5, wide, wide * 1.1, wide, wide * 1.12, wide * 0.95, wide * 0.3], 0.42, along=kit.pick(15, 16, 16), out=out)
            add_hair(kit, data, strands(50.0, 0.0032), around, tint=shuffle.random(), density=1.1)
    # From the parting, it sweeps over the forehead to both sides, and ends in front of the ears.
    count = kit.pick(7, 6, 4)
    for i in range(count):
        t = i / (count - 1)
        for side, reach in ((-1, 100), (1, 40)):
            path, out = [], []
            for k in range(7):
                s = k / 6
                turn = PARTING + side * reach * s**0.8
                # The highest go back over the crown, and the lowest stay just above the brow.
                tilt = (80 - 48 * t) * (1 - s) + (30 - 26 * t) * s - 10 * s**3
                path.append(scalp(kit, turn, tilt, 0.013 + 0.016 * math.sin(math.pi * min(1, s * 1.15)) ** 0.7 + 0.002 * i + 0.012 * s))
                out.append(way(turn, tilt))
            wide = kit.pick(0.027, 0.03, 0.04)
            add_hair(kit, lock(kit, path, [wide * 0.6, wide, wide * 1.05, wide, wide * 0.35], 0.38, along=14, out=out), strands(50.0, 0.0032), around, tint=shuffle.random(), density=1.4)

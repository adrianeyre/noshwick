"""Hair drawn back smoothly into a high ponytail."""

import math
import random

from head import add_hair, close_cap, hairline, lock, lock_sides, measures, moved, scalp, strands, way
from kit import plain
from mathutils import Vector

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}
TIE = way(180, 34)


def build(kit):
    shuffle = random.Random(3)
    around = lock_sides(kit)
    close_cap(kit, 0.012, strands(70.0, 0.0024), segments=(64, 40, 22), rings=(12, 7, 4))
    centre = measures()["centre"]
    # From every part of the hairline to the tie, each by the shortest way.
    count = kit.pick(34, 26, 15)
    for i in range(count):
        turn = 360 * (i + 0.5) / count
        start = way(turn, hairline(turn) + 1)
        angle = start.angle(TIE)
        path, out = [], []
        for k in range(7):
            t = 0.02 + 0.93 * k / 6
            aim = (start * math.sin((1 - t) * angle) + TIE * math.sin(t * angle)) / math.sin(angle)
            at, tilt = math.degrees(math.atan2(aim.x, -aim.y)), math.degrees(math.asin(max(-1, min(1, aim.z))))
            path.append(scalp(kit, at, tilt, 0.004 + 0.012 * min(1, k / 1.5) + 0.006 * t))
            out.append(aim)
        wide = kit.pick(0.021, 0.026, 0.042)
        add_hair(kit, lock(kit, path, [wide * 0.55, wide, wide, wide * 0.7, wide * 0.4], 0.34, along=10, out=out), strands(70.0, 0.0024), around, tint=0.3 + 0.4 * shuffle.random(), density=1.0)
    root = scalp(kit, 180, 34, 0.022)
    band = kit.ring(0.03, 0.0105, 26, 9)
    turned = TIE.to_track_quat("Z", "Y").to_matrix().to_4x4()
    turned.translation = root
    band.transform(turned)
    add_band(kit, band)
    # The tail springs out from the tie and then hangs clear of the neck.
    for i in range(kit.pick(17, 13, 7)):
        a = 2.399 * i
        r = 0.042 * math.sqrt((i + 0.3) / 17) * kit.pick(1, 1.1, 1.5)
        aside, up = math.cos(a) * r, math.sin(a) * r
        end = 0.19 + shuffle.uniform(-0.02, 0.02) + up * 0.8
        line = [(aside * 0.3, 0, up * 0.3), (aside * 0.8, 0.05 + up * 0.3, 0.032 + up * 0.9), (aside * 1.25, 0.098 + up, 0.012 + up * 0.5), (aside * 1.4, 0.112 + up, -0.07), (aside * 1.2, 0.098 + up * 0.8, -0.13), (aside * 0.7, 0.1 + up * 0.4, -end)]
        path = [root + Vector(p) for p in line]
        wide = kit.pick(0.019, 0.022, 0.034)
        out = [Vector((aside, 0.01, 0.03 + up)).normalized()] * 2 + [Vector((aside, 0.04, up)).normalized()] * 4
        add_hair(kit, lock(kit, path, [wide * 0.6, wide, wide * 1.15, wide * 1.1, wide * 0.8, wide * 0.15], 0.62, along=12, out=out), strands(50.0, 0.003), around, tint=shuffle.random(), density=1.2)


def add_band(kit, data):
    """The tie has the colour of the hair, darker, so that it suits every Outfit."""
    add_hair(kit, data, plain("#6f6a6a", 0.6, 90.0, 0.001), tint=0.4, density=1.2)

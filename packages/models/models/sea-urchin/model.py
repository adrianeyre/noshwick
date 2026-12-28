"""A blue sea urchin with blunt spines."""

import math

from kit import plain
from reef import coral
from shop import HERE, put, spot
from snow import nub


def build(kit):
    put(kit, HERE, kit.ball((0.62, 0.62, 0.5), kit.pick(32, 20, 10)), coral("#3f74b5", "#a9c9e8", 0.02, 16.0), (0, 0, 0.27), tint=0.5)
    n = kit.pick(64, 40, 22)
    spine = plain("#2f5a94", 0.5)
    for i in range(n):
        z = 1 - 1.55 * (i + 0.5) / n
        a = i * 2.39996
        r = math.sqrt(1 - z * z)
        way = (r * math.cos(a), r * math.sin(a), z)
        start = (way[0] * 0.27, way[1] * 0.27, 0.27 + way[2] * 0.21)
        long = 0.21 + 0.04 * ((i + 2) % 3)
        end = tuple(s + w * long for s, w in zip(start, way))
        if end[2] < 0.03:
            continue
        put(kit, HERE, kit.tube([start, end], [0.032, 0.012], kit.pick(8, 6, 4), 1), spine if i % 4 else plain("#7fb0de", 0.5), tint=0.6, density=0.6)

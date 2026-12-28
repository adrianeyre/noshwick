"""A round, shy spider in eight striped socks and a small top hat."""

import math

from bedroom import fur
from haunted import happy_face
from kit import plain
from reef import arm
from shop import HERE, put, spot
from snow import nub


def build(kit):
    coat = fur("#5b7d86", "#82a5a8")
    z = 0.44
    put(kit, HERE, kit.ball((0.6, 0.6, 0.5), kit.pick(32, 20, 11)), coat, (0, 0.12, z), tint=0.55)
    put(kit, HERE, kit.ball((0.42, 0.36, 0.36), kit.pick(26, 16, 10)), coat, (0, -0.24, z - 0.04), tint=0.6)
    happy_face(kit, spot((0, -0.41, z - 0.03)), 0.34, apart=0.44, cheeks="#e59a94")
    socks = (plain("#e2574c", 0.8), plain("#f8efd6", 0.8))
    for s in (-1, 1):
        for i, a in enumerate((-52, -18, 16, 50)):
            q = math.radians(a)
            way = (s * math.cos(q), math.sin(q))
            knee, foot = (way[0] * 0.42, way[1] * 0.42, 0.62), (way[0] * kit.pick(0.58, 0.58, 0.62), way[1] * kit.pick(0.58, 0.58, 0.64), kit.pick(0.05, 0.05, 0.0))
            put(kit, HERE, arm(kit, [(way[0] * 0.2, way[1] * 0.2, z), knee, tuple((k * 0.62 + f * 0.38) for k, f in zip(knee, foot))], [0.04, 0.036], kit.pick(9, 6, 4), kit.pick(10, 6, 3)), coat, tint=0.5)
            n = kit.pick(5, 5, 3)
            for k in range(n):
                t0, t1 = 0.36 + 0.64 * k / n, 0.36 + 0.64 * (k + 1) / n
                ends = [tuple(a_ + (b_ - a_) * t for a_, b_ in zip(knee, foot)) for t in (t0, t1)]
                put(kit, HERE, arm(kit, ends, [0.047, 0.047], kit.pick(9, 7, 4), 1), socks[k % 2], tint=0.6, density=0.7)
            if kit.detail != "low":
                put(kit, HERE, nub(kit, (0.13, 0.13, 0.09), 12), socks[0], foot, tint=0.6)
    hat = spot((0.05, -0.22, z + 0.12), (10, 10, 0))
    felt = plain("#46434f", 0.7, 60.0, 0.002)
    put(kit, hat, kit.lathe([(0.0, 0.0), (0.17, 0.0), (0.18, 0.015), (0.17, 0.03), (0.1, 0.035), (0.11, 0.2), (0.0, 0.2)], kit.pick(26, 16, 9), sharp=50), felt, tint=0.5)
    put(kit, hat, kit.lathe([(0.1, 0.035), (0.108, 0.04), (0.112, 0.085), (0.1, 0.09)], kit.pick(26, 16, 9), sharp=50), plain("#e2574c", 0.6), tint=0.6)

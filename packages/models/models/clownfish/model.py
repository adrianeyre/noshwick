"""An orange clownfish at home in a pink sea anemone."""

import math

from kit import plain
from reef import CREAM, ORANGE, PINK, arm, barred, big_eyes, coral, fin
from shop import HERE, put, spot
from snow import nub


def build(kit):
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.3, 0.0), (0.27, 0.1), (0.34, 0.26), (0.36, 0.3), (0.0, 0.32)], kit.pick(36, 30, 24), sharp=60), coral("#c96f8f", "#f6c4cf", 0.014, 16.0), tint=0.4)
    n = kit.pick(30, 22, 11)
    for i in range(n):
        q, a = 0.36 * math.sqrt((i + 0.5) / n), i * 2.39996
        x, y = q * math.cos(a), q * math.sin(a)
        lean, high = kit.pick(0.6, 0.6, 0.8) * q, 0.24 + 0.09 * (i % 3)
        end = (x + lean * math.cos(a + 0.5), y + lean * math.sin(a + 0.5), 0.28 + high)
        line = [(x, y, 0.27), (x + lean * 0.3 * math.cos(a), y + lean * 0.3 * math.sin(a), 0.27 + high * 0.55), end]
        put(kit, HERE, arm(kit, line, [0.042, 0.034], kit.pick(9, 6, 4), kit.pick(5, 3, 1)), plain(PINK, 0.6), tint=0.5, density=0.7)
        put(kit, HERE, nub(kit, (0.1, 0.1, 0.09), kit.pick(12, 8, 5)), plain("#fbd7c8", 0.5), end, tint=0.7, density=0.7)
    look = barred((ORANGE, CREAM, ORANGE, CREAM, ORANGE), (-0.25, -0.13, 0.1, 0.2))
    z = 0.78
    put(kit, HERE, kit.blob([((0, -0.2, z), (0.3, 0.42, 0.38)), ((0, 0.0, z), (0.32, 0.5, 0.44)), ((0, 0.22, z), (0.2, 0.36, 0.28))], 0.014, 8, kit.pick(1700, 620, 160)), look, tint=0.55)
    orange = plain(ORANGE, 0.4)
    fin(kit, spot((0, 0.42, z), (0, 0, 90)), [(-0.03, 0.0), (0.12, 0.17), (0.2, 0.12), (0.17, 0.0), (0.2, -0.12), (0.12, -0.17)], orange)
    fin(kit, spot((0, 0.0, z + 0.16), (0, 0, 90)), [(-0.2, 0.0), (-0.1, 0.13), (0.06, 0.1), (0.17, 0.13), (0.22, 0.0)], orange)
    for s in (-1, 1):
        fin(kit, spot((s * 0.15, -0.06, z - 0.05), (0, 20 * s, s * 62)), [(0.0, 0.05), (0.13, 0.1), (0.17, 0.0), (0.12, -0.08), (0.0, -0.04)] if s > 0 else [(0.0, 0.05), (0.0, -0.04), (-0.12, -0.08), (-0.17, 0.0), (-0.13, 0.1)], orange, 0.03)
    big_eyes(kit, 0.115, -0.31, z + 0.05, 0.1, 24)
    if kit.detail != "low":
        put(kit, HERE, kit.tube([(-0.05, -0.395, z - 0.05), (0, -0.41, z - 0.065), (0.05, -0.395, z - 0.05)], [0.008, 0.008], 6, 6), plain("#8a3f2a", 0.6), density=0.6)

"""A round coiled basket heaped with dates and figs."""

import math
import random

from bedroom import wicker
from egypt import BLUE, RED
from kit import plain
from shop import HERE, fruit, put, spot, stock
from snow import nub


def build(kit):
    shuffle = random.Random(4)
    straw = wicker("#d9b063")
    coils = kit.pick(7, 7, 5)
    line = lambda t: 0.36 + 0.15 * math.sin(t * math.pi * 0.56)
    for i in range(coils):
        t = (i + 0.5) / coils
        thick = 0.5 / coils * 0.66
        # The foot and the rim are red and the middle is blue, at every level of detail.
        band = {0: RED, coils // 2: BLUE, coils - 1: RED}.get(i)
        look = plain(band, 0.85, 40.0, 0.003) if band else straw
        put(kit, spot((0, 0, 0.5 * t)), kit.ring(line(t) - thick * 0.6, thick, kit.pick(44, 30, 20), kit.pick(8, 8, 8)), look, tint=0.4 + 0.1 * (i % 3), grain=0)
    put(kit, HERE, kit.lathe([(0.0, 0.02), (0.36, 0.02), (0.47, 0.36), (0.0, 0.36)], 30), plain("#7a5230", 0.9), tint=0.2)
    # The figs are green, because purple is Nosh's.
    dates = [plain("#8f4a2a", 0.32), plain("#a95c2f", 0.32), fruit("#8a9a48", "#b9ab56")]
    places = [[], [], []]
    count = kit.pick(56, 40, 14)
    for i in range(count):
        r, a = 0.42 * math.sqrt((i + 0.5) / count), i * 2.39996
        z = 0.42 + 0.27 * (1 - (r / 0.46) ** 2) + shuffle.uniform(-0.015, 0.02)
        places[2 if i % 6 == 4 else i % 2].append(spot((r * math.cos(a), r * math.sin(a), z), (shuffle.uniform(-25, 25), shuffle.uniform(-25, 25), shuffle.uniform(0, 180)), 1.0 if kit.detail != "low" else 1.75))
    for k in range(2):
        stock(kit, lambda b, k=k: put(kit, b, nub(kit, (0.2, 0.115, 0.115), 10), dates[k], tint=0.5), places[k])
    stock(kit, lambda b: put(kit, b, nub(kit, (0.18, 0.18, 0.16), 12), dates[2], tint=0.5), places[2])
    put(kit, HERE, kit.lathe([(0.0, 0.6), (0.2, 0.55), (0.44, 0.42), (0.45, 0.36), (0.0, 0.36)], 26), plain("#7a4026", 0.7), tint=0.2)

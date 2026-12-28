"""A bush clipped into three balls, in a square cream planter."""

import random

from garden import ball_places, compost, thatch, undergrowth
from kit import paint, wood

BALLS = [((0, 0, 1.08), 0.83), ((0, 0, 1.86), 0.6), ((0, 0, 2.38), 0.38)]


def build(kit):
    shuffle = random.Random(4)
    cream, trim = wood("cream", painted=True), wood("duck egg", painted=True)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.1, 0.1, 0.62), 0.02), cream, at=(x * 0.41, y * 0.41, 0.31))
            kit.add(kit.ball((0.13, 0.13, 0.13), 14), trim, at=(x * 0.41, y * 0.41, 0.665), tint=0.6)
        for k in range(4):
            across = -0.27 + 0.18 * k
            kit.add(kit.box((0.05, 0.172, 0.42), 0.012, 2), cream, at=(x * 0.4, across, 0.3), tint=0.3 + 0.12 * k)
            kit.add(kit.box((0.172, 0.05, 0.42), 0.012, 2), cream, at=(across, x * 0.4, 0.3), tint=0.3 + 0.12 * k)
        for z in (0.12, 0.54):
            kit.add(kit.box((0.07, 0.8, 0.09), 0.018, 2), trim, at=(x * 0.415, 0, z))
            kit.add(kit.box((0.8, 0.07, 0.09), 0.018, 2), trim, at=(0, x * 0.415, z))
    kit.add(kit.box((0.76, 0.76, 0.05), 0.01, 1), compost(), at=(0, 0, 0.51), density=0.4)
    kit.add(kit.rod(0.09, 1.9, 14, 0.01), wood("dark oak"), at=(0, 0, 1.4), density=0.4)
    for index, (centre, r) in enumerate(BALLS):
        kit.add(kit.ball((r * 1.86,) * 3, 36), undergrowth(), at=centre, density=0.3, tint=0.4, shelter=0.3)
        others = [ball for k, ball in enumerate(BALLS) if k != index]
        hidden = lambda p: any(sum((p[i] - c[i]) ** 2 for i in range(3)) < (0.92 * other) ** 2 for c, other in others)
        count = round(kit.pick(1300, 780, 290) * r * r)
        thatch(kit, shuffle, ball_places(centre, (r,) * 3, count, 3 + index, hidden=hidden), kit.pick(0.13, 0.17, 0.25), wide=0.36, lift=0.35)

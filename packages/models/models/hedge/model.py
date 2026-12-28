"""A clipped box hedge."""

import random

from garden import box_places, thatch, undergrowth

SIZE = (2.86, 1.08, 1.92)


def build(kit):
    shuffle = random.Random(5)
    kit.add(kit.box((SIZE[0] - 0.1, SIZE[1] - 0.1, SIZE[2] - 0.04), 0.2, 3), undergrowth(), at=(0, 0, SIZE[2] / 2 - 0.02), density=0.25, tint=0.4, shelter=0)
    thatch(kit, shuffle, box_places(SIZE, kit.pick(1650, 1150, 520), shuffle), kit.pick(0.19, 0.23, 0.3), wide=0.36, lift=kit.pick(0.4, 0.3, 0.15))

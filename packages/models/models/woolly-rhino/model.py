"""A woolly rhinoceros with long brown hair and two horns, the front one as long as a spear."""

import math

from garden import small_eyes
from kit import plain
from snow import along, ear, nub
from stoneage import shaggy


def build(kit):
    wool, dark = shaggy("#8f6044", "#b98a5f", 4.0), shaggy("#6a4636", "#8a6048", 4.0)
    body = along([((0, 1.35, 1.36), (1.5, 1.2, 1.6)), ((0, 0.6, 1.44), (1.8, 1.6, 1.9)), ((0, -0.25, 1.56), (1.76, 1.5, 2.0)), ((0, -0.8, 1.5), (1.3, 1.0, 1.4))], 3)
    # Long hair hangs from its sides.
    skirt = [((side * 0.62, y, 0.84), (0.44, 0.7, 0.8)) for side in (-1, 1) for y in (-0.5, -0.05, 0.4, 0.85, 1.3)]
    kit.add(kit.blob(body + skirt, 0.05, 14, kit.pick(6000, 2200, 520)), wool, tint=0.5, grain=2)
    head = along([((0, -1.12, 1.42), (0.96, 0.9, 0.98)), ((0, -1.6, 1.16), (0.7, 0.7, 0.72)), ((0, -1.98, 0.98), (0.58, 0.5, 0.54))], 3)
    face = kit.blob(head, 0.028, 10, kit.pick(2800, 1000, 240))
    nostrils = kit.drape(face, [(-0.13, 1.0), (0.13, 1.0)])
    mouth = kit.drape(face, [(-0.16, 0.89), (-0.08, 0.865), (0, 0.86), (0.08, 0.865), (0.16, 0.89)])
    kit.add(face, wool, tint=0.6, density=1.2)
    horn = plain("#d8c7a4", 0.5, 20.0, 0.008)
    kit.add(kit.tube([(0, -2.02, 1.14), (0, -2.26, 1.5), (0, -2.28, 1.98), (0, -2.14, 2.36)], [0.2, 0.15, 0.085, 0.012], kit.pick(24, 16, 9), kit.pick(16, 10, 5)), horn, tint=0.6)
    kit.add(kit.tube([(0, -1.6, 1.42), (0, -1.72, 1.66), (0, -1.7, 1.9)], [0.16, 0.1, 0.012], kit.pick(20, 14, 8), kit.pick(10, 7, 4)), horn, tint=0.6)
    small_eyes(kit, [((side * 0.335, -1.58, 1.34), (side, -0.7, 0.15)) for side in (-1, 1)], 1.25)
    for side in (-1, 1):
        ear(kit, (side * 0.32, -1.34, 1.8), (0.24, 0.12, 0.36), wool, "#c79a80", (0, side * 26, side * 10), True)
        if kit.detail != "low":
            kit.add(kit.ball((0.09, 0.05, 0.07), 12), plain("#4a3036", 0.6), at=nostrils[side > 0], turn=(0, 0, side * 24), density=0.6)
        for y in (-0.5, 1.2):
            kit.add(kit.tube([(side * 0.34, y, 1.3), (side * 0.46, y, 0.85), (side * 0.52, y, 0.4), (side * 0.52, y, 0.0)], [0.24, 0.27, 0.26, 0.29], kit.pick(24, 16, 9), 6), dark, tint=0.5)
            for k in (-1, 0, 1) if kit.detail != "low" else ():
                kit.add(nub(kit, (0.17, 0.12, 0.17), 14), plain("#cdb99a", 0.5), at=(side * 0.52 + k * 0.16, y - 0.25 + 0.05 * abs(k), 0.09), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.tube(mouth, [0.014, 0.014], 6, 12), plain("#4a3036", 0.7), density=0.6)
    kit.add(kit.tube([(0, 1.86, 1.6), (0, 2.04, 1.3), (0, 2.02, 0.95)], [0.09, 0.06, 0.05], 12, 8), wool, tint=0.5)
    kit.add(nub(kit, (0.2, 0.18, 0.36), 14), dark, at=(0, 2.02, 0.8), tint=0.4)

"""A rectangular straw bale, tied with two lengths of blue twine."""

import random

from mathutils import Vector

from kit import plain
from plants import straw, wisps

W, D, H = 1.54, 1.14, 1.06


def build(kit):
    shuffle = random.Random(6)
    # Flakes of straw pressed together side by side, pinched where the twine holds them.
    count = 9
    wide = W / count
    for i in range(count):
        x = -W / 2 + (i + 0.5) * wide
        tight = 0.04 if i in (2, 6) else 0.0
        size = (wide + 0.03, D - tight + shuffle.uniform(-0.03, 0.02), H - tight + shuffle.uniform(-0.03, 0.02))
        kit.add(kit.box(size, 0.05, 3, bend=0.014), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), at=(x, 0, H / 2 + 0.005), grain=1, tint=0.25 + 0.5 * shuffle.random())
    for i in (2, 6):
        x = -W / 2 + (i + 0.5) * wide
        y, z = D / 2 - 0.004, H + 0.0
        path = [(x, -y, 0.06), (x, -y, z / 2), (x, -y, z - 0.07), (x, -y + 0.06, z - 0.004), (x, 0, z), (x, y - 0.06, z - 0.004), (x, y, z - 0.07), (x, y, z / 2), (x, y, 0.06)]
        kit.add(kit.tube(path, [0.017, 0.017], segments=8, along=40), plain("sky", 0.7), density=0.8, tint=0.4)
    spots = []
    for _ in range(kit.pick(110, 45, 14)):
        u, v = shuffle.uniform(-0.48, 0.48), shuffle.uniform(-0.45, 0.45)
        side = shuffle.randrange(5)
        spots.append([
            ((u * W, v * D, H - 0.01), (0, 0, 1)),
            ((u * W, -D / 2 + 0.01, H / 2 + v * H), (0, -1, 0)),
            ((u * W, D / 2 - 0.01, H / 2 + v * H), (0, 1, 0)),
            ((W / 2 - 0.005, u * D, H / 2 + v * H), (1, 0, 0)),
            ((-W / 2 + 0.005, u * D, H / 2 + v * H), (-1, 0, 0)),
        ][side])
    wisps(kit, shuffle, [(Vector(a), b) for a, b in spots], 0.1, 0.0065)

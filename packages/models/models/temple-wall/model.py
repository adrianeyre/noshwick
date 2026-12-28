"""A stretch of temple: a wall with painted pictures behind a row of papyrus columns that hold up a roof beam."""

from egypt import BLUE, GOLD, GREEN, RED, cavetto, column, frieze, sandstone, sign
from kit import paint
from shop import HERE, put, spot


def build(kit):
    stone, pale = sandstone(), sandstone("#f0dcb0", "#dcc08a")
    put(kit, HERE, kit.box((8.0, 2.1, 0.24), 0.04, 2), stone, (0, 0, 0.12), tint=0.4)
    put(kit, HERE, kit.box((8.0, 0.7, 3.7), 0.04, 2), pale, (0, 0.62, 2.05), tint=0.5)
    frieze(kit, spot((0, 0.262, 0.56)), 7.9, 0.42, size=0.3)
    frieze(kit, spot((0, 0.262, 3.5)), 7.9, 0.3, (GREEN, GOLD, RED, GOLD), 0.26)
    kinds = ("bird", "lotus", "sun", "papyrus", "eye", "water", "sun", "bird")
    for i, x in enumerate((-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5)):
        sign(kit, spot((x, 0.262, 2.5)), kinds[i], 0.74)
        sign(kit, spot((x, 0.262, 1.4)), kinds[(i + 3) % 8], 0.74)
    for x in (-3, -1, 1, 3):
        column(kit, spot((x, -0.42, 0.24)), 0.3, 3.5, (BLUE, RED, GREEN) if x in (-3, 1) else (RED, GREEN, BLUE))
    put(kit, HERE, kit.box((8.0, 1.75, 0.4), 0.04, 2), stone, (0, 0.05, 3.94), tint=0.5)
    cavetto(kit, spot((0, 0.05, 4.14)), 7.9, 1.66, 0.42, 0.16)

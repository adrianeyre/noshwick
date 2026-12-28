"""A temple gateway: two sloping towers with painted walls and flags, and a doorway between them under a winged sun."""

import math

from egypt import BLUE, GOLD, GREEN, RED, banding, battered, cavetto, disc, frieze, gold, sandstone, sign
from kit import paint, plain, wood
from shop import HERE, put, spot


def build(kit):
    stone = sandstone()
    wide, deep, high, lean = 2.08, 1.95, 4.35, 0.062
    for side in (-1, 1):
        x = side * 1.68
        battered(kit, spot((x, 0, 0)), wide, deep, high, lean, stone, 0.06)
        cavetto(kit, spot((x, 0, high)), wide - 2 * lean * high, deep - 2 * lean * high, 0.42, 0.2)
        for y in (-1, 1):
            tilt = math.degrees(math.atan(lean))
            face = spot((x, 0, 0), (0, 0, 0 if y < 0 else 180))
            at = lambda z: face @ spot((0, -(deep / 2 - lean * z) - 0.008, z), (-tilt, 0, 0))
            frieze(kit, at(0.34), wide - 0.12, 0.36)
            frieze(kit, at(3.95), wide - 0.58, 0.24, (GREEN, GOLD, RED, GOLD))
            # From far away only the front has its pictures, because there are no triangles left for both.
            for z, kinds in ((3.2, ("sun", "eye")), (2.3, ("bird", "papyrus")), (1.3, ("lotus", "water"))) if kit.detail != "low" or y < 0 else ():
                for k, kind in enumerate(kinds):
                    sign(kit, at(z) @ spot(((k - 0.5) * (0.86 - 0.02 * z), 0, 0)), kind, 0.62)
            if kit.detail != "low":
                for z in (0.78, 1.82, 2.78, 3.66):
                    put(kit, at(z), kit.box((wide - 0.14 - 0.12 * z, 0.03, 0.05), 0.008, 1), paint(RED, 0.65), tint=0.5)
        # Flag poles stand in front, with long pennants.
        for dx in (-0.62, 0.62):
            px, py = x + dx, -deep / 2 - 0.05
            put(kit, HERE, kit.tube([(px, py, 0.0), (px, py + 0.12, 5.35)], [0.05, 0.036], 10, 1), wood("dark oak"), tint=0.5)
            put(kit, spot((px, py + 0.12, 5.36)), kit.ball((0.13, 0.13, 0.13), 12), gold(), tint=0.6)
            flag = [(0.0, -0.05), (0.72, -0.13), (0.5, -0.24), (0.74, -0.36), (0.0, -0.4)]
            put(kit, spot((px + 0.02, py + 0.11, 5.3), (0, 0, -8)), kit.plate(flag, 0.025, 0.006, 1), plain(RED if dx * side > 0 else BLUE, 0.85), tint=0.5)
    # The doorway.
    door, tall = 1.5, 3.1
    for side in (-1, 1):
        put(kit, HERE, kit.box((0.42, 1.5, tall), 0.04, 2), stone, (side * (door / 2 + 0.1), 0, tall / 2), tint=0.55)
        for y in (-1, 1):
            for i, kind in enumerate(("papyrus", "sun", "lotus", "bird"))if kit.detail != "low" else ():
                sign(kit, spot((side * (door / 2 + 0.1), y * 0.757, 0.62 + 0.6 * i), (0, 0, 0 if y < 0 else 180)), kind, 0.36)
    put(kit, HERE, kit.box((door + 0.62, 1.5, 0.62), 0.04, 2), stone, (0, 0, tall + 0.3), tint=0.5)
    cavetto(kit, spot((0, 0, tall + 0.6)), door + 0.5, 1.42, 0.34, 0.1)
    # The winged sun over the door.
    for y in (-1, 1):
        b = spot((0, y * 0.765, tall + 0.32), (0, 0, 0 if y < 0 else 180))
        disc(kit, b, 0, 0, 0.17, gold(), 0.07)
        disc(kit, b, 0, 0, 0.11, paint(RED, 0.4), 0.09)
        for side in (-1, 1):
            for i, colour in enumerate((BLUE, GREEN, GOLD)):
                wing = [(side * 0.17, 0.13 - 0.09 * i), (side * (0.98 - 0.16 * i), 0.17 - 0.1 * i), (side * (0.92 - 0.16 * i), 0.07 - 0.1 * i), (side * 0.17, 0.05 - 0.09 * i)]
                put(kit, b, kit.plate(wing if side > 0 else wing[::-1], 0.035, 0.008, 1), paint(colour, 0.6), tint=0.5)
    # Doors of cedar stand open.
    for side in (-1, 1):
        put(kit, spot((side * 0.62, 0.45, 1.5), (0, 0, side * -72)), kit.box((0.62, 0.07, 2.9), 0.02, 2), wood("#a8683c"), tint=0.5)
    put(kit, HERE, kit.box((door, 1.5, 0.08), 0.02, 2), stone, (0, 0, 0.04), tint=0.4)

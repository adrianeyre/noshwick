"""A great seated statue of a pharaoh in painted stone, hands on his knees, on a throne."""

import math

from egypt import BLUE, GOLD, GREEN, RED, figure_face, frieze, gold, sandstone, sign
from kit import paint
from shop import HERE, put, spot


def build(kit):
    stone, skin = sandstone("#e8c892", "#cda063"), sandstone("#d99a62", "#bd7c48")
    linen = sandstone("#f3e6c8", "#dcc79c")
    put(kit, HERE, kit.box((2.5, 3.5, 0.42), 0.05, 3), stone, (0, 0, 0.21), tint=0.4)
    frieze(kit, spot((0, -1.76, 0.22)), 2.3, 0.26)
    for side in (-1, 1):
        frieze(kit, spot((side * 1.26, 0, 0.22), (0, 0, 90 * side)), 3.2, 0.26)
    # The throne has a low back.
    put(kit, HERE, kit.box((1.86, 1.75, 1.4), 0.05, 3), stone, (0, 0.72, 1.12), tint=0.5)
    put(kit, HERE, kit.box((1.86, 0.4, 2.3), 0.05, 3), stone, (0, 1.42, 1.56), tint=0.55)
    for side in (-1, 1):
        for z, kind in ((1.1, "lotus"),):
            b = spot((side * 0.935, 0.62, z), (0, 0, 90 * side))
            put(kit, b, kit.box((1.3, 0.03, 0.96), 0.01, 1), paint("cream", 0.7), tint=0.5)
            for dx, k in ((-0.34, "papyrus"), (0.34, "lotus")):
                sign(kit, b @ spot((dx, -0.02, 0)), k, 0.66)
    # Legs, feet and a pleated kilt.
    for side in (-1, 1):
        x = side * 0.36
        kit.add(kit.tube([(x, -0.55, 1.98), (x, -0.86, 1.86), (x, -0.9, 1.4), (x, -0.86, 0.7), (x, -0.84, 0.5)], [0.3, 0.31, 0.29, 0.25, 0.19, 0.18], 22, 18), skin, tint=0.5)
        foot = kit.ball((0.42, 0.98, 0.42), 24)
        for v in foot.vertices:
            v.co.z = max(-0.02, v.co.z)
        kit.add(foot, skin, at=(x, -1.14, 0.44), tint=0.55)
        kit.add(kit.box((0.46, 1.04, 0.06), 0.02, 2), gold(), at=(x, -1.14, 0.44), tint=0.5)
        # Arms lie along the thighs.
        shoulder = side * 0.86
        kit.add(kit.tube([(shoulder, 0.5, 3.1), (side * 0.95, 0.42, 2.7), (side * 0.9, 0.24, 2.3), (side * 0.62, -0.34, 2.2)], [0.25, 0.21, 0.18, 0.16], 20, 14), skin, tint=0.5)
        kit.add(kit.box((0.34, 0.46, 0.14), 0.06, 4), skin, at=(side * 0.42, -0.6, 2.19), turn=(8, 0, 0), tint=0.55)
        if kit.detail != "low":
            for i in range(4):
                kit.add(kit.box((0.07, 0.24, 0.1), 0.03, 2), skin, at=(side * 0.42 + (i - 1.5) * 0.082, -0.86, 2.14), turn=(18, 0, 0), tint=0.6)
        for p, r in (((side * 0.945, 0.42, 2.72), 0.235), ((side * 0.72, -0.12, 2.24), 0.19)):
            way = spot(p, (10, side * -8, 0) if r > 0.2 else (72, 0, side * 28))
            put(kit, way, kit.lathe([(r - 0.05, -0.07), (r, -0.07), (r, 0.07), (r - 0.05, 0.07)], 26, sharp=50), gold(), tint=0.6)
    kilt = kit.blob([((0, 0.3, 1.98), (1.24, 1.0, 0.62)), ((-0.34, -0.3, 1.98), (0.72, 1.2, 0.66)), ((0.34, -0.3, 1.98), (0.72, 1.2, 0.66)), ((0, -0.45, 1.95), (0.5, 0.9, 0.5))], 0.045, 8, kit.pick(2600, 900, 220))
    kit.add(kilt, linen, tint=0.6, grain=0)
    kit.add(kit.box((0.4, 0.1, 0.72), 0.03, 2), paint(BLUE, 0.6), at=(0, -0.93, 1.66), turn=(-3, 0, 0), tint=0.5)
    for i in range(4) if kit.detail != "low" else ():
        kit.add(kit.box((0.36, 0.05, 0.06), 0.015, 1), gold() if i % 2 else paint(RED, 0.5), at=(0, -0.985 + 0.004 * i, 1.4 + 0.16 * i), density=0.8)
    # Chest, belt and a broad collar of beads.
    chest = [((0, 0.5, 2.96), (1.36, 0.78, 0.94)), ((0, 0.5, 2.5), (0.98, 0.72, 0.8)), ((-0.6, 0.52, 3.14), (0.56, 0.6, 0.5)), ((0.6, 0.52, 3.14), (0.56, 0.6, 0.5)), ((0, 0.46, 3.42), (0.5, 0.5, 0.5))]
    kit.add(kit.blob(chest, 0.04, 10, kit.pick(2600, 900, 220)), skin, tint=0.5)
    kit.add(kit.lathe([(0.4, -0.08), (0.53, -0.08), (0.53, 0.08), (0.4, 0.08)], 34, sharp=50), gold(), at=(0, 0.48, 2.24), scale=(1, 0.8, 1), tint=0.6)
    for i, (r, colour) in enumerate(((0.36, GOLD), (0.46, BLUE), (0.56, RED), (0.66, GREEN), (0.75, GOLD))):
        ring = kit.ring(r, 0.095, 40, 8)
        kit.add(ring, gold() if colour == GOLD else paint(colour, 0.5), at=(0, 0.44 - 0.012 * i, 3.38 - 0.052 * i), turn=(16, 0, 0), scale=(1, 0.8, 0.5), tint=0.5)
    face = spot((0, 0.4, 3.62))
    figure_face(kit, face, 0.98, skin)
    # The false beard of a king.
    put(kit, face, kit.tube([(0, -0.34, 0.03), (0, -0.4, -0.16), (0, -0.46, -0.32)], [0.075, 0.085, 0.09], 14, 6), paint(BLUE, 0.4), tint=0.5)

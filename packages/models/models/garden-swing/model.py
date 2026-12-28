"""A garden swing seat for two, with cushions and a striped canopy."""

import math

from bedroom import bands, cushion, dots, sheet
from kit import metal, plain, wood
from shop import put, spot, stock


def build(kit):
    oak, dark, steel = wood("oak"), wood("dark oak"), metal("#c4ccd2", 0.34, 0.5)
    # Two frames that lean together, joined at the top.
    for x in (-1.58, 1.58):
        for y in (-1, 1):
            kit.add(kit.tube([(x, y * 1.02, 0.03), (x, y * 0.13, 2.62)], [0.075, 0.068], 14, 1), oak, tint=0.5)
            kit.add(kit.rod(0.11, 0.06, 20, 0.015), dark, at=(x, y * 1.02, 0.03))
        kit.add(kit.box((0.09, 1.36, 0.1), 0.02), dark, at=(x, 0, 0.72))
    kit.add(kit.rod(0.085, 3.4, 20, 0.02), oak, at=(0, 0, 2.6), turn=(0, 90, 0))
    # The canopy sags a little between its ends and has a scalloped edge.
    red, trim = bands("barn red", "cream", 0.44, 0.5, 0), plain("cream", 0.85)
    long, half = 3.5, 0.98

    def top(u, v):
        x = (u - 0.5) * long
        y = (v - 0.5) * 2 * half
        return (x, y, 2.92 - 0.38 * (abs(y) / half) ** 1.5 - 0.035 * math.sin(math.pi * u))

    kit.add(sheet(kit, top, 0.05, 20, 22), red, tint=0.6)
    each = long / 16
    for side in (-1, 1):
        for i in range(16):
            steps = kit.pick(8, 5, 3)
            outline = [(-each / 2, 0.02), (each / 2, 0.02)] + [(each / 2 * math.cos(math.pi * k / steps), -0.1 - 0.09 * math.sin(math.pi * k / steps)) for k in range(steps + 1)]
            # Each scallop has one of the canopy's two colours.
            kit.add(kit.plate(outline, 0.035, 0.008, 1), plain("barn red", 0.85) if i % 2 else trim, at=(-long / 2 + each * (i + 0.5), side * (half - 0.005), 2.535), tint=0.6)
    for x in (-1.7, 1.7):
        kit.add(kit.tube([(x, -0.95, 2.52), (x, -0.5, 2.74), (x, 0, 2.86), (x, 0.5, 2.74), (x, 0.95, 2.52)], [0.034, 0.034], 10, 10), oak)
        kit.add(kit.rod(0.035, 0.34, 12, 0.01), oak, at=(x * 0.98, 0, 2.74))
    # The seat hangs on four ropes.
    for x in (-1.24, 1.24):
        for y, foot in ((-0.42, 0.86), (0.44, 1.26)):
            kit.add(kit.tube([(x, y * 0.12, 2.56), (x, y, foot)], [0.024, 0.024], 8, 1), plain("#e2c48d", 0.9, 26.0, 0.004), density=0.7)
            kit.add(kit.ring(0.05, 0.016, 18, 8), steel, at=(x, y * 0.12, 2.52), turn=(90, 0, 0))
        kit.add(kit.box((0.09, 1.0, 0.09), 0.02), dark, at=(x, -0.02, 0.72))
        kit.add(kit.box((0.09, 0.95, 0.07), 0.024), oak, at=(x, -0.03, 1.06), turn=(4, 0, 0))
        kit.add(kit.box((0.08, 0.08, 0.36), 0.018), oak, at=(x, -0.42, 0.89))
    for i in range(5):
        kit.add(kit.box((2.52, 0.16, 0.045), 0.014), oak, at=(0, -0.41 + 0.19 * i, 0.77))
    back = spot((0, 0.44, 0.78), (-14, 0, 0))
    for i in range(4):
        put(kit, back, kit.box((2.46, 0.045, 0.14), 0.014), oak, (0, 0, 0.1 + 0.18 * i))
    for x in (-1.16, 0, 1.16):
        put(kit, back, kit.box((0.09, 0.05, 0.78), 0.016), dark, (x, 0.04, 0.36))
    pad = plain("duck egg", 0.85, 16.0, 0.003)
    for x in (-0.58, 0.58):
        kit.add(cushion(kit, (1.14, 0.92, 0.2), 18, 0.02, 0.25), pad, at=(x, -0.05, 0.88), tint=0.6)
        put(kit, back, cushion(kit, (1.12, 0.62, 0.2), 18, 0.02, 0.25), pad, (x, -0.12, 0.46), (90, 0, 0), tint=0.6)
    for x, turn, look in ((-0.88, 14, dots("sunshine", "cream")), (0.9, -12, dots("blossom", "cream"))):
        put(kit, spot((x, 0.14, 1.2), (72, 0, turn)), cushion(kit, (0.5, 0.5, 0.2), 16, 0.06), look, tint=0.6)

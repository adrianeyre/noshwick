"""A yellow ride-on mower, with a cutting deck under it and a grass box behind."""

import math

from city import lamp, wheels
from kit import metal, paint, plain, rubber
from shop import put, spot


def build(kit):
    yellow, red, dark, steel = paint("sunshine", 0.26, edges=0.4), paint("barn red", 0.28, edges=0.5), plain("charcoal", 0.6), metal("#c4ccd2", 0.34, 0.5)
    wheels(kit, 0.34, 0.26, [(x * 0.62, -1.02) for x in (-1, 1)], "cream", "barn red")
    wheels(kit, 0.52, 0.36, [(x * 0.72, 0.52) for x in (-1, 1)], "cream", "barn red")
    # The frame and the cutting deck, which is wider than the bonnet.
    kit.add(kit.box((0.66, 2.3, 0.2), 0.04), dark, at=(0, -0.18, 0.5))
    kit.add(kit.rod(0.06, 1.2, 14, 0.01), dark, at=(0, -1.02, 0.34), turn=(0, 90, 0))
    kit.add(kit.rod(0.08, 1.3, 14, 0.01), dark, at=(0, 0.52, 0.52), turn=(0, 90, 0))
    kit.add(kit.blob([((x, -0.3, 0.3), (0.9, 0.86, 0.32)) for x in (-0.46, 0, 0.46)], 0.035, 8, kit.pick(2400, 800, 240)), red, tint=0.6)
    kit.add(kit.box((1.56, 0.66, 0.08), 0.035), dark, at=(0, -0.3, 0.15))
    # The bonnet, with a grille and two lamps.
    hood = [((x, -1.12 + 0.1 * i, 0.88 + 0.006 * i), (0.72, 0.62, 0.7)) for i in range(7) for x in (-0.1, 0.1)]
    kit.add(kit.blob(hood, 0.035, 9, kit.pick(3000, 1000, 300)), yellow, tint=0.6)
    grille = spot((0, -1.42, 0.8), (6, 0, 0))
    put(kit, grille, kit.box((0.56, 0.08, 0.34), 0.06, 4), dark, tint=0.5)
    if kit.detail != "low":
        for i in range(5):
            put(kit, grille, kit.box((0.48, 0.03, 0.024), 0.008, 1), steel, (0, -0.042, -0.11 + 0.055 * i), tint=0.6)
    for x in (-1, 1):
        lamp(kit, (x * 0.24, -1.385, 1.06), 0.1, turn=(80, 0, x * 14))
        for i in range(3):
            kit.add(kit.box((0.02, 0.2, 0.03), 0.008, 1), dark, at=(x * 0.462, -0.82, 0.82 + 0.08 * i), turn=(0, 0, 0))
    kit.add(kit.box((0.78, 0.12, 0.13), 0.04), steel, at=(0, -1.38, 0.5))
    # The dashboard and the steering wheel.
    kit.add(kit.box((0.74, 0.24, 0.44), 0.07, 4), dark, at=(0, -0.26, 1.03), turn=(-14, 0, 0))
    wheel = spot((0, 0.02, 1.42), (-32, 0, 0))
    kit.add(kit.tube([(0, -0.24, 1.08), (0, 0.02, 1.42)], [0.035, 0.035], 12, 1), steel)
    put(kit, wheel, kit.ring(0.245, 0.034, 40, 12), rubber(), tint=0.5)
    put(kit, wheel, kit.lathe([(0.0, -0.03), (0.075, -0.02), (0.075, 0.02), (0.05, 0.035), (0.0, 0.04)], 20, sharp=50), yellow, tint=0.6)
    for a in (90, 210, 330):
        put(kit, wheel, kit.rod(0.02, 0.2, 10, 0.004), steel, (0.14 * math.cos(math.radians(a)), 0.14 * math.sin(math.radians(a)), 0), (0, 90, a))
    # The footplates, the wings over the back wheels and the seat.
    for x in (-1, 1):
        kit.add(kit.box((0.4, 0.74, 0.06), 0.022), dark, at=(x * 0.5, -0.12, 0.62))
        steps = kit.pick(16, 9, 6)
        arc = [(0.62 * math.cos(math.pi * (0.1 + 0.8 * i / steps)), 0.62 * math.sin(math.pi * (0.1 + 0.8 * i / steps))) for i in range(steps + 1)]
        arc += [(r * 0.87, z * 0.87) for r, z in reversed(arc)]
        kit.add(kit.plate(arc, 0.46, 0.02, 2), yellow, at=(x * 0.73, 0.52, 0.53), turn=(0, 0, 90), tint=0.6)
    kit.add(kit.box((1.0, 0.8, 0.34), 0.07, 4), yellow, at=(0, 0.52, 0.8), tint=0.55)
    leather = plain("#7a4a36", 0.6, 14.0, 0.003)
    kit.add(kit.blob([((x, y, 1.08), (0.36, 0.36, 0.2)) for x in (-0.17, 0.0, 0.17) for y in (0.34, 0.5, 0.64)], 0.022, 6, kit.pick(1000, 340, 110)), leather, tint=0.6)
    kit.add(kit.blob([((x, 0.78 + 0.05 * k, 1.2 + 0.14 * k), (0.34, 0.2, 0.3)) for x in (-0.17, 0.0, 0.17) for k in range(4)], 0.022, 6, kit.pick(1100, 360, 120)), leather, tint=0.6)
    for x in (-1, 1):
        kit.add(kit.tube([(x * 0.36, 0.72, 1.12), (x * 0.4, 0.62, 1.32), (x * 0.4, 0.32, 1.33)], [0.045, 0.05, 0.05], 12, 8), dark)
    # The grass box, full to its lid.
    kit.add(kit.box((1.3, 0.66, 0.84), 0.12, 4), paint("leaf", 0.35), at=(0, 1.24, 0.86), tint=0.5)
    kit.add(kit.box((1.36, 0.72, 0.12), 0.05, 3), paint("cream", 0.35), at=(0, 1.24, 1.3), tint=0.6)
    kit.add(kit.tube([(-0.2, 1.24, 1.35), (-0.17, 1.24, 1.44), (0.17, 1.24, 1.44), (0.2, 1.24, 1.35)], [0.026, 0.026], 10, 10), dark)
    for x in (-0.36, 0, 0.36):
        kit.add(kit.box((0.08, 0.03, 0.56), 0.012, 2), paint("cream", 0.35), at=(x, 1.575, 0.84), tint=0.6)
    # A roll bar with a sunshade.
    for x in (-1, 1):
        kit.add(kit.tube([(x * 0.6, 0.93, 0.8), (x * 0.6, 0.96, 1.6), (x * 0.58, 0.9, 2.05)], [0.04, 0.038], 12, 6), steel)
    kit.add(kit.box((1.42, 1.3, 0.09), 0.044, 4), red, at=(0, 0.5, 2.1), turn=(-3, 0, 0), tint=0.6)

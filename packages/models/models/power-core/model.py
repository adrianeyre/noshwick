"""The factory's power core: a glass cylinder of light held between cogged rings, with pipes and a walkway."""

import math

from harbour import railing
from kit import material, metal, paint
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, bolts, cog, glow, hazard, screen, shell, steel, vents
from shop import HERE, put, spot, stock


@material
def energy(n, colour="#7fd3cf", light="#f2fffa"):
    """Slow swirls of pale light."""
    at = n.attribute("local", vector=True)
    swirl = n.noise(n.stretch(at, (0.7, 2.4, 2.4)), 1.7, 3.0, 1.6)
    bands = n.math("PINGPONG", n.math("MULTIPLY", swirl, 5.0), 1.0)
    shade = n.mix(n.smooth(bands, 0.3, 0.85), colour, light)
    return n.finish(shade, 0.08, edges=0, creases=0.1)


def build(kit):
    white, dark, teal = shell(WHITE), shell(DARK), shell(TEAL)
    r = 2.7
    put(kit, HERE, kit.lathe([(0.0, 0.0), (r - 0.05, 0.0), (r, 0.05), (r, 0.3), (r - 0.06, 0.36), (0.0, 0.36)], 72, sharp=45), dark, tint=0.4)
    count = 12
    for i in range(count):
        a = 360 / count * i
        if i % 3:
            hazard(kit, spot((0, 0, 0.18), (0, 0, a)) @ spot((0, -r + 0.03, 0)), 0.9, 0.18, 0.06)
    put(kit, HERE, kit.lathe([(0.0, 0.34), (1.9, 0.34), (1.92, 0.4), (1.7, 0.92), (1.44, 1.06), (0.0, 1.06)], 64, sharp=45), white, tint=0.5)
    if kit.detail != "low":
        put(kit, HERE, kit.lathe([(1.86, 0.48), (1.95, 0.5), (1.9, 0.64), (1.8, 0.66)], 64, sharp=50), teal, tint=0.5)
    # The glass and the light inside it.
    put(kit, HERE, kit.lathe([(0.0, 1.0), (1.14, 1.0), (1.2, 1.5), (1.24, 2.5), (1.2, 3.5), (1.14, 4.0), (0.0, 4.0)], 56, sharp=60), energy(), tint=0.6, density=1.1, grain=2)
    for z in (1.12, 2.5, 3.86):
        put(kit, HERE, kit.lathe([(1.14, z - 0.13), (1.36, z - 0.13), (1.4, z - 0.09), (1.4, z + 0.09), (1.36, z + 0.13), (1.14, z + 0.13)], 60, sharp=45), steel() if z != 2.5 else shell(YELLOW), tint=0.55)
    pillars = kit.pick(6, 6, 6)
    for i in range(pillars):
        a = 2 * math.pi * (i + 0.5) / pillars
        x, y = 1.44 * math.cos(a), 1.44 * math.sin(a)
        put(kit, HERE, kit.tube([(x, y, 0.8), (x, y, 4.2)], [0.11, 0.11], kit.pick(16, 12, 6), 1), dark, tint=0.5)
        for z in (1.12, 2.5, 3.86) if kit.detail != "low" else ():
            put(kit, spot((x, y, z)), kit.lathe([(0.0, -0.17), (0.17, -0.17), (0.19, -0.13), (0.19, 0.13), (0.17, 0.17), (0.0, 0.17)], 20, sharp=50), shell(RED), tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 3.94), (1.5, 3.94), (1.66, 4.06), (1.66, 4.34), (1.4, 4.6), (0.8, 4.82), (0.0, 4.86)], 60, sharp=50), white, tint=0.55)
    put(kit, HERE, kit.lathe([(1.62, 4.1), (1.71, 4.12), (1.71, 4.26), (1.62, 4.28)], 60, sharp=50), teal, tint=0.5)
    cog(kit, spot((0, 0, 4.8)), 0.72, 0.18, metal("#e0a63e", 0.3, 0.75), 12)
    put(kit, spot((0, 0, 5.02)), kit.lathe([(0.0, 0.3), (0.1, 0.28), (0.16, 0.18), (0.16, 0.0), (0.0, 0.0)], 26, sharp=60), glow("#f5b13a", 0.15), tint=0.6)
    # Three fat pipes bend from the top to the floor, one behind and two at the sides, clear of the desk.
    for i in range(3):
        a = 2 * math.pi * i / 3 + math.pi / 2
        way = (math.cos(a), math.sin(a))
        line = [(way[0] * q, way[1] * q, z) for q, z in ((1.2, 4.3), (2.0, 4.42), (2.3, 4.0), (2.3, 2.2), (2.3, 0.3))]
        put(kit, HERE, kit.tube(line, [0.19, 0.19], kit.pick(20, 16, 10), kit.pick(34, 22, 8)), shell(BLUE), tint=0.5)
        for q, z in ((2.3, 0.46), (2.3, 2.2), (2.3, 3.6)) if kit.detail != "low" else ((2.3, 2.2),):
            put(kit, spot((way[0] * q, way[1] * q, z)), kit.lathe([(0.0, -0.09), (0.25, -0.09), (0.27, -0.05), (0.27, 0.05), (0.25, 0.09), (0.0, 0.09)], 26, sharp=50), steel(), tint=0.6)
    # A desk at the front to run it, and rails between the pipes.
    put(kit, spot((0, -2.02, 0.86), (0, 0, 0)), kit.box((1.3, 0.5, 1.0), 0.1, 4), teal, tint=0.5)
    screen(kit, spot((0, -2.2, 1.34), (-38, 0, 0)), 0.94, 0.34)
    if kit.detail != "low":
        for k, colour in enumerate((RED, YELLOW, "#8fcf6a", WHITE)):
            put(kit, spot((-0.33 + 0.22 * k, -2.275, 0.98), (90, 0, 0)), kit.lathe([(0.0, 0.05), (0.06, 0.045), (0.075, 0.0), (0.0, 0.0)], 20, sharp=60), shell(colour), tint=0.6)
    for angles in ((98, 118, 138, 158, 178, 198), (218, 236), (304, 322), (342, 362, 382, 402, 422, 442)):
        points = [(2.56 * math.cos(math.radians(a)), 2.56 * math.sin(math.radians(a)), 0.34) for a in angles]
        railing(kit, points, shell(YELLOW), 0.8, kit.pick(2, 2, 1), 0.03)

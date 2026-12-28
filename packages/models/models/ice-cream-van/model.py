"""An ice cream van in cream and blossom pink, with a hatch, a striped blind and a giant cone on its roof."""

from city import awning, wheels
from harbour import pane, shift
from kit import metal, paint, plain
from shop import HERE, put, spot
from shore import CREAM
from snow import nub


def cone(kit, base, size=1.0, scoops=("#f7c6cf", CREAM, "#a9713f")):
    wafer = plain("#dca256", 0.8, 16.0, 0.02)
    put(kit, base, kit.lathe([(0.0, 0.0), (0.05 * size, 0.0), (0.27 * size, 0.72 * size), (0.3 * size, 0.74 * size), (0.3 * size, 0.82 * size), (0.0, 0.82 * size)], 30, sharp=50), wafer, tint=0.5)
    for i, (x, z, colour) in enumerate(((-0.13, 0.94, scoops[0]), (0.14, 0.95, scoops[1]), (0.0, 1.16, scoops[2]))):
        put(kit, base, kit.ball((0.44 * size, 0.44 * size, 0.42 * size), kit.pick(24, 16, 9)), plain(colour, 0.5, 14.0, 0.012), (x * size, 0, z * size), tint=0.6)
    put(kit, base, nub(kit, (0.12 * size,) * 3, 14), paint("#d9343f", 0.2, edges=0), (0, 0, 1.4 * size), tint=0.6)
    put(kit, base @ spot((0.12 * size, 0.05 * size, 1.34 * size), (0, 28, 0)), kit.rod(0.035 * size, 0.42 * size, 12, 0.006), plain("#a9713f", 0.7), tint=0.6)


def build(kit):
    cream, pink = paint(CREAM, 0.3, edges=0), paint("#f2a0b0", 0.3, edges=0)
    # The front is at -y. The body is one side view.
    put(kit, HERE, cabin_block(kit, [(-2.3, 0.42), (2.35, 0.42), (2.35, 2.52), (2.2, 2.66), (-1.1, 2.66), (-1.3, 2.56), (-1.78, 1.62), (-2.24, 1.42), (-2.36, 1.2)], 2.06), cream, tint=0.55)
    put(kit, HERE, cabin_block(kit, [(-2.38, 0.4), (2.38, 0.4), (2.38, 1.12), (-2.3, 1.12), (-2.4, 0.96)], 2.12), pink, tint=0.5)
    put(kit, HERE, kit.box((2.14, 0.16, 0.2), 0.06, 3), metal("steel", 0.3), (0, -2.38, 0.5), tint=0.6)
    put(kit, HERE, kit.box((2.14, 0.14, 0.2), 0.06, 3), metal("steel", 0.3), (0, 2.38, 0.5), tint=0.6)
    wheels(kit, 0.4, 0.28, [(side * 0.92, y) for side in (-1, 1) for y in (-1.5, 1.45)], "steel", "blossom")
    glass = "#4d7a94"
    pane(kit, spot((0, -1.6, 2.06), (-27, 0, 0)), 1.7, 0.86, "charcoal", 0.05, 0.1, glass)
    for side in (-1, 1):
        turn = 90 * side
        pane(kit, spot((side * 1.03, -0.88, 1.98), (0, 0, turn)), 0.72, 0.7, "charcoal", 0.05, 0.1, glass)
        put(kit, spot((side * 0.76, -2.38, 0.98), (90, 0, 0)), kit.lathe([(0.0, 0.07), (0.13, 0.05), (0.17, 0.0), (0.17, -0.06), (0.0, -0.06)], 28, sharp=50), paint("#fff3c4", 0.15), tint=0.6)
        put(kit, HERE, kit.box((0.14, 0.1, 0.22), 0.03, 2), plain("charcoal", 0.6), (side * 1.12, -1.34, 1.72), tint=0.5)
        put(kit, HERE, kit.box((0.16, 0.06, 0.22), 0.02, 2), paint("#e5533f", 0.2), (side * 0.86, 2.37, 0.92), tint=0.6)
    for i in range(5 if kit.detail != "low" else 0):
        put(kit, HERE, kit.box((0.7, 0.03, 0.035), 0.01, 1), plain("charcoal", 0.6), (0, -2.395, 0.76 + 0.075 * i), tint=0.5)
    # The hatch is on the van's right, with a counter, a blind and pictures of what it sells.
    b = spot((1.03, 0.72, 0), (0, 0, 90))
    put(kit, b, kit.box((1.9, 0.05, 0.98), 0.02, 2), plain("#6d4a55", 0.8), (0, 0.0, 1.82), tint=0.2)
    for x, z, w, h in ((0, 1.3, 2.04, 0.09), (0, 2.34, 2.04, 0.09), (-0.98, 1.82, 0.09, 1.1), (0.98, 1.82, 0.09, 1.1)):
        put(kit, b, kit.box((w, 0.09, h), 0.02, 2), pink, (x, -0.02, z), tint=0.6)
    put(kit, b, kit.box((2.04, 0.26, 0.07), 0.025, 2), metal("steel", 0.3), (0, -0.11, 1.33), tint=0.6)
    for i, x in enumerate((-0.6, -0.2, 0.2, 0.6)):
        put(kit, b, kit.lathe([(0.0, 0.0), (0.12, 0.0), (0.14, 0.2), (0.0, 0.2)], 20, sharp=50), metal("steel", 0.3), (x, 0.0, 1.38), tint=0.5)
        put(kit, b, nub(kit, (0.25, 0.22, 0.2), 16), plain(("#f7c6cf", "#a9713f", "#f4e3a8", "#a7d3a4")[i], 0.6), (x, -0.01, 1.6), tint=0.6)
    awning(kit, 2.1, 0.36, 0.22, (1.05, 0.72, 2.48), "#f2a0b0", CREAM, 0.24, turn=90)
    b = spot((-1.045, 0.8, 1.74), (0, 0, -90))
    for i, (x, first) in enumerate(((-0.72, "#f7c6cf"), (0.0, "#f4e3a8"), (0.72, "#a7d3a4"))):
        put(kit, b, kit.plate([(-0.12, 0.0), (0.0, -0.42), (0.12, 0.0)], 0.03, 0.01, 1), plain("#dca256", 0.8), (x, 0, 0), tint=0.6)
        put(kit, b @ spot((x, 0, 0.1), (90, 0, 0)), kit.rod(0.17, 0.035, 24, 0.012), plain(first, 0.6), tint=0.6)
    put(kit, HERE, kit.box((1.5, 0.9, 0.07), 0.03, 2), pink, (0, 0.5, 2.68), tint=0.6)
    cone(kit, spot((0, 0.5, 2.66)), 1.1)
    shift(kit, x=-0.11)


def cabin_block(kit, side, wide):
    """The body from its side view, as (y, z) points."""
    data = kit.plate([(y, z) for y, z in side], wide, 0.09, 3)
    for v in data.vertices:
        v.co.x, v.co.y = -v.co.y, v.co.x
    return data

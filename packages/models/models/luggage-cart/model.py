"""A flat cart piled with cases and bags, as they are towed across an airport in a train."""

from airport import bag, case
from city import wheels
from kit import metal, paint, plain
from school import bar
from shop import put, spot


def build(kit):
    green, dark, chrome = paint("deep leaf", 0.35, edges=0.55), plain("charcoal", 0.6), metal("steel", 0.3, 0.9)
    put(kit, spot((0, 0.12, 0.5)), kit.box((1.74, 2.78, 0.16), 0.05, 3), green, tint=0.5)
    put(kit, spot((0, 0.12, 0.59)), kit.box((1.6, 2.64, 0.03), 0.01, 1), plain("#8b8691", 0.8, 50.0, 0.002), tint=0.5)
    put(kit, spot((0, 0.12, 0.38)), kit.box((0.9, 2.4, 0.14), 0.03, 2), dark, tint=0.4)
    wheels(kit, 0.28, 0.2, [(0.7, -0.8), (-0.7, -0.8), (0.7, 1.0), (-0.7, 1.0)], hub="sunshine", cap="cream")
    # The tow bar, and rails at both ends.
    bar(kit, [(0, -1.2, 0.4), (0, -1.5, 0.34)], 0.05, chrome)
    put(kit, spot((0, -1.52, 0.34)), kit.ring(0.075, 0.026, 24, 8), chrome, tint=0.6)
    for y in (-1.22, 1.46):
        for x in (-1, 1):
            bar(kit, [(x * 0.8, y, 0.5), (x * 0.8, y, 1.2)], 0.04, paint("sunshine", 0.35))
        for z in (0.88, 1.2):
            bar(kit, [(-0.8, y, z), (0.8, y, z)], 0.04, paint("sunshine", 0.35))
    for x in (-1, 1):
        for y in (-1.0, 0.12, 1.24):
            put(kit, spot((x * 0.872, y, 0.5)), kit.box((0.02, 0.34, 0.07), 0.008, 1), paint("sunshine" if y else "cream", 0.35), tint=0.6)
    # The luggage, in two layers.
    case(kit, spot((-0.1, -0.62, 0.605), (0, 0, 4)), "sky", (1.34, 0.96, 0.44))
    case(kit, spot((0.42, 0.62, 0.605), (0, 0, 90)), "barn red", (1.3, 0.72, 0.4), detailed=False)
    bag(kit, spot((-0.42, 0.62, 0.605), (0, 0, 86)), "sunshine", (1.2, 0.68, 0.56), "barn red")
    case(kit, spot((0.18, -0.58, 1.05), (0, 0, -9)), "pumpkin", (1.0, 0.74, 0.34), straps="cream")
    case(kit, spot((0.4, 0.66, 1.01), (0, 0, 84)), "cream", (0.94, 0.64, 0.32), detailed=False)
    bag(kit, spot((0.12, -0.55, 1.39), (0, 0, 14)), "leaf", (0.8, 0.44, 0.34), "cream", detailed=False)
    kit.add(kit.rod(0.27, 0.32, 40, 0.03), plain("blossom", 0.6), at=(-0.44, 0.7, 1.32), tint=0.6)
    kit.add(kit.rod(0.285, 0.09, 40, 0.02), plain("cream", 0.6), at=(-0.44, 0.7, 1.46), tint=0.6)

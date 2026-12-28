"""A blue lunch box with a rounded lid, steel clasps, a handle and a sun on its front."""

import math

from kit import metal, paint, plain


def build(kit):
    blue, pale, steel, dark = paint("sky", 0.34), paint("cream", 0.4), metal("steel", 0.28), plain("charcoal", 0.6)
    kit.add(kit.box((0.96, 0.54, 0.44), 0.07, 5), blue, at=(0, 0, 0.23), tint=0.5)
    # The lid is part of a barrel, to hold a flask.
    steps = kit.pick(18, 9, 5)
    curve = [(-0.27 * math.cos(math.pi * i / steps), 0.45 + 0.2 * math.sin(math.pi * i / steps) ** 0.8) for i in range(steps + 1)]
    lid = kit.plate(curve, 0.96, 0.03, 3)
    kit.add(lid, blue, turn=(0, 0, 90), tint=0.65, grain=1)
    kit.add(kit.box((0.985, 0.565, 0.035), 0.016, 2), steel, at=(0, 0, 0.45), tint=0.5)
    for x in (-0.3, 0.3):
        kit.add(kit.box((0.11, 0.03, 0.15), 0.013, 2), steel, at=(x, -0.283, 0.455), tint=0.6)
        kit.add(kit.box((0.075, 0.035, 0.035), 0.012, 2), dark, at=(x, -0.292, 0.41), density=0.6)
        kit.add(kit.rod(0.03, 0.12, 14, 0.008), steel, at=(x, 0.285, 0.45), turn=(0, 90, 0), tint=0.5)
        kit.add(kit.rod(0.04, 0.03, 18, 0.01), steel, at=(x * 0.62, 0, 0.655), tint=0.5)
        for y in (-0.19, 0.19):
            kit.add(kit.rod(0.035, 0.03, 14, 0.008), dark, at=(x * 1.2, y, 0.012), density=0.5)
    kit.add(kit.tube([(-0.186, 0, 0.65), (-0.18, 0, 0.745), (-0.09, 0, 0.78), (0.09, 0, 0.78), (0.18, 0, 0.745), (0.186, 0, 0.65)], [0.026, 0.026], segments=14, along=22), pale, tint=0.6)
    # The picture: a sun over two green hills.
    kit.add(kit.box((0.6, 0.02, 0.3), 0.009, 2), pale, at=(0, -0.267, 0.22), tint=0.7)
    kit.add(kit.rod(0.075, 0.022, 28, 0.006), paint("sunshine", 0.35), at=(0.0, -0.274, 0.26), turn=(90, 0, 0), tint=0.7)
    if kit.detail != "low":
        for i in range(9):
            a = math.radians(-22 + 28 * i)
            kit.add(kit.box((0.045, 0.02, 0.018), 0.006, 1), paint("sunshine", 0.35), at=(0.11 * math.cos(a), -0.274, 0.26 + 0.11 * math.sin(a)), turn=(0, -math.degrees(a), 0), tint=0.7, density=0.7)
    arc = lambda x, r, w: [(x - w, 0.085), *[(x - w * math.cos(math.pi * i / steps), 0.085 + r * math.sin(math.pi * i / steps)) for i in range(1, steps)], (x + w, 0.085)]
    kit.add(kit.plate(arc(-0.12, 0.12, 0.165), 0.028, 0.006, 1), paint("deep leaf", 0.4), at=(0, -0.272, 0), tint=0.6)
    kit.add(kit.plate(arc(0.13, 0.085, 0.155), 0.034, 0.006, 1), paint("leaf", 0.4), at=(0, -0.272, 0), tint=0.6)

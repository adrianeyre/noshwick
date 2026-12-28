"""An award: a lunch box that is charged with a golden bolt of lightning."""

import math

from awards import Group, TOP, bolt_line, everything, gold, place, plinth
from kit import metal, paint, plain


def build(kit):
    plinth(kit, "sunshine")
    group, shine = everything(kit), gold(0.16)
    blue, trim, dark = paint("sky", 0.26), paint("cream", 0.3), plain("charcoal", 0.6)
    steel = metal("steel", 0.24)
    box = Group(kit, place((0, 0.07, TOP - 0.004)))
    wide, deep, high = 0.74, 0.34, 0.5
    steps = kit.pick(9, 5, 2)

    def panel(w, h, r):
        line = []
        for cx, cz, start in ((w / 2 - r, h - r, 0), (-w / 2 + r, h - r, 90), (-w / 2 + r, r, 180), (w / 2 - r, r, 270)):
            line += [(cx + r * math.cos(math.radians(start + 90 * i / steps)), cz + r * math.sin(math.radians(start + 90 * i / steps))) for i in range(steps + 1)]
        return line

    lift = 0.04
    box.add(kit.plate(panel(wide, high, 0.11), deep, 0.03, 5), blue, at=(0, 0, lift), tint=0.5, density=1.2)
    # A steel seam round the middle, cream edges, and a raised panel on each side.
    box.add(kit.plate(panel(wide + 0.022, high + 0.022, 0.12), 0.034, 0.01, 3), steel, at=(0, 0, lift - 0.011), tint=0.6)
    for side in (-1, 1):
        box.add(kit.plate(panel(wide - 0.1, high - 0.1, 0.075), 0.026, 0.01, 3), trim, at=(0, side * (deep / 2), lift + 0.05), tint=0.6)
        box.add(kit.plate(panel(wide - 0.14, high - 0.14, 0.06), 0.026, 0.009, 3), paint("barn red", 0.24), at=(0, side * (deep / 2 + 0.008), lift + 0.07), tint=0.5)
        for y in (-0.1, 0.1):
            box.add(kit.rod(0.034, 0.05, 20, 0.012), dark, at=(side * 0.25, y, 0.024), tint=0.5, density=0.6)
        # Clasps on top.
        box.add(kit.box((0.09, 0.13, 0.03), 0.011, 3), steel, at=(side * 0.24, 0, lift + high + 0.008), tint=0.6)
        box.add(kit.rod(0.014, 0.1, 16), shine, at=(side * 0.24, -0.066, lift + high + 0.016), turn=(0, 90, 0), tint=0.6)
        box.add(kit.box((0.055, 0.06, 0.05), 0.014, 3), steel, at=(side * 0.135, 0, lift + high + 0.018), tint=0.5)
    top = lift + high
    box.add(kit.tube([(-0.135, 0, top + 0.03), (-0.13, 0, top + 0.12), (-0.07, 0, top + 0.15), (0.07, 0, top + 0.15), (0.13, 0, top + 0.12), (0.135, 0, top + 0.03)], [0.02, 0.022, 0.03, 0.03, 0.022, 0.02], segments=22, along=36), dark, tint=0.5)

    # The bolt bursts out of the front.
    flash = Group(kit, place((0.0, -0.165, TOP + 0.47), x=-6, y=8))
    line = bolt_line(0.92)
    flash.add(kit.plate([(x * 1.13, z * 1.07) for x, z in line], 0.05, 0.014, 4), trim, at=(0, 0.012, 0), tint=0.7)
    flash.add(kit.plate(line, 0.1, 0.022, 5), shine, at=(0, -0.012, 0), tint=0.7)
    # Sparks that crackle away from it.
    for x, z, size, turn in ((-0.42, 0.3, 0.2, 40), (0.43, 0.36, 0.17, -34), (0.44, -0.12, 0.15, -84), (-0.44, -0.08, 0.14, 88)):
        group.add(kit.plate(bolt_line(size), 0.034, 0.008, 3), shine, at=(x, -0.13, TOP + 0.47 + z), turn=(0, turn, 0), tint=0.8)
        group.add(kit.tube([(x * 0.8, 0.0, TOP + 0.47 + z * 0.8), (x * 0.9, -0.06, TOP + 0.47 + z * 0.92), (x, -0.13, TOP + 0.47 + z)], [0.007, 0.007], segments=8, along=6), steel, tint=0.5)

"""An award: a lighthouse that is being swallowed by a hole with a golden rim."""

import math

from awards import Group, TOP, everything, glaze, gold, place, plinth
from kit import paint, plain


def build(kit):
    plinth(kit, "sky")
    group, shine = everything(kit), gold()
    # The hole: a crust with crimps round it, and darkness inside.
    crust = [(0.385, TOP - 0.01), (0.392, TOP + 0.05), (0.37, TOP + 0.1), (0.335, TOP + 0.115), (0.3, TOP + 0.1), (0.28, TOP + 0.06), (0.26, TOP + 0.02), (0.0, TOP + 0.012)]
    group.add(kit.lathe([*crust[:5], crust[0]], 88, sharp=100), shine, tint=0.55)
    group.add(kit.lathe([*crust[4:], (0.0, TOP - 0.02), (0.3, TOP - 0.02), crust[4]], 88, sharp=70), plain("#12382d", 0.7), tint=0.4)
    count = kit.pick(26, 26, 16)
    crimps = [place((0.35 * math.cos(a), 0.35 * math.sin(a), TOP + 0.085), z=math.degrees(a) + 14) for a in [2 * math.pi * i / count for i in range(count)]]
    group.copies(kit.ball((0.13, 0.07, 0.085), 24), shine, crimps, tint=0.65)

    tower = Group(kit, place((0.0, 0.0, TOP - 0.02), x=6, y=13))
    red, white = paint("barn red", 0.28), glaze()
    foot, high = 0.225, 0.78
    wide = lambda z: foot - 0.085 * (z / high) ** 0.8
    bands = 5
    for band in range(bands):
        low, up = high * band / bands, high * (band + 1) / bands
        steps = kit.pick(5, 3, 1)
        side = [(wide(low + (up - low) * i / steps), low + (up - low) * i / steps) for i in range(steps + 1)]
        tower.add(kit.lathe([(0.0, up), *reversed(side), (0.0, low)], 64, sharp=60), white if band % 2 else red, tint=0.6)
    dark = paint("charcoal", 0.3)
    for turn, z in ((-14, 0.3), (24, 0.52), (-30, 0.66)):
        a = math.radians(turn - 90)
        r = wide(z)
        spot = place((r * math.cos(a), r * math.sin(a), z), z=turn)
        tower.add(kit.box((0.062, 0.03, 0.088), 0.014, 3), shine, matrix=spot, tint=0.6)
        tower.add(kit.box((0.04, 0.036, 0.064), 0.01, 2), dark, matrix=spot, tint=0.4)
    # The gallery, the lamp and its cap.
    tower.add(kit.lathe([(0.0, 0.0), (0.14, 0.0), (0.19, 0.03), (0.195, 0.05), (0.19, 0.06), (0.0, 0.06)], 56, sharp=50), dark, at=(0, 0, high - 0.005), tint=0.5)
    posts = kit.pick(14, 10, 6)
    tower.copies(kit.rod(0.0065, 0.09, 10), shine, [place((0.178 * math.cos(a), 0.178 * math.sin(a), high + 0.095)) for a in [2 * math.pi * i / posts for i in range(posts)]], tint=0.6)
    tower.add(kit.ring(0.178, 0.0095, 56, 10), shine, at=(0, 0, high + 0.142), tint=0.7)
    tower.add(kit.rod(0.098, 0.16, 48, 0.01), paint("#ffe08a", 0.12, edges=0.0), at=(0, 0, high + 0.13), tint=0.8)
    tower.copies(kit.box((0.014, 0.014, 0.16), 0.004, 1), dark, [place((0.1 * math.cos(a), 0.1 * math.sin(a), high + 0.13), z=math.degrees(a)) for a in [2 * math.pi * i / 8 for i in range(8)]], tint=0.5)
    cap = [(0.0, 0.17), (0.02, 0.165), (0.04, 0.13), (0.085, 0.07), (0.135, 0.022), (0.14, 0.006), (0.132, 0.0), (0.0, 0.0)]
    tower.add(kit.lathe(cap, 56, sharp=50), red, at=(0, 0, high + 0.21), tint=0.6)
    tower.add(kit.ball((0.05, 0.05, 0.05), 22), shine, at=(0, 0, high + 0.39), tint=0.7)

    # Bricks that have come loose and are on their way in.
    for x, y, z, turn in ((0.22, -0.2, 0.17, 30), (-0.24, -0.17, 0.2, -25), (-0.3, -0.04, 0.34, 60), (0.33, 0.0, 0.3, 10)):
        group.add(kit.box((0.075, 0.045, 0.045), 0.009, 2), red if x > 0 else white, at=(x, y, TOP + z), turn=(turn, turn * 0.6, turn), tint=0.5)

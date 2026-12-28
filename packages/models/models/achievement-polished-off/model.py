"""An award: a plate so clean that it sparkles, with a golden knife, fork and star."""

import math

from awards import Group, TOP, everything, glaze, gold, place, plinth, star, star_line
from kit import metal, paint


def fork(kit, group, look):
    steps = kit.pick(10, 6, 3)
    bowl = [(0.052 * math.cos(a), 0.05 * math.sin(a)) for a in [math.pi + math.pi * i / steps for i in range(steps + 1)]]
    group.add(kit.plate([*bowl, (0.052, 0.07), (-0.052, 0.07)], 0.024, 0.009, 3), look, at=(0, 0, 0.2), tint=0.6)
    for x in (-0.0415, -0.0138, 0.0138, 0.0415):
        group.add(kit.tube([(x, 0, 0.25), (x, -0.004, 0.33), (x * 0.96, -0.012, 0.415)], [0.0115, 0.0105, 0.0065], segments=12, along=8), look, tint=0.6)
    group.add(kit.tube([(0, 0, 0.17), (0, 0, 0.02), (0, 0, -0.2), (0, 0, -0.36)], [0.017, 0.014, 0.018, 0.027], segments=20, along=14), look, tint=0.6)
    group.add(kit.ball((0.056, 0.04, 0.05), 20), look, at=(0, 0, -0.365), tint=0.6)


def knife(kit, group, look):
    steps = kit.pick(10, 6, 3)
    tip = [(-0.036 + 0.08 * math.sin(math.pi / 2 * i / steps), 0.415 - 0.17 * (1 - math.cos(math.pi / 2 * i / steps))) for i in range(steps + 1)]
    group.add(kit.plate([(-0.036, 0.05), *tip, (0.044, 0.09), (0.03, 0.05)], 0.02, 0.008, 3), look, tint=0.6)
    group.add(kit.rod(0.03, 0.03, 24), look, at=(0, 0, 0.045), tint=0.6)
    group.add(kit.tube([(0, 0, 0.05), (0, 0, -0.1), (0, 0, -0.25), (0, 0, -0.36)], [0.02, 0.023, 0.026, 0.028], segments=20, along=14), look, tint=0.6)
    group.add(kit.ball((0.058, 0.05, 0.05), 20), look, at=(0, 0, -0.365), tint=0.6)


def build(kit):
    plinth(kit, "barn red")
    base, shine = everything(kit), gold()
    base.add(kit.box((0.62, 0.17, 0.07), 0.025, 4), shine, at=(0, 0.02, TOP + 0.028), tint=0.6)
    middle = TOP + 0.05 + 0.385
    plate = Group(kit, place((0, 0.03, middle), x=81))
    radius = 0.385
    line = [(0.0, -0.03), (radius * 0.6, -0.03), (radius * 0.66, -0.018), (radius * 0.98, 0.022), (radius, 0.03), (radius * 0.985, 0.037), (radius * 0.7, 0.008), (radius * 0.645, -0.006), (radius * 0.6, -0.01), (0.0, -0.01)]
    plate.add(kit.lathe(line, 104, sharp=180), glaze("#fdf6e6", 0.09), tint=0.6)
    plate.add(kit.ring(radius * 0.99, 0.0115, 104, 12), shine, at=(0, 0, 0.031), tint=0.6)
    plate.add(kit.ring(radius * 0.665, 0.0055, 88, 8), shine, at=(0, 0, 0.004), tint=0.6)
    blue = paint("sky", 0.12, edges=0.0)
    slope = lambda r: 0.011 + (r - radius * 0.7) / (radius * 0.285) * 0.028
    r = radius * 0.835
    count = kit.pick(15, 15, 15)
    # Fifteen little stars go round the rim, one for each Star of a World.
    plate.copies(kit.plate(star_line(0.036, 0.52), 0.012, 0.003, 2), blue, [place((r * math.cos(a), r * math.sin(a), slope(r)), z=math.degrees(a) - 90) @ place(x=-90 + 15) for a in [2 * math.pi * i / count + math.pi / 2 for i in range(count)]], tint=0.5)
    front = Group(kit, place((0, 0.03, middle), x=-9))
    front.add(star(kit, 0.17, 0.062, 0.5, soft=0.005), shine, at=(0, -0.005, 0), tint=0.7)
    fork(kit, Group(kit, place((-0.475, -0.03, TOP + 0.445), x=-5, y=-5)), shine)
    knife(kit, Group(kit, place((0.475, -0.03, TOP + 0.445), x=-5, y=5)), shine)
    # Two rests hold the cutlery.
    for side in (-1, 1):
        base.add(kit.tube([(side * 0.27, 0.02, TOP + 0.04), (side * 0.38, 0.0, TOP + 0.05), (side * 0.447, -0.01, TOP + 0.085)], [0.026, 0.022, 0.03], segments=18, along=12), shine, tint=0.6)
        base.add(kit.ball((0.075, 0.075, 0.06), 24), shine, at=(side * 0.447, -0.01, TOP + 0.085), tint=0.6)
    gleam = metal("#fffbe9", 0.12, 0.3)
    for x, z, size in ((0.215, 0.245, 0.115), (0.115, 0.31, 0.05), (-0.235, -0.215, 0.07)):
        front.add(star(kit, size, size * 0.24, 0.24, 4, 0.003), gleam, at=(x, -0.06, z), tint=0.9)

"""A big wooden drum of orange cable that stands on its rims."""

import math

from mathutils import Matrix

from kit import metal, paint, wood
from shop import put, spot


def build(kit):
    lie = Matrix.Translation((0, 0, 0.99)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
    orange, steel = paint("pumpkin", 0.35, edges=0.2), metal("steel", 0.35)
    # Each side is a disc of planks with a steel rim.
    for side in (-1, 1):
        x = side * 0.56
        planks = kit.pick(9, 9, 5)
        wide = 1.94 / planks
        for i in range(planks):
            y = -0.97 + wide * (i + 0.5)
            edge = lambda at: math.sqrt(max(0.0, 0.965**2 - at * at))
            left, right = y - wide / 2 + 0.004, y + wide / 2 - 0.004
            points = kit.pick(4, 3, 2)
            across = [left + (right - left) * k / points for k in range(points + 1)]
            outline = [(a, -edge(a)) for a in across] + [(a, edge(a)) for a in reversed(across)]
            kit.add(kit.plate(outline, 0.1, 0.012, 1), wood(("oak", "#cf9a63", "#b57c48")[i * 2 % 3]), matrix=Matrix.Translation((x, 0, 0.99)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.35 + 0.09 * (i * 3 % 5), grain=2)
        put(kit, lie, kit.lathe([(0.95, -0.055), (0.992, -0.05), (0.992, 0.05), (0.95, 0.055)], 80, sharp=50), steel, (0, 0, x), tint=0.5)
        # Boards across the planks, a hub and bolts.
        for y in (-0.42, 0.42):
            kit.add(kit.box((0.06, 0.17, 1.5), 0.016, 2), wood("dark oak"), at=(side * 0.625, y, 0.99), tint=0.5)
        put(kit, lie, kit.rod(0.2, 0.07, 36, 0.018), steel, (0, 0, side * 0.625), tint=0.5)
        put(kit, lie, kit.rod(0.085, 0.085, 24, 0.012), paint("charcoal", 0.6), (0, 0, side * 0.628), tint=0.4)
        for i in range(kit.pick(6, 6, 0)):
            a = 2 * math.pi * i / 6
            put(kit, lie, kit.rod(0.026, 0.05, 8, 0.008), steel, (0.145 * math.cos(a), 0.145 * math.sin(a), side * 0.66), tint=0.7, density=0.6)
    # The cable: rows of round turns, with one end that hangs loose.
    turns, radius = kit.pick(13, 13, 7), 0.74
    each = 1.0 / turns
    profile = [(0.0, -0.5)]
    for i in range(turns):
        steps = kit.pick(5, 3, 2)
        for k in range(steps + 1):
            a = math.pi * k / steps
            profile.append((radius + each * 0.5 * math.sin(a), -0.5 + each * (i + 0.5 - 0.5 * math.cos(a))))
    profile.append((0.0, 0.5))
    put(kit, lie, kit.lathe(profile, 72, sharp=70), orange, tint=0.5)
    loose = [(0.18, -0.77, 0.99), (0.17, -0.7, 0.6), (0.12, -0.72, 0.26), (0.0, -0.8, 0.06), (-0.2, -0.88, 0.045), (-0.42, -0.82, 0.045)]
    kit.add(kit.tube(loose, [0.04, 0.04], segments=12, along=30), orange, tint=0.6)
    kit.add(kit.rod(0.046, 0.09, 14, 0.01), paint("charcoal", 0.5), at=(-0.44, -0.81, 0.047), turn=(0, 90, -14), tint=0.5)

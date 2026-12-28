"""A huge larder cupboard, open in the middle to show its jars, cheeses, bread and sacks."""

import math

from mathutils import Matrix

from kit import paint, plain, wood
from kitchen import chrome, crumb, drawer, feet, fruit, jar, panel_door


def build(kit):
    red, cream, oak, steel = wood("barn red", painted=True), wood("cream", painted=True), wood("oak", roughness=0.5), chrome()
    front, high = -1.42, 5.2
    feet(kit, 5.7, 2.7, high=0.22)
    # A shell around an open middle.
    kit.add(kit.box((5.96, 2.9, 0.18), 0.03, 3), red, at=(0, 0.06, 0.29), tint=0.5)
    kit.add(kit.box((5.96, 0.16, high - 0.3), 0.03, 2), red, at=(0, 1.42, high / 2 + 0.1), tint=0.4, density=0.6)
    for x in (-1, 1):
        kit.add(kit.box((0.14, 2.86, high - 0.3), 0.03, 2), red, at=(x * 2.91, 0.05, high / 2 + 0.1), tint=0.5)
        kit.add(kit.box((0.14, 2.7, high - 0.3), 0.03, 2), cream, at=(x * 1.42, 0.02, high / 2 + 0.1), tint=0.5)
        # Closed cupboards on both sides: a tall door over a short one, and a panel on the end.
        kit.add(kit.box((1.46, 0.08, high - 0.4), 0.01, 1), red, at=(x * 2.16, front + 0.14, high / 2 + 0.1), tint=0.35, density=0.3)
        panel_door(kit, Matrix.Translation((x * 2.16, front + 0.06, 3.55)), 1.4, 2.96, red, 0.2, "left" if x > 0 else "right", 0.6, 0.1, cream)
        panel_door(kit, Matrix.Translation((x * 2.16, front + 0.06, 1.2)), 1.4, 1.54, red, 0.2, "left" if x > 0 else "right", 0.5, 0.1, cream)
        panel_door(kit, Matrix.Translation((x * 2.99, 0.06, 3.55)) @ Matrix.Rotation(x * math.pi / 2, 4, "Z"), 2.6, 2.96, red, 0.24, inset=cream)
        panel_door(kit, Matrix.Translation((x * 2.99, 0.06, 1.2)) @ Matrix.Rotation(x * math.pi / 2, 4, "Z"), 2.6, 1.54, red, 0.24, inset=cream)
    # The cornice.
    kit.add(kit.box((6.06, 3.02, 0.2), 0.06, 4), red, at=(0, 0.02, high + 0.02), tint=0.55)
    kit.add(kit.box((6.24, 3.2, 0.16), 0.06, 4), cream, at=(0, 0.0, high + 0.2), tint=0.6)
    kit.add(kit.box((5.7, 2.7, 0.12), 0.04, 2), red, at=(0, 0.05, high + 0.33), tint=0.5)
    # The middle: two drawers, then shelves that carry the food.
    kit.add(kit.box((2.74, 0.06, high - 0.5), 0.01, 1), cream, at=(0, 1.3, high / 2 + 0.1), tint=0.45, density=0.7)
    kit.add(kit.box((2.7, 2.6, 1.16), 0.02, 1), cream, at=(0, 0.06, 0.96), tint=0.35, density=0.3)
    for i in range(2):
        drawer(kit, Matrix.Translation((0, front + 0.08, 0.68 + 0.58 * i)), 2.62, 0.53, red, 0.9, 0.1)
    levels = (1.58, 2.86, 4.02)
    for z in levels:
        kit.add(kit.box((2.7, 2.56, 0.12), 0.025, 2), oak, at=(0, 0.02, z), tint=0.55)
    kit.add(kit.box((2.7, 2.56, 0.08), 0.02, 1), cream, at=(0, 0.02, high - 0.12), tint=0.5, density=0.5)
    y = -0.72
    # At the bottom: a sack of flour, a wheel of cheese and a crate of apples.
    z = levels[0] + 0.06
    cloth = plain("straw", 0.9, 40.0, 0.002)
    kit.add(kit.lathe([(0.0, 0.0), (0.36, 0.0), (0.42, 0.1), (0.4, 0.5), (0.26, 0.7), (0.17, 0.78), (0.25, 0.92), (0.2, 0.93), (0.0, 0.8)], 36, sharp=70), cloth, at=(-0.88, y + 0.05, z), tint=0.6)
    kit.add(kit.ring(0.185, 0.03, 28, 10), plain("barn red", 0.8), at=(-0.88, y + 0.05, z + 0.78), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.0), (0.38, 0.0), (0.42, 0.04), (0.42, 0.26), (0.38, 0.3), (0.0, 0.3)], 48, sharp=60), paint("sunshine", 0.4), at=(-0.02, y + 0.05, z), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.0), (0.27, 0.0), (0.3, 0.03), (0.3, 0.2), (0.27, 0.23), (0.0, 0.23)], 40, sharp=60), paint("barn red", 0.35), at=(-0.02, y + 0.05, z + 0.3), tint=0.6)
    kit.add(kit.box((0.76, 0.7, 0.06), 0.015, 1), oak, at=(0.86, y + 0.1, z + 0.03), tint=0.5)
    for side in (-1, 1):
        for level in (0.14, 0.34):
            kit.add(kit.box((0.78, 0.05, 0.15), 0.014, 2), oak, at=(0.86, y + 0.1 + side * 0.34, z + level), tint=0.6)
            kit.add(kit.box((0.05, 0.64, 0.15), 0.014, 2), oak, at=(0.86 + side * 0.37, y + 0.1, z + level), tint=0.5)
    for i in range(9):
        fruit(kit, (0.62 + 0.24 * (i % 3), y - 0.12 + 0.22 * (i // 3), z + 0.42 + 0.03 * (i % 2)), 0.25, ("#d8362b", "#8fbe3c")[i % 2], stalk=i < 6, turn=47 * i)
    # In the middle: loaves and a tower of tins.
    z = levels[1] + 0.06
    for i in range(2):
        kit.add(kit.ball((0.92, 0.5, 0.42), 36), crumb("#e9b766", "#b9713a"), at=(-0.75, y - 0.12 + 0.52 * i, z + 0.19), mask=0.7, tint=0.55 + 0.1 * i)
        for k in range(4):
            kit.add(kit.ball((0.06, 0.32, 0.06), 12), crumb("#f6dca4", "#dca75c"), at=(-1.02 + 0.18 * k, y - 0.12 + 0.52 * i, z + 0.375 - 0.035 * abs(k - 1.5)), turn=(0, 0, 24), tint=0.7, density=0.7)
    for i, (x, level, colour) in enumerate(((0.15, 0, "sky"), (0.57, 0, "barn red"), (0.99, 0, "leaf"), (0.36, 1, "sunshine"), (0.78, 1, "sky"))):
        base = (x, y, z + 0.38 * level)
        kit.add(kit.lathe([(0.0, 0.36), (0.17, 0.36), (0.18, 0.375), (0.195, 0.37), (0.195, 0.0), (0.0, 0.0)], 32, sharp=50), steel, at=base, tint=0.55)
        kit.add(kit.lathe([(0.196, 0.05), (0.202, 0.05), (0.202, 0.32), (0.196, 0.32)], 32, sharp=50), paint(colour, 0.35), at=base, tint=0.6)
    # At the top: a row of jars.
    z = levels[2] + 0.06
    for i, (colour, lid) in enumerate((("#d9402f", "sunshine"), ("#e8b04a", "barn red"), ("#6fa044", "cream"), ("#8c2f55", "sky"))):
        jar(kit, (-0.96 + 0.64 * i, y, z), 0.26, 0.76, colour, lid)
    kit.add(kit.box((5.2, 0.05, 0.12), 0.01, 1), oak, at=(0, 1.52, 1.6), tint=0.5, density=0.4)
    kit.add(kit.box((5.2, 0.05, 0.12), 0.01, 1), oak, at=(0, 1.52, 3.9), tint=0.5, density=0.4)

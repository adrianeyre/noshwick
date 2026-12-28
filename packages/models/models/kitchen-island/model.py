"""A kitchen island: painted cupboards under a thick wooden top, with a chopping board, a cake and fruit."""

import math

from mathutils import Matrix

from kit import paint, plain, wood
from kitchen import ceramic, chrome, crumb, drawer, enamel, feet, fruit_bowl, handle, panel_door, small_cup, towel


def build(kit):
    green, cream, oak, steel = wood("duck egg", painted=True), wood("cream", painted=True), wood("oak", roughness=0.45), chrome()
    top = 2.12
    feet(kit, 4.9, 2.4, high=0.16)
    kit.add(kit.box((5.1, 2.6, 1.8), 0.05, 3), green, at=(0, 0, 1.05), tint=0.45)
    for i in range(6):
        kit.add(kit.box((5.4, 0.49, 0.2), 0.03, 3), oak, at=(0, -1.225 + 0.49 * i, top - 0.1), tint=0.4 + 0.08 * (i * 5 % 4))
    # The front: drawers over cupboards. The back has cupboards too, and the ends have panels.
    for i in range(4):
        x = -1.89 + 1.26 * i
        drawer(kit, Matrix.Translation((x, -1.31, 1.64)), 1.18, 0.4, cream, 0.46)
        panel_door(kit, Matrix.Translation((x, -1.31, 0.8)), 1.18, 1.18, green, 0.16, "right" if i % 2 == 0 else "left", 0.36)
        panel_door(kit, Matrix.Translation((x, 1.31, 1.0)) @ Matrix.Rotation(math.pi, 4, "Z"), 1.18, 1.62, green, 0.16)
    for side in (-1, 1):
        panel_door(kit, Matrix.Translation((side * 2.56, 0, 1.0)) @ Matrix.Rotation(side * math.pi / 2, 4, "Z"), 2.4, 1.62, green, 0.18)
        rail = Matrix.Translation((side * 2.6, 0, 1.62)) @ Matrix.Rotation(side * math.pi / 2, 4, "Z")
        handle(kit, rail, 1.5, steel, 0.09, 0.028)
        towel(kit, rail @ Matrix.Translation((0.2 * side, -0.085, 0)), 0.6, 0.8, "cream", "barn red" if side < 0 else "sky")
    # A cake under way: a bowl of mix, eggs, a rolling pin and a board with carrots.
    kit.add(kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.28, 0.04), (0.46, 0.22), (0.52, 0.42), (0.54, 0.44), (0.5, 0.46), (0.47, 0.42), (0.42, 0.33), (0.0, 0.34)], 60, sharp=60), ceramic("sky"), at=(-0.55, -0.1, top), tint=0.55)
    kit.add(kit.lathe([(0.0, 0.4), (0.1, 0.39), (0.24, 0.35), (0.34, 0.37), (0.44, 0.34)], 44), plain("#f6dd9c", 0.45, 6.0, 0.004), at=(-0.55, -0.1, top), tint=0.6)
    kit.add(kit.tube([(-0.6, -0.1, top + 0.33), (-0.1, 0.12, top + 0.5)], [0.035, 0.03], segments=14, along=2), oak, tint=0.6)
    fruit_bowl(kit, (-1.85, 0.25, top), 0.52, enamel("cream"))
    kit.add(kit.box((1.2, 0.82, 0.07), 0.03, 3), wood("dark oak"), at=(0.75, -0.55, top + 0.035), tint=0.6)
    for i, (x, y, turn) in enumerate(((0.62, -0.65, 8), (0.66, -0.42, -6))):
        way = Matrix.Translation((x, y, top + 0.14)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "Y")
        kit.add(kit.lathe([(0.0, -0.36), (0.02, -0.34), (0.06, 0.1), (0.075, 0.28), (0.05, 0.33), (0.0, 0.34)], 24, sharp=180), paint("pumpkin", 0.4, edges=0), matrix=way, tint=0.5 + 0.1 * i)
        for k in range(kit.pick(3, 3, 1)):
            kit.add(kit.tube([(0, 0, 0.32), (0.05 * (k - 1), 0.03, 0.5)], [0.018, 0.03], segments=8, along=3), plain("leaf", 0.6), matrix=way, tint=0.4 + 0.1 * k, density=0.6)
    for i in range(4 if kit.detail != "low" else 2):
        kit.add(kit.rod(0.07, 0.035, 20, 0.01), paint("pumpkin", 0.4, edges=0), at=(1.02 + 0.07 * (i % 2), -0.82 + 0.15 * i, top + 0.088), tint=0.6)
    for x, y, turn in ((0.4, 0.55, 20), (0.6, 0.75, -30), (0.25, 0.8, 70))[: kit.pick(3, 3, 2)]:
        kit.add(kit.ball((0.17, 0.22, 0.17), 20), paint("#f2c9a0", 0.5, edges=0), at=(x, y, top + 0.085), turn=(0, 0, turn), tint=0.5 + turn / 300)
    # A sponge cake on a stand.
    x, y = 1.85, 0.3
    kit.add(kit.lathe([(0.0, 0.0), (0.22, 0.0), (0.23, 0.02), (0.07, 0.05), (0.06, 0.11), (0.5, 0.13), (0.53, 0.15), (0.5, 0.165), (0.0, 0.16)], 56, sharp=45), ceramic("blossom"), at=(x, y, top), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.16), (0.38, 0.16), (0.4, 0.18), (0.4, 0.35), (0.38, 0.37), (0.0, 0.37)], 52, sharp=60), crumb("#8a5230", "#6b3b22"), at=(x, y, top), mask=0.3, tint=0.6)
    kit.add(kit.lathe([(0.0, 0.425), (0.36, 0.425), (0.42, 0.39), (0.42, 0.33), (0.39, 0.32)], 52, sharp=70), plain("cream", 0.4, 10.0, 0.002), at=(x, y, top), tint=0.7)
    for i in range(kit.pick(8, 8, 5)):
        a = 2 * math.pi * i / kit.pick(8, 8, 5)
        kit.add(kit.ball((0.09, 0.09, 0.09), 16), paint("barn red", 0.14, edges=0), at=(x + 0.28 * math.cos(a), y + 0.28 * math.sin(a), top + 0.455), tint=0.6, density=0.8)
    small_cup(kit, (1.75, -0.85, top), 0.13, 0.24, "sunshine", -30)

"""Scenery: a deep white sink full of suds under a sunny window with checked curtains."""

import math

from mathutils import Matrix

from city import glass
from kit import paint, plain, wood
from kitchen import ceramic, checked, chrome, drawer, feet, panel_door, splashback, standing_plate, towel


def build(kit):
    green, cream, oak, steel = wood("duck egg", painted=True), wood("cream", painted=True), wood("oak", roughness=0.45), chrome()
    top, back = 2.0, 0.9
    # The wall, in four pieces around the window.
    wall = plain("#f6dfb4", 0.85)
    for x, z, wide, high in ((-2.2, 2.5, 1.2, 5.0), (2.2, 2.5, 1.2, 5.0), (0, 1.35, 3.24, 2.7), (0, 4.78, 3.24, 0.44)):
        kit.add(kit.box((wide, 0.2, high), 0.012, 1), wall, at=(x, back, z), tint=0.5)
    feet(kit, 5.4, 1.5, high=0.18, y=0.05)
    for x, wide in ((-1.86, 1.84), (1.86, 1.84)):
        kit.add(kit.box((wide, 1.56, 1.66), 0.03, 2), green, at=(x, 0.02, 1.0), tint=0.45)
        kit.add(kit.box((wide + 0.04, 1.86, 0.16), 0.05, 4), oak, at=(x, -0.05, top - 0.08), tint=0.6)
        for k in (-1, 1):
            panel_door(kit, Matrix.Translation((x + k * 0.46, -0.79, 0.8)), 0.88, 1.14, green, 0.15, "right" if k < 0 else "left", 0.36)
        drawer(kit, Matrix.Translation((x, -0.79, 1.61)), 1.8, 0.36, cream, 0.6)
    kit.add(kit.box((1.96, 1.5, 0.94), 0.02, 1), green, at=(0, 0.05, 0.64), tint=0.45)
    for k in (-1, 1):
        panel_door(kit, Matrix.Translation((k * 0.46, -0.77, 0.62)), 0.88, 0.8, green, 0.14, "right" if k < 0 else "left", 0.3)
    # The sink: four thick sides, water and suds.
    white = ceramic("#fdf8ee", 0.12)
    kit.add(kit.box((1.9, 0.17, 0.96), 0.07, 5), white, at=(0, -0.89, 1.56), tint=0.6)
    kit.add(kit.box((1.9, 0.17, 0.96), 0.07, 5), white, at=(0, 0.62, 1.56), tint=0.55)
    for x in (-0.87, 0.87):
        kit.add(kit.box((0.17, 1.6, 0.955), 0.07, 5), white, at=(x, -0.14, 1.56), tint=0.58)
    kit.add(kit.box((1.6, 1.4, 0.06), 0.01, 1), paint("#7cc6e4", 0.08, edges=0), at=(0, -0.14, 1.84), tint=0.55)
    for i in range(kit.pick(26, 18, 8)):
        a, r = 2.4 * i, 0.11 * math.sqrt(i)
        size = 0.2 + 0.07 * (i * 7 % 4)
        kit.add(kit.ball((size, size, size * 0.8), 14), paint("#f7fcff", 0.12, edges=0), at=(0.15 + r * math.cos(a), -0.14 + r * math.sin(a) * 0.9, 1.9), tint=0.6 + 0.05 * (i % 4), density=0.7)
    # A tap with two cross-shaped handles.
    kit.add(kit.tube([(0, 0.6, 2.0), (0, 0.6, 2.62), (0, 0.42, 2.86), (0, 0.16, 2.82), (0, 0.08, 2.58)], [0.07, 0.06, 0.056, 0.06], segments=22, along=30), steel, tint=0.6)
    for x, colour in ((-0.4, "barn red"), (0.4, "sky")):
        kit.add(kit.rod(0.05, 0.26, 18, 0.012), steel, at=(x, 0.6, 2.14), tint=0.5)
        for turn in (0, 90):
            kit.add(kit.tube([(-0.14, 0, 0), (0.14, 0, 0)], [0.028, 0.028], segments=12, along=2), steel, at=(x, 0.6, 2.28), turn=(0, 0, turn + 30), tint=0.6)
        kit.add(kit.ball((0.09, 0.09, 0.06), 16), paint(colour, 0.2, edges=0), at=(x, 0.6, 2.31), tint=0.6)
    splashback(kit, -2.2, 0.785, 2.42, 1.16, 0.8, "cream", "duck egg", 0.4)
    splashback(kit, 2.2, 0.785, 2.42, 1.16, 0.8, "cream", "duck egg", 0.4)
    splashback(kit, 0, 0.785, 2.32, 3.2, 0.62, "cream", "duck egg", 0.4)
    # The window: sky and hills behind glass, in a white frame with a sill.
    kit.add(kit.box((3.1, 0.05, 1.84), 0.01, 1), glass("#8fd0ee", "#e4f6fb"), at=(0, 0.92, 3.66), tint=0.6)
    hills = [(-1.54, 2.76), (1.54, 2.76), (1.54, 3.1), (0.9, 3.34), (0.2, 3.14), (-0.6, 3.42), (-1.54, 3.16)]
    kit.add(kit.plate(hills, 0.03, 0.008, 1), plain("leaf", 0.7), at=(0, 0.885, 0), tint=0.6)
    for x in (-1.56, 0.0, 1.56):
        kit.add(kit.box((0.13, 0.2, 1.98), 0.03, 2), cream, at=(x, 0.84, 3.66), tint=0.6)
    for z in (2.73, 3.72, 4.6):
        kit.add(kit.box((3.24, 0.19 if z != 3.72 else 0.14, 0.13 if z != 3.72 else 0.08), 0.03, 2), cream, at=(0, 0.84, z), tint=0.62)
    kit.add(kit.box((3.6, 0.42, 0.1), 0.035, 3), oak, at=(0, 0.66, 2.7), tint=0.6)
    # Curtains hang from a rail in deep folds.
    kit.add(kit.tube([(-2.3, 0.62, 4.7), (2.3, 0.62, 4.7)], [0.035, 0.035], segments=14, along=2), oak, tint=0.5)
    for x in (-2.33, 2.33):
        kit.add(kit.ball((0.14, 0.14, 0.14), 18), oak, at=(x, 0.62, 4.7), tint=0.6)
    steps = kit.pick(56, 28, 14)
    for side in (-1, 1):
        vertices, faces = [], []
        rows = ((4.72, 1.0), (4.3, 0.98), (3.7, 0.86), (3.25, 0.62), (2.85, 0.8))
        for lift in (0.0, 0.03):
            for z, share in rows:
                for i in range(steps + 1):
                    t = i / steps
                    vertices.append((side * (2.12 - 0.86 * share * t), 0.6 + 0.055 * math.sin(t * 34) + lift, z))
        row, sheet = steps + 1, (steps + 1) * len(rows)
        for level in range(len(rows) - 1):
            for i in range(steps):
                a = level * row + i
                faces += [(a, a + 1, a + row + 1, a + row), (sheet + a, sheet + a + row, sheet + a + row + 1, sheet + a + 1)]
            for i in (0, steps):
                a = level * row + i
                faces.append((a, a + row, sheet + a + row, sheet + a))
        for level in (0, len(rows) - 1):
            for i in range(steps):
                a = level * row + i
                faces.append((a, a + 1, sheet + a + 1, sheet + a))
        kit.add(kit.mesh(vertices, faces), checked(width=0.16), tint=0.6)
        kit.add(kit.ring(0.3, 0.035, 26, 8), plain("barn red", 0.7), at=(side * 1.855, 0.62, 3.25), scale=(1, 0.42, 1.4), tint=0.5)
    # A rack of plates, a bottle and a plant in the window.
    for i in range(3):
        standing_plate(kit, (1.6 + 0.28 * i, 0.1 + 0.02 * i, top + 0.05), 0.66, ("cream", "sky", "blossom")[i], ("sky", "cream", "barn red")[i], 10)
    kit.add(kit.box((1.3, 0.6, 0.06), 0.02, 2), oak, at=(1.9, 0.12, top + 0.03), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.0), (0.16, 0.0), (0.18, 0.03), (0.18, 0.36), (0.07, 0.48), (0.07, 0.56), (0.0, 0.56)], 28, sharp=60), paint("leaf", 0.15), at=(-1.45, 0.2, top), tint=0.6)
    kit.add(kit.rod(0.08, 0.1, 20, 0.02), paint("cream", 0.3), at=(-1.45, 0.2, top + 0.6), tint=0.6)
    kit.add(kit.box((0.46, 0.3, 0.16), 0.05, 4), paint("sunshine", 0.8, edges=0), at=(-2.0, -0.1, top + 0.08), turn=(0, 0, 18), tint=0.6)
    towel(kit, Matrix.Translation((-1.86, -0.93, 1.6)), 0.5, 0.7, "cream", "barn red")

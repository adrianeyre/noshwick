"""A yellow forklift truck, with a pallet's worth of forks at the front and a guard over its seat."""

import math

from mathutils import Matrix

from city import lamp, wheels
from kit import metal, paint, plain, rubber
from shop import HERE, put, spot


def build(kit):
    yellow, dark, steel = paint("sunshine", 0.26, edges=0.5), plain("charcoal", 0.5), metal("steel", 0.32, 0.85)
    black = paint("#4a4650", 0.4, edges=0.5)
    # The body: a low floor, side panels and a heavy, rounded weight at the back.
    kit.add(kit.box((1.2, 2.0, 0.3), 0.06, 3), black, at=(0, 0.42, 0.42), tint=0.4)
    kit.add(kit.box((1.42, 0.98, 0.72), 0.17, 6), yellow, at=(0, 1.05, 0.74), tint=0.5)
    kit.add(kit.box((1.3, 0.66, 0.24), 0.1, 5), yellow, at=(0, 0.72, 1.12), tint=0.55)
    kit.add(kit.box((1.34, 0.6, 0.46), 0.07, 4), yellow, at=(0, -0.42, 0.62), tint=0.5)
    kit.add(kit.box((1.36, 0.62, 0.08), 0.02, 2), dark, at=(0, 0.15, 0.6), tint=0.5)
    for i in range(kit.pick(5, 4, 3)):
        kit.add(kit.box((0.7, 0.03, 0.035), 0.012, 2), dark, at=(0, 1.535, 0.62 + 0.07 * i), tint=0.5)
    # Warning stripes across the back.
    for i in range(6):
        kit.add(kit.plate([(-0.07, -0.055), (0.03, -0.055), (0.07, 0.055), (-0.03, 0.055)], 0.02, 0.006, 1), dark, at=(-0.45 + 0.18 * i, 1.538, 0.98), tint=0.6)
    wheels(kit, 0.36, 0.26, [(0.64, -0.62), (-0.64, -0.62)], hub="cream", cap="barn red")
    wheels(kit, 0.29, 0.22, [(0.6, 1.05), (-0.6, 1.05)], hub="cream", cap="barn red")
    for side in (-1, 1):
        # Mudguards over the front wheels.
        count = kit.steps(14, 6)
        points = [(math.cos(math.pi * (0.02 + 0.8 * i / count)), math.sin(math.pi * (0.02 + 0.8 * i / count))) for i in range(count + 1)]
        outline = [(0.43 * c, 0.43 * s) for c, s in points] + [(0.385 * c, 0.385 * s) for c, s in reversed(points)]
        kit.add(kit.plate(outline, 0.3, 0.014, 2), yellow, at=(side * 0.655, -0.62, 0.36), turn=(0, 0, -90), tint=0.55)
    # The seat, the wheel and the levers.
    kit.add(kit.box((0.56, 0.52, 0.16), 0.07, 5), dark, at=(0, 0.56, 1.3), tint=0.5)
    kit.add(kit.box((0.54, 0.15, 0.6), 0.07, 5), dark, at=(0, 0.84, 1.58), turn=(-10, 0, 0), tint=0.55)
    kit.add(kit.box((0.5, 0.2, 0.62), 0.05, 3), black, at=(0, -0.34, 1.0), turn=(12, 0, 0), tint=0.5)
    kit.add(kit.tube([(0, -0.33, 1.2), (0, -0.12, 1.46)], [0.03, 0.028], segments=12, along=2), dark, tint=0.5)
    kit.add(kit.ring(0.19, 0.024, 40, 12), dark, at=(0, -0.11, 1.47), turn=(38, 0, 0), tint=0.6)
    kit.add(kit.ball((0.09, 0.09, 0.05), 16), paint("barn red", 0.3), at=(0, -0.11, 1.475), turn=(38, 0, 0), tint=0.6)
    for i, look in enumerate(("barn red", "leaf", "sky")):
        x = 0.26 + 0.085 * i
        kit.add(kit.tube([(x, -0.3, 1.22), (x, -0.22, 1.42)], [0.012, 0.012], segments=8, along=2), steel, tint=0.5)
        kit.add(kit.ball((0.06, 0.06, 0.06), 14), paint(look, 0.25), at=(x, -0.215, 1.435), tint=0.6)
    # The guard overhead.
    for side in (-1, 1):
        kit.add(kit.tube([(side * 0.58, -0.6, 0.8), (side * 0.56, -0.42, 1.7), (side * 0.52, -0.24, 2.24)], [0.045, 0.042], segments=14, along=12), black, tint=0.5)
        kit.add(kit.tube([(side * 0.56, 1.12, 1.0), (side * 0.55, 1.08, 1.7), (side * 0.52, 0.92, 2.24)], [0.045, 0.042], segments=14, along=12), black, tint=0.5)
        kit.add(kit.box((0.09, 1.34, 0.09), 0.03, 3), black, at=(side * 0.52, 0.34, 2.27), tint=0.55)
    for i in range(6):
        kit.add(kit.box((1.02, 0.07, 0.05), 0.018, 2), black, at=(0, -0.27 + 0.244 * i, 2.28), tint=0.6)
    # A beacon and two lamps.
    kit.add(kit.rod(0.09, 0.05, 24), dark, at=(0.32, 0.72, 2.33), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.17), (0.045, 0.16), (0.075, 0.12), (0.08, 0.0), (0.0, 0.0)], 28, sharp=60), paint("pumpkin", 0.12, edges=0), at=(0.32, 0.72, 2.35), tint=0.7)
    for side in (-1, 1):
        lamp(kit, (side * 0.5, -0.52, 1.98), 0.09)
        kit.add(kit.box((0.12, 0.03, 0.08), 0.014, 2), paint("#e2402f", 0.14, edges=0), at=(side * 0.52, 1.53, 0.78), tint=0.7)
    # The mast: two rails, cross bars, a ram and chains.
    for side in (-1, 1):
        kit.add(kit.box((0.1, 0.14, 2.52), 0.022, 2), black, at=(side * 0.42, -0.98, 1.36), tint=0.5)
        kit.add(kit.box((0.07, 0.1, 2.44), 0.018, 2), steel, at=(side * 0.33, -1.0, 1.38), tint=0.55)
        kit.add(kit.box((0.035, 0.03, 1.7), 0.008, 1), dark, at=(side * 0.12, -1.02, 1.6), tint=0.6)
        for z in kit.pick([0.82 + 0.1 * i for i in range(16)], [], []):
            kit.add(kit.box((0.05, 0.04, 0.05), 0.012, 1), steel, at=(side * 0.12, -1.025, z), tint=0.6, density=0.6)
    kit.add(kit.rod(0.055, 1.5, 20), steel, at=(0, -0.96, 1.2), tint=0.6)
    for z in (0.3, 1.5, 2.56):
        kit.add(kit.box((0.92, 0.12, 0.11), 0.024, 2), black, at=(0, -0.95, z), tint=0.5)
    # The carriage and the forks.
    for z in (0.36, 0.72):
        kit.add(kit.box((1.2, 0.07, 0.12), 0.02, 2), yellow, at=(0, -1.1, z), tint=0.5)
    for x in (-0.56, -0.28, 0, 0.28, 0.56):
        kit.add(kit.box((0.05, 0.05, 0.66), 0.014, 2), yellow, at=(x, -1.1, 1.06), tint=0.55)
    kit.add(kit.box((1.2, 0.06, 0.07), 0.018, 2), yellow, at=(0, -1.1, 1.4), tint=0.5)
    for side in (-1, 1):
        x = side * 0.36
        fork = [(-1.09, 0.76), (-1.16, 0.76), (-1.16, 0.13), (-1.58, 0.075), (-1.58, 0.045), (-1.12, 0.04), (-1.09, 0.08)]
        kit.add(kit.plate(fork, 0.15, 0.012, 2), steel, matrix=Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.55)

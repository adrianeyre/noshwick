"""A great green range: three ovens, six burners, pans, and a shelf of copper over it."""

import math

from mathutils import Matrix

from kit import metal, paint, plain
from kitchen import burner, cast_iron, ceramic, chrome, enamel, feet, knob, oven_door, pot, splashback, towel, upright


def build(kit):
    green, cream, steel, iron = enamel("#3f8f6b"), enamel("cream"), chrome(), cast_iron()
    copper = metal("#d98452", 0.2, 0.85)
    front, hob = -1.4, 2.5
    feet(kit, 4.5, 2.7, high=0.18)
    kit.add(kit.box((4.66, 2.86, 2.24), 0.1, 5), green, at=(0, 0.06, 1.3), tint=0.5)
    kit.add(kit.box((4.76, 3.0, 0.14), 0.055, 4), steel, at=(0, 0.02, hob - 0.07), tint=0.55)
    kit.add(kit.box((4.4, 2.4, 0.04), 0.015, 2), iron, at=(0, -0.06, hob + 0.01), tint=0.4)
    for x in (-1.45, 0.0, 1.45):
        for y in (-0.65, 0.55):
            burner(kit, (x, y, hob + 0.02), 0.46)
    top = hob + 0.16
    pot(kit, (-1.45, 0.5, top), 0.55, 0.5, "barn red")
    pot(kit, (1.45, 0.45, top), 0.5, 0.38, "sky")
    # A kettle.
    kit.add(kit.lathe([(0.0, 0.0), (0.38, 0.0), (0.43, 0.06), (0.4, 0.26), (0.26, 0.42), (0.14, 0.45), (0.12, 0.49), (0.0, 0.5)], 48, sharp=60), copper, at=(0, -0.6, top), tint=0.55)
    kit.add(kit.ball((0.1, 0.1, 0.1), 16), iron, at=(0, -0.6, top + 0.53), tint=0.6)
    kit.add(kit.tube([(-0.32, -0.6, top + 0.16), (-0.5, -0.6, top + 0.28), (-0.58, -0.6, top + 0.42)], [0.09, 0.055, 0.045], segments=18, along=14), copper, tint=0.6)
    kit.add(kit.tube([(-0.22, -0.6, top + 0.4), (-0.18, -0.6, top + 0.68), (0.18, -0.6, top + 0.68), (0.22, -0.6, top + 0.4)], [0.032, 0.036, 0.032], segments=14, along=22), iron, tint=0.6)
    # Knobs, then two wide ovens over a warming oven and a drawer.
    kit.add(kit.box((4.56, 0.12, 0.34), 0.045, 4), cream, at=(0, front, 2.2), tint=0.6)
    for i in range(8):
        knob(kit, upright((-1.96 + 0.56 * i, front - 0.055, 2.2)), 0.11, enamel("charcoal"), "cream")
    for x, wide in ((-1.12, 2.16), (1.12, 2.16)):
        oven_door(kit, Matrix.Translation((x, front - 0.02, 1.36)), wide, 1.2, green, paint("#5b4038", 0.12, edges=0))
        kit.add(kit.box((wide, 0.1, 0.48), 0.04, 4), green, at=(x, front - 0.02, 0.48), tint=0.6)
        kit.add(kit.tube([(x - 0.6, front - 0.17, 0.52), (x + 0.6, front - 0.17, 0.52)], [0.033, 0.033], segments=14, along=2), steel, tint=0.6)
        for side in (-0.55, 0.55):
            kit.add(kit.rod(0.026, 0.13, 14, 0.006), steel, at=(x + side, front - 0.11, 0.52), turn=(90, 0, 0), density=0.6)
        for z in (0.98, 1.2, 1.42) if kit.detail != "low" else (1.2,):
            kit.add(kit.box((wide * 0.64, 0.03, 0.022), 0.006, 1), steel, at=(x, front - 0.092, z), density=0.6)
    towel(kit, Matrix.Translation((-0.62, front - 0.2, 1.79)), 0.62, 0.74, "cream", "barn red")
    kit.add(kit.lathe([(0.0, 0.03), (0.12, 0.03), (0.14, 0.0)], 30, sharp=60), copper, matrix=upright((0, front - 0.06, 1.86)), tint=0.7, density=0.7)
    # The tiled back, a shelf, and pans that hang from hooks.
    kit.add(kit.box((4.7, 0.18, 1.8), 0.06, 4), green, at=(0, 1.42, hob + 0.86), tint=0.5)
    splashback(kit, 0, 1.31, hob + 0.72, 4.34, 1.3, "cream", "#a9cfae", 0.43)
    kit.add(kit.box((4.74, 0.62, 0.11), 0.04, 3), green, at=(0, 1.2, 4.04), tint=0.6)
    for x in (-2.1, 2.1):
        kit.add(kit.plate([(0.0, 0.0), (0.0, 0.32), (-0.42, 0.32), (-0.36, 0.22), (-0.12, 0.12)], 0.09, 0.02, 2), green, matrix=Matrix.Translation((x, 1.32, 3.68)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.55)
    kit.add(kit.tube([(-1.95, 1.02, 3.88), (1.95, 1.02, 3.88)], [0.026, 0.026], segments=12, along=2), steel, tint=0.6)
    for i, r in enumerate((0.2, 0.26, 0.31)):
        x = -0.7 + 0.68 * i
        kit.add(kit.tube([(x, 1.02, 3.9), (x, 1.0, 3.62)], [0.022, 0.034], segments=12, along=3), iron, tint=0.6, density=0.7)
        kit.add(kit.lathe([(0.0, 0.1), (r * 0.92, 0.1), (r, 0.07), (r, -0.08), (r * 0.94, -0.08), (r * 0.9, 0.04), (0.0, 0.05)], 40, sharp=50), copper, matrix=upright((x, 1.04, 3.62 - r)), tint=0.55)
    # Jars and a jug on the shelf.
    for i, colour in enumerate(("barn red", "sunshine", "sky", "cream", "leaf")[: kit.pick(5, 5, 4)]):
        x = -1.9 + 0.42 * i
        kit.add(kit.lathe([(0.0, 0.0), (0.14, 0.0), (0.155, 0.02), (0.155, 0.2), (0.13, 0.22), (0.14, 0.27), (0.0, 0.285)], 28, sharp=50), ceramic(colour), at=(x, 1.15, 4.095), tint=0.55)
    kit.add(kit.lathe([(0.0, 0.0), (0.16, 0.0), (0.21, 0.1), (0.15, 0.25), (0.17, 0.3), (0.0, 0.25)], 32, sharp=60), ceramic("sky"), at=(1.6, 1.15, 4.095), tint=0.6)
    kit.add(kit.box((3.6, 0.05, 1.8), 0.02, 1), plain("steel", 0.6), at=(0, 1.52, 1.3), tint=0.4, density=0.3)

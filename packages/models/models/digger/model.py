"""A yellow digger on crawler tracks, with its boom folded in front and a toothed bucket on the ground."""

import math

from mathutils import Matrix

from building_site import beacon, cab, iron, pole, ram, track, warning
from city import body, lamp
from kit import metal, paint, plain
from shop import put, spot


def arm(kit, outline, wide, look, x, tint):
    """A deep steel arm, seen from the side as (y, z) points."""
    kit.add(kit.plate(outline, wide, 0.035, 3), look, at=(x, 0, 0), turn=(0, 0, 90), tint=tint)


def build(kit):
    yellow, dark, steel = paint("sunshine", 0.27, edges=0.5), plain("charcoal", 0.5), metal("steel", 0.3)
    for side in (-1, 1):
        track(kit, side * 0.8, -0.78, 1.72, 0.34, 0.5, yellow)
    kit.add(kit.box((1.2, 1.3, 0.28), 0.06, 3), iron(), at=(0, 0.45, 0.42), tint=0.4)
    # The house turns on a ring.
    kit.add(kit.rod(0.62, 0.16, 48, 0.03), iron(), at=(0, 0.45, 0.68), tint=0.5)
    kit.add(kit.box((2.0, 2.2, 0.2), 0.06, 4), iron(), at=(0, 0.7, 0.83), tint=0.45)
    # A heavy round weight at the back, with stripes, and the engine cover in front of it.
    weight = [(1.05, 0.9), (1.05, 1.62), (1.2, 1.7), (1.72, 1.66), (1.9, 1.45), (1.93, 1.0), (1.86, 0.9)]
    body(kit, weight, 1.02, yellow, tint=0.55, radius=0.13, steps=5)
    kit.add(kit.box((1.5, 0.05, 0.22), 0.02, 2), warning(width=0.13), at=(0, 1.925, 1.12), tint=0.5)
    kit.add(kit.box((1.96, 1.0, 0.68), 0.1, 5), yellow, at=(0, 0.72, 1.24), tint=0.45)
    for i in range(kit.pick(5, 4, 3)):
        kit.add(kit.box((0.03, 0.5, 0.05), 0.012, 1), dark, at=(0.985, 0.78, 1.08 + 0.09 * i), tint=0.5)
    kit.add(kit.rod(0.065, 0.42, 20, 0.014), steel, at=(0.62, 1.05, 1.76), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.05), (0.075, 0.045), (0.1, 0.0), (0.0, 0.0)], 20, sharp=50), dark, at=(0.62, 1.05, 1.97), tint=0.5)
    # The cab on the left.
    cab(kit, spot((-0.5, 0.18, 0.92)), (0.94, 1.3, 1.98), yellow, sill=0.36, roof=yellow, lean=0.1)
    beacon(kit, (-0.5, 0.42, 2.86), 0.07)
    for x in (-0.78, -0.22):
        lamp(kit, (x, -0.44, 2.78), 0.075)
    # The boom rises beside the cab and bends down to the arm.
    x = 0.32
    kit.add(kit.box((0.52, 0.42, 0.56), 0.06, 3), iron(), at=(x, -0.08, 1.06), tint=0.5)
    boom = [(0.08, 0.98), (0.12, 1.24), (-0.18, 2.2), (-0.46, 2.72), (-0.72, 2.86), (-1.36, 2.62), (-1.42, 2.44), (-1.3, 2.36), (-0.74, 2.44), (-0.6, 2.3), (-0.34, 1.7), (-0.14, 0.98)]
    arm(kit, boom, 0.27, yellow, x, 0.5)
    stick = [(-1.28, 2.78), (-1.5, 2.7), (-1.78, 1.3), (-1.76, 0.78), (-1.62, 0.76), (-1.5, 1.2), (-1.22, 2.3), (-1.14, 2.62)]
    arm(kit, stick, 0.22, yellow, x, 0.6)
    for y, z in ((-0.02, 1.1), (-1.36, 2.5), (-1.68, 0.84)):
        kit.add(kit.rod(0.09, 0.42, 26, 0.02), steel, at=(x, y, z), turn=(0, 90, 0), tint=0.6)
    for side in (-0.19, 0.19):
        ram(kit, (x + side, -0.26, 1.14), (x + side, -0.52, 2.2), 0.062, iron())
    ram(kit, (x, -0.5, 2.86), (x, -1.3, 2.86), 0.062, iron())
    ram(kit, (x, -1.52, 2.42), (x, -1.86, 1.12), 0.05, iron())
    pole(kit, (x, -1.86, 1.12), (x, -1.86, 0.72), 0.05, iron(), (14, 8, 5))
    # The bucket: two curved cheeks with a skin between them, and teeth along its lip.
    count = kit.pick(10, 6, 4)
    curve = [(-1.9 + 0.62 * (1 - math.cos(math.pi * 0.62 * i / count)) - 0.0, 0.86 - 0.8 * math.sin(math.pi * 0.62 * i / count) ** 1.0) for i in range(count + 1)]
    curve = [(-1.92, 0.88), (-1.98, 0.6), (-1.92, 0.3), (-1.72, 0.12), (-1.42, 0.08), (-1.12, 0.16)]
    mouth = curve + [(-1.34, 0.5), (-1.56, 0.86)]
    for side in (-1, 1):
        kit.add(kit.plate(mouth, 0.045, 0.014, 2), iron(), at=(x + side * 0.4, 0, 0), turn=(0, 0, 90), tint=0.6)
    skin = [(y, z) for y, z in curve] + [(y + dy, z + dz) for (y, z), (dy, dz) in zip(reversed(curve), [(-0.0, 0.045), (0.0, 0.045), (0.03, 0.04), (0.045, 0.02), (0.045, 0.0), (0.045, -0.02)])]
    kit.add(kit.plate(skin, 0.8, 0.012, 1), iron(), at=(x, 0, 0), turn=(0, 0, 90), tint=0.5)
    for i in range(5):
        kit.add(kit.plate([(-0.15, -0.035), (0.09, -0.0), (0.09, 0.03), (-0.15, 0.045)], 0.085, 0.014, 2), steel, at=(x - 0.34 + 0.17 * i, -1.06, 0.17), turn=(10, 0, 90), tint=0.6)
    # Handrails and steps.
    for side in (-1, 1):
        kit.add(kit.box((0.3, 0.3, 0.05), 0.016, 2), iron(), at=(side * 0.86, -0.18, 0.75), tint=0.5)
    kit.add(kit.tube([(0.9, 0.3, 1.55), (0.9, 0.3, 1.85), (0.9, 0.42, 1.95), (0.9, 1.0, 1.95), (0.9, 1.12, 1.85), (0.9, 1.12, 1.6)], [0.026, 0.026], segments=10, along=22), dark, tint=0.5)

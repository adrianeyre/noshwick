"""A plate compactor: a heavy steel plate that shakes, an engine on springs and a long handle to push it by."""

import math

from mathutils import Matrix

from building_site import iron, pole
from kit import metal, paint, plain, rubber
from shop import put, spot


def build(kit):
    orange, dark, steel = paint("pumpkin", 0.28, edges=0.5), plain("charcoal", 0.5), metal("steel", 0.35, 0.8)
    # The plate turns up at the front and the back, so that it glides over the ground.
    sole = [(-0.62, 0.15), (-0.5, 0.03), (-0.42, 0.0), (0.16, 0.0), (0.24, 0.03), (0.34, 0.13), (0.31, 0.17), (0.2, 0.08), (-0.4, 0.08), (-0.58, 0.19)]
    kit.add(kit.plate(sole, 0.72, 0.016, 2), steel, turn=(0, 0, 90), tint=0.45)
    kit.add(kit.box((0.44, 0.36, 0.16), 0.04, 3), iron(), at=(0, -0.28, 0.15), tint=0.4)
    for x in (-0.22, 0.22):
        for y in (-0.36, 0.02):
            kit.add(kit.rod(0.055, 0.11, 16, 0.015), rubber(), at=(x, y, 0.2), tint=0.5)
    kit.add(kit.box((0.62, 0.62, 0.07), 0.025, 2), orange, at=(0, -0.16, 0.285), tint=0.5)
    # The engine, its fan cover, tank and exhaust.
    kit.add(kit.box((0.4, 0.38, 0.28), 0.06, 4), dark, at=(0, -0.16, 0.44), tint=0.5)
    for i in range(kit.pick(5, 4, 0)):
        kit.add(kit.box((0.43, 0.41, 0.014), 0.005, 1), steel, at=(0, -0.16, 0.36 + 0.045 * i), tint=0.5, density=0.6)
    kit.add(kit.rod(0.17, 0.1, 36, 0.03), orange, at=(0.24, -0.16, 0.46), turn=(0, 90, 0), tint=0.55)
    kit.add(kit.rod(0.08, 0.125, 24, 0.02), dark, at=(0.24, -0.16, 0.46), turn=(0, 90, 0), tint=0.4)
    kit.add(kit.box((0.44, 0.34, 0.15), 0.06, 5), orange, at=(0, -0.14, 0.65), tint=0.6)
    kit.add(kit.rod(0.055, 0.05, 18, 0.014), dark, at=(-0.09, -0.16, 0.74), tint=0.5)
    kit.add(kit.rod(0.075, 0.24, 22, 0.02), steel, at=(-0.27, -0.2, 0.55), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.tube([(-0.27, -0.32, 0.55), (-0.27, -0.38, 0.57), (-0.27, -0.42, 0.64)], [0.026, 0.026], segments=9, along=6), steel, tint=0.4)
    # A frame to lift it by.
    for x in (-0.31, 0.31):
        kit.add(kit.tube([(x, -0.42, 0.3), (x, -0.42, 0.7), (x, -0.36, 0.83), (x, -0.2, 0.86), (x, 0.0, 0.84), (x, 0.09, 0.72), (x, 0.1, 0.3)], [0.025, 0.025], segments=10, along=26), orange, tint=0.5)
    pole(kit, (-0.31, -0.2, 0.86), (0.31, -0.2, 0.86), 0.025, orange, (12, 7, 4))
    # The handle.
    for x in (-0.24, 0.24):
        kit.add(kit.tube([(x, 0.08, 0.3), (x, 0.22, 0.55), (x, 0.43, 0.98), (x * 0.98, 0.52, 1.13)], [0.028, 0.028], segments=10, along=12), iron(), tint=0.6)
    pole(kit, (-0.22, 0.375, 0.87), (0.22, 0.375, 0.87), 0.022, iron(), (10, 7, 4))
    pole(kit, (-0.33, 0.54, 1.15), (0.33, 0.54, 1.15), 0.034, iron(), (14, 8, 5))
    for side in (-1, 1):
        pole(kit, (side * 0.17, 0.54, 1.15), (side * 0.37, 0.54, 1.15), 0.048, rubber(), (18, 10, 6))

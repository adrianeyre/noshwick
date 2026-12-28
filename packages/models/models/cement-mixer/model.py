"""An orange cement mixer: a tilted drum in a yoke, with a motor, a tipping wheel and two road wheels."""

import math

from mathutils import Matrix

from building_site import beam, concrete, iron, pole
from kit import metal, paint, plain, rubber
from shop import put, spot


def build(kit):
    orange, steel, frame = paint("pumpkin", 0.28, edges=0.5), metal("steel", 0.3), paint("sky", 0.36, edges=0.5)
    # The drum is widest in its middle, with a toothed ring there and its mouth towards the front.
    drum = spot((0, -0.12, 1.17), (52, 0, 0))
    profile = [(0.0, -0.62), (0.26, -0.62), (0.32, -0.59), (0.55, -0.2), (0.575, -0.14), (0.575, 0.12), (0.55, 0.19), (0.37, 0.62), (0.385, 0.65), (0.37, 0.68), (0.34, 0.655), (0.5, 0.17), (0.5, -0.1), (0.22, -0.48), (0.0, -0.5)]
    put(kit, drum, kit.lathe(profile, 72, sharp=40), orange, tint=0.5)
    put(kit, drum, kit.lathe([(0.0, 0.1), (0.3, 0.11), (0.46, 0.14), (0.52, 0.17)], 40), concrete("#a9a39b"), tint=0.5)
    put(kit, drum, kit.lathe([(0.57, -0.07), (0.625, -0.06), (0.625, 0.03), (0.57, 0.04)], 72, sharp=50), iron(), tint=0.5)
    if kit.detail != "low":
        tooth = kit.add(kit.box((0.04, 0.034, 0.09), 0.008, 1), iron(), matrix=drum @ spot((0.632, 0, -0.015)), tint=0.6, density=0.6)
        back = (drum @ spot((0.632, 0, -0.015))).inverted()
        count = kit.pick(40, 26, 0)
        kit.repeat(tooth, [drum @ Matrix.Rotation(2 * math.pi * i / count, 4, "Z") @ spot((0.632, 0, -0.015)) @ back for i in range(1, count)])
        # Three blades that stir, and a drip of cement over the lip.
        for i in range(3):
            put(kit, drum @ Matrix.Rotation(2 * math.pi * i / 3 + 0.4, 4, "Z"), kit.box((0.05, 0.16, 0.5), 0.014, 2), steel, (0.4, 0, 0.32), (0, -22, 14), tint=0.5)
    for angle, long in ((-94, 0.3), (-76, 0.12)):
        turned = drum @ Matrix.Rotation(math.radians(angle), 4, "Z")
        put(kit, turned, kit.tube([(0.35, 0, 0.62), (0.385, 0, 0.69), (0.41, 0, 0.6), (0.41 + long * 0.42, 0, 0.6 - long)], [0.075, 0.08, 0.06, 0.035], segments=9, along=9), concrete("#a9a39b"), tint=0.55)
    # The yoke that holds it, on two uprights.
    count = kit.steps(26, 9)
    yoke = [(0.72 * math.cos(math.pi * i / count), 0.0, -0.72 * math.sin(math.pi * i / count) * 0.92) for i in range(count + 1)]
    put(kit, drum, kit.tube(yoke, [0.05, 0.05], segments=12, along=count), frame, tint=0.5)
    for side in (-1, 1):
        kit.add(kit.rod(0.09, 0.14, 24, 0.02), steel, at=(side * 0.68, -0.12, 1.17), turn=(0, 90, 0), tint=0.6)
        beam(kit, (side * 0.7, -0.12, 1.2), (side * 0.62, -0.72, 0.06), 0.08, 0.08, frame, 0.02, 0.55)
        beam(kit, (side * 0.7, -0.12, 1.2), (side * 0.6, 0.55, 0.34), 0.08, 0.08, frame, 0.02, 0.5)
        beam(kit, (side * 0.62, -0.7, 0.1), (side * 0.6, 0.55, 0.34), 0.07, 0.07, frame, 0.018, 0.45)
        kit.add(kit.box((0.2, 0.2, 0.05), 0.018, 2), iron(), at=(side * 0.62, -0.74, 0.03), tint=0.5)
        # The road wheels at the back.
        tyre = [(0.15, -0.055), (0.24, -0.075), (0.29, -0.05), (0.3, 0.0), (0.29, 0.05), (0.24, 0.075), (0.15, 0.055)]
        kit.add(kit.lathe(tyre, 48, sharp=60), rubber(), at=(side * 0.66, 0.6, 0.3), turn=(0, 90, 0), tint=0.5)
        kit.add(kit.lathe([(0.0, 0.06), (0.06, 0.06), (0.07, 0.03), (0.15, 0.02), (0.165, 0.055), (0.18, 0.04), (0.18, -0.04), (0.0, -0.045)], 32, sharp=50), paint("cream", 0.35), at=(side * 0.66, 0.6, 0.3), turn=(0, side * 90, 0), tint=0.6)
    pole(kit, (-0.66, 0.6, 0.3), (0.66, 0.6, 0.3), 0.035, iron())
    pole(kit, (-0.62, -0.6, 0.27), (0.62, -0.6, 0.27), 0.035, frame)
    # The motor in its box behind the drum.
    kit.add(kit.box((0.5, 0.36, 0.4), 0.06, 4), frame, at=(0, 0.72, 0.68), tint=0.6)
    kit.add(kit.box((0.36, 0.05, 0.22), 0.02, 2), iron(), at=(0, 0.9, 0.7), tint=0.4)
    for i in range(kit.pick(4, 3, 0)):
        kit.add(kit.box((0.32, 0.04, 0.02), 0.008, 1), steel, at=(0, 0.925, 0.63 + 0.05 * i), tint=0.6, density=0.6)
    beam(kit, (0, 0.62, 0.34), (0, 0.62, 0.6), 0.2, 0.1, frame, 0.02, 0.4)
    pole(kit, (-0.6, 0.55, 0.36), (0.6, 0.55, 0.36), 0.035, frame)
    # The wheel that tips it.
    wheel = spot((0.76, -0.12, 1.17), (0, 90, 0))
    kit.add(kit.ring(0.27, 0.024, 48, 9), paint("barn red", 0.3), matrix=wheel @ spot((0, 0, -0.0)), tint=0.5)
    for i in range(3):
        a = 2 * math.pi * i / 3 + 0.5
        pole(kit, (0, 0, 0), (0.27 * math.cos(a), 0.27 * math.sin(a), 0), 0.02, paint("barn red", 0.3), (10, 6, 4), matrix=wheel)

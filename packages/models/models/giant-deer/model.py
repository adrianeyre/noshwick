"""A giant deer, whose antlers were as wide as a room. It lived beside people of the Stone Age."""

import math

from creatures import coat, leg
from garden import small_eyes
from kit import plain
from shop import HERE, put, spot
from snow import along, ear, muzzle, nub, pelt
from stoneage import bone, outline


def build(kit):
    fur, pale, dark = pelt("#a9704a", "#d9b791", 1.25, 0.25), pelt("#ecd9bd"), plain("#4a3b3a", 0.6)
    body = [((0, 0.85, 1.72), (0.8, 0.8, 0.86)), ((0, 0.2, 1.7), (0.82, 0.9, 0.92)), ((0, -0.5, 1.82), (0.78, 0.8, 1.0)), ((0, -0.86, 2.12), (0.52, 0.56, 0.66)), ((0, -1.12, 2.5), (0.4, 0.44, 0.5))]
    kit.add(kit.blob(along(body, 4), 0.034, 18, kit.pick(4600, 1700, 420)), fur, tint=0.5, grain=1)
    kit.add(kit.blob([((0, -0.92, 1.72), (0.5, 0.36, 0.7)), ((0, -1.1, 2.08), (0.4, 0.3, 0.5))], 0.026, 9, kit.pick(1000, 380, 110)), pale, tint=0.6)
    head = along([((0, -1.24, 2.76), (0.44, 0.48, 0.44)), ((0, -1.56, 2.62), (0.3, 0.36, 0.3)), ((0, -1.8, 2.52), (0.26, 0.24, 0.25))], 3)
    kit.add(kit.blob(head, 0.016, 9, kit.pick(1900, 700, 180)), fur, tint=0.55, density=1.4)
    muzzle(kit, (0, -1.93, 2.56), 0.09)
    small_eyes(kit, [((side * 0.18, -1.42, 2.8), (side, -0.7, 0.1)) for side in (-1, 1)], 1.15)
    for side in (-1, 1):
        ear(kit, (side * 0.32, -1.08, 2.86), (0.18, 0.08, 0.36), fur, "#e7c9ae", (0, side * 72, side * 12), True)
        for y, knee in ((-0.56, 0.02), (0.86, 0.16)):
            leg(kit, [(side * 0.14, y, 1.78), (side * 0.23, y, 1.36), (side * 0.27, y + knee, 0.8), (side * 0.27, y + knee * 0.2, 0.12)], [0.16, 0.17 if y > 0 else 0.15, 0.095, 0.08], fur, dark, 0.11, True)
        # Broad antlers like open hands.
        s = side
        palm = [(0.0, 0.0), (0.16, 0.02), (0.44, 0.26), (0.78, 0.36), (1.18, 0.3), (0.98, 0.5), (1.28, 0.62), (0.98, 0.7), (1.12, 0.95), (0.8, 0.84), (0.78, 1.08), (0.58, 0.8), (0.4, 0.92), (0.38, 0.62), (0.14, 0.34), (0.0, 0.16)]
        shape = outline(palm, kit.pick(4, 2, 1))
        if s < 0:
            shape = [(-x, z) for x, z in reversed(shape)]
        b = spot((s * 0.12, -1.14, 2.94), (12, 0, s * 14))
        plate = kit.plate(shape, 0.09, 0.04, 2)
        put(kit, b, plate, bone(), tint=0.5)
        put(kit, b, nub(kit, (0.16, 0.16, 0.12), 14), bone(), (0, 0, 0.02), tint=0.4)
        put(kit, b, kit.tube([(s * 0.05, -0.02, 0.08), (s * 0.1, -0.26, 0.12), (s * 0.12, -0.4, 0.3)], [0.05, 0.04, 0.012], 10, 8), bone(), tint=0.5)
    kit.add(kit.blob([((0, 1.24, 1.86), (0.2, 0.2, 0.2)), ((0, 1.32, 1.68), (0.17, 0.17, 0.3))], 0.02, 7, kit.pick(500, 200, 70)), pale, tint=0.6)

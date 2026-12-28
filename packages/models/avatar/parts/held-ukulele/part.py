"""A ukulele held by its neck, with its strings to the front."""

import math

from held import TEXTURES, Holder, silver, timber  # noqa: F401
from kit import plain
from mathutils import Vector
from tailor import loop

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    wood_, dark = timber("#c9843f"), timber("#5a3524")
    # The neck goes through the fist, and the body hangs below it.
    hold.add(kit.box((0.026, 0.02, 0.26), 0.007, 2), wood_, at=(0, 0.002, 0.02), density=0.9)
    hold.add(kit.box((0.027, 0.006, 0.24), 0.002, 1), dark, at=(0, -0.0115, 0.01), density=0.9)
    hold.plate([(-0.015, 0.0), (0.015, 0.0), (0.024, 0.03), (0.021, 0.075), (0.0, 0.082), (-0.021, 0.075), (-0.024, 0.03)], 0.015, dark, at=(0, 0.003, 0.142), density=1.0)
    for x in (-1, 1):
        for z in kit.pick((0.17, 0.2), (0.17, 0.2), ()):
            hold.tube([(x * 0.018, 0.003, z), (x * 0.034, 0.003, z)], [0.0035, 0.0035], silver(), segments=8, along=2)
            hold.ball((0.012, 0.012, 0.016), plain("#f6ecd2", 0.4), at=(x * 0.038, 0.003, z), segments=10)
    count, middle = kit.pick(44, 24, 12), -0.205
    def outline(more=0.0):
        points = []
        for j in range(count):
            a = 2 * math.pi * j / count
            # Two rounds with a waist between them. The lower one is larger.
            z = math.cos(a) * 0.105
            r = 0.052 + 0.012 * math.cos(2 * a) - 0.012 * math.cos(a)
            points.append((math.sin(a) * (r * 1.12 + more), z + math.cos(a) * more))
        return points
    hold.plate(outline(), 0.046, wood_, radius=0.006, at=(0, 0.006, middle), density=1.2, tint=0.6)
    for y in kit.pick((-0.0165, 0.0285), (-0.0165, 0.0285), (-0.0165,)):
        hold.add(loop(kit, [Vector((x, y, middle + z)) for x, z in outline(0.0005)], 0.0036), plain("#f6ecd2", 0.5), density=0.8)
    hold.add(kit.rod(0.0225, 0.003, 26, 0.001), dark, at=(0, -0.0175, middle + 0.022), turn=(90, 0, 0), density=1.2, tint=0.1)
    hold.add(kit.ring(0.0235, 0.0028, 28, 6), plain("#f6ecd2", 0.5), at=(0, -0.018, middle + 0.022), turn=(90, 0, 0))
    hold.add(kit.box((0.046, 0.009, 0.011), 0.003, 1), dark, at=(0, -0.02, middle - 0.05))
    if kit.detail != "low":
        for x in (-0.0082, -0.0028, 0.0028, 0.0082):
            hold.tube([(x * 1.2, -0.0245, middle - 0.05), (x, -0.0165, 0.13)], [0.0009, 0.0009], silver(), segments=5, along=2, density=0.5)
        for z in kit.pick((0.09, 0.055, 0.015, -0.03, -0.075), (0.09, 0.0, -0.075), ()):
            hold.add(kit.box((0.0275, 0.003, 0.0022), 0.0005, 1), silver(), at=(0, -0.0148, z), density=0.6)

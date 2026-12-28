"""A cherry red stand mixer: a bullet-shaped head over a steel bowl of cake mix."""

import math

from mathutils import Matrix

from city import bowl, shell
from kit import plain
from kitchen import ceramic, chrome, enamel, knob, turned, upright


def build(kit):
    red, steel, cream, dark = enamel("barn red", 0.14), chrome(), ceramic(), plain("charcoal", 0.6)
    # The foot: a broad slab with a round front, on rubber feet.
    steps = kit.pick(20, 12, 7)
    outline = [(0.46, -0.86), (-0.46, -0.86)] + [(-0.5 * math.cos(math.pi * i / steps), 0.42 + 0.46 * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    data = kit.plate(outline, 0.15, 0.05, 4)
    kit.add(data, red, matrix=Matrix.Translation((0, 0, 0.115)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.5)
    for x, y in ((-0.34, 0.7), (0.34, 0.7), (-0.34, -0.5), (0.34, -0.5)):
        kit.add(kit.rod(0.07, 0.06, 18, 0.015), dark, at=(x, y, 0.03), density=0.5)
    # The column leans back and carries the head.
    column = [(0.33, 0.15), (0.84, 0.15), (0.86, 0.5), (0.78, 1.0), (0.72, 1.25), (0.26, 1.25), (0.36, 0.95), (0.42, 0.55)]
    kit.add(kit.plate(column, 0.46, 0.11, 5), red, turn=(0, 0, 90), tint=0.52, grain=2)
    head = [(-0.86, 1.33, 0.1, 0.1, 0.9), (-0.82, 1.33, 0.19, 0.18, 0.9), (-0.6, 1.33, 0.27, 0.25, 0.9), (-0.1, 1.33, 0.3, 0.28, 0.86), (0.45, 1.33, 0.285, 0.27, 0.86), (0.78, 1.3, 0.2, 0.2, 0.9), (0.86, 1.29, 0.09, 0.09, 0.9)]
    kit.add(kit.box((0.1, 0.1, 0.1), 0.02, 1), dark, at=(0, 0.5, 1.2), density=0.2)
    shell(kit, head, red, 0.55, 44)
    kit.add(kit.box((0.022, 1.1, 0.07), 0.01, 2), steel, at=(-0.297, 0.0, 1.33), tint=0.6)
    kit.add(kit.box((0.022, 1.1, 0.07), 0.01, 2), steel, at=(0.297, 0.0, 1.33), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.05), (0.07, 0.045), (0.105, 0.02), (0.11, -0.03)], 28, sharp=50), steel, matrix=upright((0, -0.86, 1.33)), tint=0.6)
    knob(kit, turned((0.28, 0.42, 1.24)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), 0.075, cream)
    # The beater and the bowl.
    y = -0.4
    kit.add(kit.rod(0.13, 0.12, 30, 0.03), steel, at=(0, y, 1.07), tint=0.5)
    kit.add(kit.rod(0.04, 0.4, 16, 0.01), steel, at=(0, y, 0.86), tint=0.6)
    outside = bowl(0.2, 0.22, 0.47, 0.86, kit.pick(10, 6, 4))
    inside = [(0.49, 0.875), (0.485, 0.89), (0.455, 0.88), (0.44, 0.7)]
    kit.add(kit.lathe([(0.0, 0.2), (0.24, 0.2), (0.24, 0.225), *outside, *inside], 64, sharp=50), steel, at=(0, y, 0), tint=0.55)
    kit.add(kit.lathe([(0.0, 0.8), (0.1, 0.79), (0.22, 0.75), (0.34, 0.765), (0.452, 0.74)], 44), plain("#f6dd9c", 0.45, 6.0, 0.004), at=(0, y, 0), tint=0.6)
    kit.add(kit.tube([(0.47, y, 0.76), (0.545, y, 0.72), (0.55, y, 0.56), (0.46, y, 0.47)], [0.03, 0.034, 0.03], segments=14, along=20), steel, tint=0.6)

"""A mint green microwave with a bowl of popcorn seen through its door, buttons and a clock."""

import math

from mathutils import Matrix

from city import glass
from kit import paint, plain
from kitchen import chrome, crumb, enamel, handle, knob, upright
from school import lettering


def build(kit):
    mint, dark, cream, steel = enamel("duck egg"), plain("charcoal", 0.5), enamel("cream"), chrome()
    kit.add(kit.box((1.84, 1.14, 1.02), 0.09, 5), mint, at=(0, 0.03, 0.6), tint=0.5)
    for x in (-0.72, 0.72):
        for y in (-0.38, 0.44):
            kit.add(kit.rod(0.075, 0.1, 18, 0.02), dark, at=(x, y, 0.05), density=0.5)
    front = -0.55
    # The door, whose window shows a lit inside with a bowl on its plate.
    kit.add(kit.box((1.26, 0.09, 0.86), 0.05, 4), cream, at=(-0.24, front, 0.6), tint=0.6)
    kit.add(kit.box((1.02, 0.05, 0.62), 0.05, 4), dark, at=(-0.27, front - 0.03, 0.6), tint=0.4)
    kit.add(kit.box((0.92, 0.05, 0.52), 0.04, 4), paint("#f4b65a", 0.35, edges=0), at=(-0.27, front - 0.036, 0.6), tint=0.5)
    kit.add(kit.box((0.8, 0.03, 0.035), 0.012, 2), glass("#9cc7cf", "#d8eef0"), at=(-0.27, front - 0.055, 0.42), tint=0.6)
    bowl = [(-0.2, 0.62), (0.2, 0.62), (0.17, 0.53), (0.1, 0.45), (-0.1, 0.45), (-0.17, 0.53)]
    kit.add(kit.plate(bowl, 0.05, 0.018, 2), paint("barn red", 0.2), at=(-0.27, front - 0.05, 0), tint=0.6)
    for i in range(kit.pick(15, 11, 5)):
        row = 0 if i < 7 else 1 if i < 12 else 2
        within = i - (0, 7, 12)[row]
        x = -0.27 + (within - (3, 2, 1)[row]) * 0.056
        kit.add(kit.ball((0.075, 0.05, 0.07), 10), crumb("#fff0c8", "#f2c667"), at=(x, front - 0.052, 0.64 + row * 0.05), mask=0.2, tint=0.4 + (i * 7 % 5) / 12, density=0.7)
    handle(kit, Matrix.Translation((0.33, front - 0.035, 0.6)), 0.68, steel, 0.1, 0.03, sideways=False)
    # The panel: a clock, six buttons and a dial.
    kit.add(kit.box((0.4, 0.07, 0.86), 0.04, 3), cream, at=(0.64, front, 0.6), tint=0.55)
    kit.add(kit.box((0.31, 0.04, 0.15), 0.02, 2), dark, at=(0.64, front - 0.03, 0.91), tint=0.4)
    if kit.detail != "low":
        lettering(kit, "12 45", Matrix.Translation((0.64, front - 0.054, 0.91)), 0.062, paint("#8ff0b0", 0.3, edges=0), 0.2, 0.012, gap=0.2)
    for i in range(6):
        kit.add(kit.box((0.085, 0.04, 0.07), 0.014, 2), paint(("sky", "sunshine", "leaf")[i % 3], 0.35), at=(0.535 + 0.105 * (i % 3), front - 0.035, 0.75 - 0.1 * (i // 3)), tint=0.6, density=0.8)
    knob(kit, upright((0.64, front - 0.03, 0.4)), 0.105, enamel("barn red"), "cream")
    # Vents on both sides and at the back.
    for side in (-1, 1):
        for i in range(5):
            kit.add(kit.box((0.02, 0.5, 0.03), 0.008, 1), dark, at=(side * 0.918, 0.12, 0.5 + 0.08 * i), density=0.6)
    for i in range(6):
        kit.add(kit.box((1.1, 0.02, 0.03), 0.008, 1), dark, at=(0, 0.6, 0.4 + 0.08 * i), density=0.6)

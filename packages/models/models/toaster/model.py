"""A rounded retro toaster in duck egg blue, with two slices of toast popping up."""

import math

from kit import paint, plain
from kitchen import chrome, crumb, enamel, knob, upright


def build(kit):
    blue, steel, dark = enamel("duck egg"), chrome(), plain("charcoal", 0.6)
    # An end view with a round top, drawn out to the toaster's length.
    steps = kit.pick(16, 9, 5)
    side = [(-0.3, 0.08), *[(-0.3 * math.cos(math.pi * i / steps) ** 1, 0.36 + 0.29 * math.sin(math.pi * i / steps) ** 0.7) for i in range(steps + 1)], (0.3, 0.08)]
    kit.add(kit.plate(side, 1.0, 0.07, 4), blue, turn=(0, 0, 90), tint=0.5, grain=1)
    kit.add(kit.box((1.03, 0.66, 0.08), 0.03, 3), steel, at=(0, 0, 0.085), tint=0.5)
    for x in (-0.4, 0.4):
        for y in (-0.23, 0.23):
            kit.add(kit.rod(0.045, 0.06, 16, 0.012), dark, at=(x, y, 0.03), density=0.5)
    # The slots, with a steel rim around both.
    kit.add(kit.box((0.76, 0.36, 0.04), 0.018, 3), steel, at=(0, 0, 0.65), tint=0.6)
    for y in (-0.09, 0.09):
        kit.add(kit.box((0.66, 0.1, 0.03), 0.012, 2), dark, at=(0, y, 0.662), tint=0.4, density=0.7)
        slice_ = [(-0.27, 0.45), (0.27, 0.45), (0.27, 0.7), (0.3, 0.75), (0.285, 0.8), (0.22, 0.83), (-0.22, 0.83), (-0.285, 0.8), (-0.3, 0.75), (-0.27, 0.7)]
        inner = [(x * 0.86, 0.45 if z < 0.5 else z - 0.028) for x, z in slice_]
        kit.add(kit.plate(slice_, 0.066, 0.016, 2), crumb("#e9b566", "#a8632b"), at=(0, y, 0.0), mask=1.0, tint=0.45 + y)
        kit.add(kit.plate(inner, 0.076, 0.012, 1), crumb("#e9b566", "#a8632b"), at=(0, y, 0.0), mask=0.25, tint=0.6, density=0.9)
    # The lever at one end, and a dial with a light at the front.
    kit.add(kit.box((0.03, 0.05, 0.36), 0.01, 1), dark, at=(0.505, 0, 0.35), density=0.6)
    kit.add(kit.box((0.09, 0.2, 0.06), 0.024, 3), steel, at=(0.535, 0, 0.45), tint=0.6)
    knob(kit, upright((0.27, -0.302, 0.27)), 0.07, enamel("cream"))
    kit.add(kit.ball((0.045, 0.03, 0.045), 14), paint("pumpkin", 0.15, edges=0), at=(0.12, -0.302, 0.27), tint=0.7, density=0.7)
    # A steel trim line along both sides.
    for y in (-0.304, 0.304):
        kit.add(kit.box((0.88, 0.018, 0.022), 0.008, 2), steel, at=(0, y, 0.4), tint=0.6, density=0.8)

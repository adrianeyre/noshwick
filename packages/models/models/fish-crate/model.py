"""A blue crate of fresh fish on crushed ice."""

import random

from harbour import fish
from kit import paint, plain
from shop import spot


def build(kit):
    blue = paint("#3f8fd0", 0.45, edges=0.5)
    w, d, h = 1.16, 0.81, 0.43
    # Four walls with a rolled rim, and a floor.
    kit.add(kit.box((w - 0.06, d - 0.06, 0.05), 0.012, 2), blue, at=(0, 0, 0.045), tint=0.4, density=0.5)
    for side in (-1, 1):
        kit.add(kit.box((w, 0.05, h - 0.02), 0.014, 2), blue, at=(0, side * (d / 2 - 0.035), h / 2 + 0.01), tint=0.5)
        kit.add(kit.box((0.05, d - 0.08, h - 0.022), 0.014, 2), blue, at=(side * (w / 2 - 0.028), 0, h / 2 + 0.01), tint=0.5)
        kit.add(kit.box((w + 0.03, 0.09, 0.06), 0.022, 3), blue, at=(0, side * (d / 2 - 0.035), h), tint=0.65)
        kit.add(kit.box((0.09, d - 0.08, 0.058), 0.022, 3), blue, at=(side * (w / 2 - 0.028), 0, h), tint=0.65)
        # Ribs, hand holes and a cream label.
        for x in (-0.46, -0.3, 0.3, 0.46):
            kit.add(kit.box((0.04, 0.04, h - 0.1), 0.012, 1), blue, at=(x, side * (d / 2 - 0.004), h / 2 - 0.01), tint=0.6, density=0.6)
        kit.add(kit.box((0.42, 0.02, 0.17), 0.008, 1), plain("cream", 0.6), at=(0, side * (d / 2 - 0.006), 0.21), tint=0.7)
        if kit.detail != "low":
            mark = [(-0.13, 0.0), (-0.05, 0.05), (0.05, 0.03), (0.12, 0.055), (0.12, -0.055), (0.05, -0.03), (-0.05, -0.05)]
            kit.add(kit.plate(mark, 0.014, 0.004, 1), plain("#3f8fd0", 0.5), at=(0, side * (d / 2 + 0.006), 0.21), tint=0.4)
        kit.add(kit.box((0.02, 0.26, 0.09), 0.009, 2), plain("#1f3f63", 0.7), at=(side * (w / 2 + 0.002), 0, 0.28), tint=0.5)
        for x in (-0.48, 0.48):
            kit.add(kit.box((0.12, 0.12, 0.04), 0.012, 1), blue, at=(x, side * 0.32, 0.02), tint=0.4, density=0.5)
    # Ice: many soft lumps melted into one bed.
    shuffle = random.Random(4)
    lumps = [((0, 0, 0.32), (1.12, 0.78, 0.2))]
    for i in range(12):
        for j in range(8):
            lumps.append((((i - 5.5) * 0.089 + shuffle.uniform(-0.02, 0.02), (j - 3.5) * 0.088 + shuffle.uniform(-0.02, 0.02), 0.39 + shuffle.uniform(-0.015, 0.02)), shuffle.uniform(0.09, 0.14)))
    kit.add(kit.blob(lumps, 0.016, 2, kit.pick(3600, 1200, 200)), plain("#e3f3f8", 0.22, 12.0, 0.006), tint=0.7)
    looks = [("#5f9fc4", "#f0f4f2"), ("#ee8a6a", "#fbe3d0"), ("#6d8fb0", "#eef2ee"), ("#e9b84c", "#fdf0cf")]
    for i, (back, belly) in enumerate(looks):
        turn = 84 + (i % 2) * 180 + shuffle.uniform(-7, 7)
        fish(kit, spot((-0.4 + 0.265 * i, 0.02 * (-1) ** i, 0.378 + 0.026 * (i % 2)), (0, 0, turn)), 0.66, back, belly, 0.8)

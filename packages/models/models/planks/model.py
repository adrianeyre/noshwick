"""A stack of scaffold boards on two bearers, with steel bands round their ends."""

import random

from kit import metal, plain, wood


def build(kit):
    shuffle = random.Random(8)
    steel = metal("steel", 0.34, 0.8)
    for x in (-0.85, 0.85):
        kit.add(kit.box((0.13, 0.84, 0.1), 0.016, 2), wood("dark oak"), at=(x, 0, 0.05), tint=0.4)
    layers = [(3, 0.15), (3, 0.245), (3, 0.34), (2, 0.435)]
    for layer, (count, z) in enumerate(layers):
        for i in range(count):
            shift = shuffle.uniform(-0.05, 0.05)
            y = (i - (count - 1) / 2) * 0.285 + (0.03 if layer == 3 else 0)
            turn = shuffle.uniform(-1, 1) if layer < 3 else shuffle.uniform(-2.6, 2.6)
            tone = shuffle.choice(["oak", "#cf9a63", "#b57c48"])
            kit.add(kit.box((2.66, 0.268, 0.082), 0.014, 2, 0.003), wood(tone), at=(shift, y, z), turn=(0, 0, turn), tint=shuffle.uniform(0.25, 0.75))
            for side in (-1, 1):
                kit.add(kit.box((0.075, 0.274, 0.088), 0.015, 2), steel, at=(shift + side * 1.27, y + side * 1.27 * turn * 0.01745, z), turn=(0, 0, turn), tint=0.55, density=0.8)
    # Straps that hold the lower layers together.
    for x in (-0.45, 0.45):
        for y in (-0.43, 0.43):
            kit.add(kit.box((0.07, 0.012, 0.3), 0.004, 1), plain("sky", 0.6), at=(x, y, 0.245), density=0.7)
        kit.add(kit.box((0.07, 0.86, 0.012), 0.004, 1), plain("sky", 0.6), at=(x, 0, 0.388), density=0.7)

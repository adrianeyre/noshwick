"""A wooden tray of seedlings in little clay pots, with one plant label."""

import random

from mathutils import Matrix

from garden import clay_pot, leaf, leaf_skin, stem
from kit import wood
from shop import HERE, put, spot, stock


def seedling(kit, base):
    """A stem with two pairs of leaves."""
    kit.double_sided = True
    kit.add(stem(kit, [(0, 0, 0), (0, 0, 0.14)], 0.011, (6, 4, 3), (1, 1, 1)), leaf_skin("#62a33b", "#97c950"), matrix=base, tint=0.6)
    for i in range(kit.pick(6, 6, 4)):
        low = i < 3
        data, mask = leaf(kit, 0.36, 0.15, 0.2)
        kit.add(data, leaf_skin("#4a8b38", "#77b341") if low else leaf_skin("#5d9f3b", "#97c950"), mask=mask, matrix=base @ spot((0, 0, 0.09 if low else 0.135), (0, -22 if low else -48, i * 120 + (0 if low else 60)), 0.125 if low else 0.09), tint=0.5, shelter=0.3)


def build(kit):
    shuffle = random.Random(3)
    oak, dark = wood("oak"), wood("dark oak")
    for y in (-0.34, 0.0, 0.34):
        kit.add(kit.box((1.12, 0.09, 0.035), 0.01, 2), dark, at=(0, y, 0.0175))
    for y in (-0.285, -0.095, 0.095, 0.285):
        kit.add(kit.box((1.12, 0.175, 0.03), 0.008, 2), oak, at=(0, y, 0.05))
    for side in (-1, 1):
        kit.add(kit.box((1.18, 0.04, 0.17), 0.014), oak, at=(0, side * 0.375, 0.13))
        kit.add(kit.box((0.045, 0.71, 0.17), 0.014), oak, at=(side * 0.565, 0, 0.13))
        kit.add(kit.box((0.05, 0.71, 0.05), 0.014), dark, at=(side * 0.565, 0, 0.265))
        for y in (-0.33, 0.33):
            kit.add(kit.box((0.04, 0.05, 0.1), 0.01), dark, at=(side * 0.565, y, 0.21))
    places = [(x, y) for y in (-0.18, 0.18) for x in (-0.375, -0.125, 0.125, 0.375)]
    stock(kit, lambda base: clay_pot(kit, base, 0.112, 0.2, segments=28), [spot((x, y, 0.065), (0, 0, shuffle.uniform(0, 360))) for x, y in places])
    stock(kit, lambda base: seedling(kit, base), [spot((x, y, 0.225), (shuffle.uniform(-6, 6), shuffle.uniform(-6, 6), shuffle.uniform(0, 360)), shuffle.uniform(0.95, 1.25)) for x, y in places])
    label = spot((-0.05, -0.3, 0.2), (-12, 0, 4))
    put(kit, label, kit.plate([(-0.03, -0.02), (0.03, -0.02), (0.03, 0.17), (0.02, 0.185), (-0.02, 0.185), (-0.03, 0.17)], 0.012, 0.004), wood("cream", painted=True), tint=0.8)
    put(kit, label, kit.box((0.034, 0.004, 0.012), 0.001, 1), wood("barn red", painted=True), (0, -0.008, 0.15))
    put(kit, label, kit.box((0.034, 0.004, 0.008), 0.001, 1), wood("leaf", painted=True), (0, -0.008, 0.125))

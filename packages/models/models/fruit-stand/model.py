"""A greengrocer's stand: four sloping crates of fruit and vegetables under a striped blind."""

import math
import random

from city import awning
from kit import paint, plain, wood
from plants import greenery
from shop import HERE, fruit, put, spot, stock


def build(kit):
    shuffle = random.Random(8)
    oak, dark = wood("oak"), wood("dark oak")
    # The table: legs, a cloth-green front and a sloping bed.
    for x in (-1.32, 1.32):
        for y, z in ((-0.56, 0.62), (0.56, 1.86)):
            kit.add(kit.box((0.09, 0.09, z), 0.016, 2), dark, at=(x, y, z / 2), tint=0.5)
        kit.add(kit.box((0.07, 1.1, 0.09), 0.014, 2), dark, at=(x, 0, 0.16), tint=0.55)
    kit.add(kit.box((2.62, 1.06, 0.05), 0.014, 1), oak, at=(0, 0, 0.18), tint=0.5)
    kit.add(kit.box((2.6, 0.05, 0.36), 0.014, 2), paint("deep leaf", 0.45, edges=0.6), at=(0, -0.57, 0.42), tint=0.5)
    for i in range(kit.pick(7, 7, 0)):
        kit.add(kit.box((0.02, 0.014, 0.34), 0.004, 1), plain("#2c5a2b", 0.6), at=(-1.11 + 0.37 * i, -0.597, 0.42), tint=0.5)
    # Stock crates on the shelf beneath, seen from the back and sides.
    for x in (-0.86, 0.0, 0.86):
        kit.add(kit.box((0.78, 0.7, 0.32), 0.016, 2), oak, at=(x, 0.12, 0.37), tint=0.3 + 0.2 * abs(x))
    bed = spot((0, -0.02, 0.84), (20, 0, 0))
    put(kit, bed, kit.box((2.64, 1.16, 0.05), 0.014, 1), oak, (0, 0, -0.1), tint=0.4)
    for x in (-1.31, -0.655, 0.0, 0.655, 1.31):
        put(kit, bed, kit.box((0.045, 1.16, 0.2), 0.014, 2), oak, (x, 0, 0.0), tint=0.6)
    for y in (-0.58, 0.58):
        put(kit, bed, kit.box((2.68, 0.045, 0.2), 0.014, 2), oak, (0, y, 0.0), tint=0.55)
    put(kit, bed, kit.box((2.6, 1.12, 0.1), 0.01, 1), plain("#4d5a2c", 0.8), (0, 0, -0.02), tint=0.3, density=0.3)

    def heap(make, x, size, squash=1.0, turn=False):
        """Fruit packed in rows, two layers deep."""
        places = []
        across, along = int(0.6 / size), int(1.08 / size)
        for layer in range(2):
            for i in range(across - layer):
                for j in range(along - layer):
                    at = (x + (i - (across - layer - 1) / 2) * 0.6 / across, (j - (along - layer - 1) / 2) * 1.08 / along, 0.08 + layer * size * 0.62 * squash)
                    places.append(bed @ spot((at[0] + shuffle.uniform(-0.01, 0.01), at[1] + shuffle.uniform(-0.01, 0.01), at[2]), (shuffle.uniform(-25, 25), shuffle.uniform(-25, 25), 0 if turn else shuffle.uniform(0, 360))))
        stock(kit, make, places)

    ball = kit.pick(16, 18, 32)

    def apple(b):
        outline = [(0.0, 0.055), (0.03, 0.075), (0.075, 0.075), (0.1, 0.03), (0.1, -0.02), (0.07, -0.075), (0.0, -0.08)]
        put(kit, b, kit.lathe(outline if kit.detail != "low" else outline[1::2], ball, sharp=180), fruit("#cf2a20", "#ec7a3a"), tint=0.5)
        if kit.detail != "low":
            put(kit, b, kit.tube([(0, 0, 0.05), (0.015, 0, 0.12)], [0.009, 0.011], segments=5, along=2), dark, tint=0.5)

    def orange(b):
        put(kit, b, kit.ball((0.2, 0.2, 0.19), ball), fruit("pumpkin", "#f59a35", 0.4, 1.0), tint=0.5)
        if kit.detail != "low":
            put(kit, b, kit.ball((0.035, 0.035, 0.012), 8), greenery(), (0, 0, 0.094), tint=0.5)

    def lemon(b):
        outline = [(0.0, 0.135), (0.025, 0.125), (0.06, 0.09), (0.088, 0.03), (0.088, -0.03), (0.06, -0.09), (0.02, -0.122), (0.0, -0.127)]
        put(kit, b, kit.lathe(outline if kit.detail != "low" else outline[::2], ball, sharp=180), fruit("sunshine", "#fbd45f", 0.4, 1.0), (0, 0, 0), (90, 0, 0), tint=0.5)

    def pear(b):
        outline = [(0.0, 0.13), (0.03, 0.12), (0.048, 0.075), (0.062, 0.03), (0.092, -0.03), (0.088, -0.075), (0.05, -0.105), (0.0, -0.105)]
        put(kit, b, kit.lathe(outline if kit.detail != "low" else outline[1::2], ball, sharp=180), fruit("#9cbf3f", "#d8d45e"), (0, 0, 0.02), (70, 0, 0), tint=0.5)

    heap(apple, -0.98, 0.2)
    heap(orange, -0.328, 0.2)
    heap(pear, 0.328, 0.21)
    heap(lemon, 0.98, 0.21, 0.9, True)
    # A price on a stick in each crate.
    for i, x in enumerate((-0.98, -0.328, 0.328, 0.98)):
        flag = bed @ spot((x, 0.46, 0.3), (-20, 0, 0))
        put(kit, flag, kit.box((0.28, 0.025, 0.2), 0.012, 2), plain("cream", 0.5), (0, 0, 0.06), tint=0.6)
        put(kit, flag, kit.rod(0.055, 0.03, 22, 0.006), plain(("barn red", "pumpkin", "leaf", "sunshine")[i], 0.45), (-0.06, 0, 0.06), (90, 0, 0), tint=0.6)
        for k, wide in enumerate((0.09, 0.07)):
            put(kit, flag, kit.box((wide, 0.03, 0.02), 0.004, 1), plain("charcoal", 0.5), (0.06, 0, 0.085 - 0.05 * k), tint=0.6)
        put(kit, flag, kit.rod(0.012, 0.3, 8), dark, (0, 0.01, -0.14), tint=0.5)
    # The blind.
    kit.add(kit.box((2.74, 0.08, 0.1), 0.02, 2), dark, at=(0, 0.56, 1.8), tint=0.5)
    for x in (-1.3, 1.3):
        kit.add(kit.tube([(x, 0.56, 1.4), (x, -0.12, 1.6)], [0.02, 0.02], segments=8, along=2), dark, tint=0.55)
    awning(kit, 2.78, 0.98, 0.24, (0, 0.62, 1.88), "leaf", "cream", 0.31)

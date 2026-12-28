"""A low lacquered table laid for tea, with a teapot, three cups and a plate of dumplings."""

import math

from kit import wood
from shop import HERE, put, spot, stock
from sushi import bamboo, chopsticks, dish, dumpling, glaze, lacquer


def teapot(kit, base):
    blue = glaze("#2f6f9f")
    put(kit, base, kit.lathe([(0.0, 0.0), (0.12, 0.0), (0.19, 0.06), (0.21, 0.13), (0.18, 0.21), (0.1, 0.25), (0.0, 0.25)], 40, sharp=70), blue, tint=0.5)
    put(kit, base, kit.lathe([(0.115, 0.245), (0.11, 0.265), (0.05, 0.29), (0.03, 0.3), (0.045, 0.33), (0.0, 0.345)], 28, sharp=70), blue, tint=0.65)
    put(kit, base, kit.tube([(-0.17, 0, 0.1), (-0.27, 0, 0.15), (-0.31, 0, 0.235)], [0.045, 0.032, 0.026], 12, 10), blue, tint=0.55)
    put(kit, base, kit.tube([(-0.12, 0, 0.23), (-0.1, 0, 0.4), (0.0, 0, 0.45), (0.1, 0, 0.4), (0.12, 0, 0.23)], [0.018, 0.02, 0.018], 10, 18), bamboo(), tint=0.5)


def cup(kit, base):
    put(kit, base, kit.lathe([(0.0, 0.0), (0.06, 0.0), (0.085, 0.03), (0.09, 0.15), (0.08, 0.155), (0.074, 0.12)], 28, sharp=60), glaze("#fbf1dc"), tint=0.6)
    put(kit, base, kit.lathe([(0.0, 0.125), (0.077, 0.125)], 24), glaze("#a8b95a"), tint=0.5, density=0.7)


def build(kit):
    red, dark = lacquer("#a93027"), wood("dark oak")
    put(kit, HERE, kit.box((2.56, 1.56, 0.1), 0.035, 3), dark, (0, 0, 0.66), tint=0.5)
    put(kit, HERE, kit.box((2.34, 1.34, 0.035), 0.012, 1), red, (0, 0, 0.702), tint=0.55)
    put(kit, HERE, kit.box((2.3, 1.3, 0.12), 0.02, 2), dark, (0, 0, 0.56), tint=0.4)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, HERE, kit.box((0.17, 0.17, 0.62), 0.035, 3), dark, (x * 1.12, y * 0.62, 0.31), tint=0.5)
            put(kit, HERE, kit.box((0.21, 0.21, 0.07), 0.02, 2), dark, (x * 1.12, y * 0.62, 0.035), tint=0.6)
    top = 0.72
    # A bamboo mat runs along the middle.
    slats = kit.pick(17, 9, 0)
    put(kit, HERE, kit.box((2.0, 0.6, 0.012), 0.004, 1), bamboo("#c89f55", "#a87a38"), (0, 0, top + 0.004), tint=0.4)
    for i in range(slats):
        put(kit, HERE, kit.box((2.02, 0.6 / slats * 0.8, 0.02), 0.006, 1), bamboo(), (0, -0.3 + 0.6 * (i + 0.5) / slats, top + 0.012), tint=0.4 + 0.2 * (i % 2), density=0.7)
    teapot(kit, spot((-0.42, 0.04, top + 0.02), (0, 0, -20), 1.0))
    stock(kit, lambda b: cup(kit, b), [spot((-0.85, -0.42, top), (0, 0, 0), 1.1), spot((0.9, 0.44, top), (0, 0, 50), 1.1), spot((-0.72, 0.46, top), (0, 0, 80), 1.1)])
    dish(kit, spot((0.45, 0.0, top + 0.02)), 0.29, "#3f8f7c", "cream", 0.05, 40)
    stock(kit, lambda b: dumpling(kit, b, 0.2), [spot((0.45 + 0.13 * math.cos(math.radians(a)), 0.13 * math.sin(math.radians(a)), top + 0.045), (0, 0, a)) for a in (30, 150, 270)])
    chopsticks(kit, spot((0.5, -0.44, top + 0.024), (0, 0, 6)), 0.62)
    chopsticks(kit, spot((-0.25, 0.46, top + 0.024), (0, 0, 176)), 0.62)

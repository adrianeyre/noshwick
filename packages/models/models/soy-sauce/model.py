"""A squat bottle of soy sauce with a red cap and two spouts."""

import math

from kit import paint, plain
from shop import HERE, put, spot
from sushi import glaze


def build(kit):
    glass = paint("#5b2f22", 0.08, edges=0.1)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.21, 0.0), (0.245, 0.03), (0.25, 0.1), (0.235, 0.42), (0.17, 0.6), (0.12, 0.68), (0.12, 0.76), (0.0, 0.76)], 48, sharp=60), glass, tint=0.5)
    put(kit, HERE, kit.lathe([(0.247, 0.13), (0.252, 0.14), (0.243, 0.37), (0.236, 0.38)], 48, sharp=60), plain("#fbf1dc", 0.6), tint=0.6)
    red = paint("#c9382c", 0.25)
    put(kit, HERE, kit.lathe([(0.13, 0.7), (0.17, 0.72), (0.175, 0.8), (0.15, 0.88), (0.06, 0.93), (0.055, 0.975), (0.0, 0.99)], 36, sharp=60), red, tint=0.5)
    for side in (-1, 1):
        put(kit, HERE, kit.tube([(side * 0.11, 0, 0.83), (side * 0.18, 0, 0.86), (side * 0.235, 0, 0.92)], [0.045, 0.036, 0.024], 14, 8), red, tint=0.55)
    # A drop on the label.
    for turn in (0, 180) if kit.detail != "low" else (0,):
        way = spot((0, 0, 0), (0, 0, turn))
        drop = [(0.062 * math.sin(a) * (1 - 0.45 * max(0, math.cos(a))), 0.07 * math.cos(a) + 0.03 * max(0, math.cos(a)) ** 3) for a in [2 * math.pi * i / kit.pick(28, 18, 10) for i in range(kit.pick(28, 18, 10))]]
        put(kit, way, kit.plate(drop, 0.02, 0.006, 1), glaze("#7b3526"), (0, -0.247, 0.25), (-3, 0, 0), tint=0.5)

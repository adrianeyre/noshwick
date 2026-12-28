"""A barn owl on a stump, with a heart-shaped face."""

import math

from creatures import plumage
from kit import plain, wood
from shop import HERE, put, spot
from snow import nub


def build(kit):
    gold, white = plumage("#c98f4c", "#e6b878", 16.0), plumage("#f8f1e2", "#ffffff", 16.0)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.42, 0.0), (0.36, 0.1), (0.31, 0.26), (0.32, 0.34), (0.0, 0.35)], kit.pick(32, 36, 48), sharp=60), wood("dark oak"), tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 0.35), (0.27, 0.35), (0.27, 0.362), (0.0, 0.365)], kit.pick(32, 36, 48), sharp=60), wood("oak"), tint=0.6)
    put(kit, HERE, kit.blob([((0, 0.04, 0.7), (0.46, 0.42, 0.64)), ((0, 0.02, 1.02), (0.5, 0.42, 0.42)), ((0, 0.14, 0.5), (0.28, 0.3, 0.3))], 0.016, 8, kit.pick(2600, 900, 220)), gold, tint=0.5, grain=2)
    put(kit, HERE, kit.ball((0.36, 0.26, 0.52), kit.pick(24, 15, 8)), white, (0, -0.09, 0.68), tint=0.6)
    heart = [(0.0, -0.17), (0.11, -0.08), (0.17, 0.03), (0.15, 0.11), (0.08, 0.135), (0.0, 0.08), (-0.08, 0.135), (-0.15, 0.11), (-0.17, 0.03), (-0.11, -0.08)]
    put(kit, spot((0, -0.165, 1.03), (-10, 0, 0)), kit.plate(heart, 0.09, 0.035, kit.pick(3, 2, 1)), white, tint=0.65)
    for s in (-1, 1):
        put(kit, HERE, nub(kit, (0.105, 0.06, 0.125), 18), plain("#2c2733", 0.1), (s * 0.085, -0.222, 1.07), tint=0.4)
        if kit.detail != "low":
            put(kit, HERE, kit.ball((0.032, 0.02, 0.036), 8), plain("#ffffff", 0.1), (s * 0.085 - 0.018, -0.252, 1.1), density=0.6)
        wing = nub(kit, (0.12, 0.34, 0.58), 22)
        put(kit, HERE, wing, plumage("#a8713a", "#cf9a58", 16.0), (s * 0.235, 0.07, 0.68), (8, s * 6, 0), tint=0.45)
        for k in (-1, 0, 1) if kit.detail != "low" else (0,):
            put(kit, HERE, nub(kit, (0.05, 0.12, 0.05), 10), plain("#e8a53c", 0.5), (s * 0.1 + 0.045 * k, -0.13, 0.385), tint=0.5)
    put(kit, HERE, kit.tube([(0, -0.2, 1.02), (0, -0.265, 0.99), (0, -0.265, 0.93)], [0.035, 0.028, 0.008], kit.pick(10, 7, 4), kit.pick(6, 4, 3)), plain("#e8a53c", 0.4), tint=0.6)
    # Spots on its front. Fewer look the same from far away.
    for i in range(0, 14, kit.pick(1, 1, 2)):
        a, z, size = i * 2.4, 0.55 + 0.022 * i, kit.pick(1, 1.1, 1.15)
        x = 0.13 * math.sin(a)
        if kit.detail == "low":
            put(kit, HERE, kit.box((0.026 * size, 0.012, 0.034 * size), 0.004, 1), plain("#a8713a", 0.8), (x, -0.213 + 0.9 * x * x + 0.35 * abs(z - 0.68) ** 1.6, z), density=0.6)
        else:
            put(kit, HERE, kit.ball((0.028 * size, 0.012, 0.036 * size), 8), plain("#a8713a", 0.8), (x, -0.215 + 0.9 * x * x + 0.35 * abs(z - 0.68) ** 1.6, z), density=0.6)

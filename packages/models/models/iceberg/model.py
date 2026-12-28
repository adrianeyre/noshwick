"""A great blue iceberg with two peaks, an arch between them, ledges of snow, and puffins that rest on it."""

import math
import random

from kit import plain
from shop import HERE, put, spot
from snow import chunk, drift, ice, settle


def build(kit):
    shuffle = random.Random(5)
    pale = ice("#a6dcea", "#f1fbfc", "#6fbbd8")
    blue = ice("#7cc6e2", "#d5f1f7", "#4a9dc6")
    # The mass is blocks that lean together: (x, y, width, depth, height, turn, lean, seed).
    blocks = [
        (-1.2, 0.35, 3.9, 3.7, 7.0, 12, -2, 3), (-2.05, -0.9, 2.2, 2.3, 3.9, 40, -6, 8), (-0.5, 1.1, 2.6, 2.4, 4.6, -20, 3, 12), (-2.2, 1.35, 1.9, 1.9, 2.7, 10, -6, 21),
        (2.0, 0.35, 2.5, 3.2, 4.5, -14, 5, 5), (2.35, -1.0, 1.7, 1.9, 2.4, 25, 7, 14), (2.1, 1.5, 1.9, 1.7, 3.0, 50, 6, 17),
        (0.55, 1.5, 1.9, 1.6, 2.0, 8, 0, 23), (-0.55, -1.5, 1.7, 1.5, 1.9, 30, 0, 31),
    ]
    for i, (x, y, w, d, h, turn, lean, seed) in enumerate(blocks):
        put(kit, spot((x, y, 0), (0, lean, turn)), chunk(kit, (w, d, h), seed, 15, 0.62, 0.05), blue if i % 3 == 1 else pale, tint=0.4 + 0.06 * (i % 4))
    # The bridge of the arch.
    kit.add(kit.blob([((-0.5, 0.35, 2.9), (1.3, 1.5, 1.3)), ((0.2, 0.3, 3.2), (1.2, 1.35, 0.95)), ((0.85, 0.3, 3.15), (1.2, 1.35, 1.0)), ((1.5, 0.3, 2.8), (1.2, 1.4, 1.4))], 0.06, 5, kit.pick(1800, 700, 200)), pale, tint=0.5)
    for i, (x, long) in enumerate([(0.05, 0.4), (0.3, 0.7), (0.55, 0.5), (0.8, 0.8), (1.05, 0.45)] if kit.detail != "low" else []):
        put(kit, spot((x, -0.12 + 0.18 * (i % 2), 2.86)), kit.lathe([(0.0, -long), (0.03, -long * 0.8), (0.09, -0.1), (0.1, 0.1), (0.0, 0.1)], 12, sharp=80), ice("#c9ecf4", "#ffffff", "#8ccbe0", 0.1), tint=0.7)
    # Loose blocks round the foot.
    for i in range(kit.pick(17, 17, 9)):
        a = 2 * math.pi * i / kit.pick(17, 17, 9) + 0.2
        x, y = 2.65 * math.cos(a), 2.2 * math.sin(a)
        size = shuffle.uniform(0.5, 1.0)
        put(kit, spot((x, y, 0), (0, 0, shuffle.uniform(0, 90))), chunk(kit, (size, size * 0.86, size * shuffle.uniform(0.6, 1.1)), 40 + i, 16, 0.35, 0.035), blue if i % 2 else pale, tint=shuffle.uniform(0.3, 0.7))
    top = settle(kit, (3.3, 2.7), 0.25, 0.46, 0.3, 0.62, 0.5, (12000, 4400, 1300))
    # The skirt of slush where it stands.
    drift(kit, HERE, [((2.72 * math.cos(a), 2.2 * math.sin(a), 0.0), (0.9 + 0.2 * math.sin(3 * k), 0.8, 0.26)) for k, a in enumerate([2 * math.pi * i / 24 for i in range(24)])], (2400, 900, 240), 0.05, smooth=10)
    black, white, orange = plain("#332f3b", 0.7), plain("#f8f3ea", 0.7), plain("pumpkin", 0.5)
    for x, y, turn in [(0.25, 0.1, 10), (0.7, 0.25, -30), (-1.2, 0.25, 25), (2.0, 0.25, -20)]:
        place = top(x, y)
        base = spot((x, y, place.z + 0.12), (0, 0, turn))
        put(kit, base, kit.ball((0.25, 0.27, 0.42), 16), black, (0, 0.03, 0.2), density=0.8)
        put(kit, base, kit.ball((0.21, 0.2, 0.34), 14), white, (0, -0.05, 0.18), density=0.8)
        put(kit, base, kit.ball((0.2, 0.2, 0.19), 14), black, (0, 0, 0.45), density=0.8)
        for side in (-1, 1):
            put(kit, base, kit.ball((0.09, 0.12, 0.12), 10), white, (side * 0.06, -0.045, 0.46), density=0.8)
            if kit.detail == "low":
                continue
            put(kit, base, kit.ball((0.022, 0.02, 0.028), 8), black, (side * 0.075, -0.108, 0.48), density=0.8)
        put(kit, base, kit.ball((0.05, 0.17, 0.1), 12), orange, (0, -0.13, 0.43), density=0.8)

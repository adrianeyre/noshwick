"""A rice ball: a soft triangle with a wrap of seaweed and sesame seeds."""

import math
import random

from kit import plain
from shop import HERE, put, spot
from sushi import rice, seaweed


def outline(size, count):
    """A triangle with very round corners, whose foot is at z = 0."""
    points = []
    for i in range(count):
        a = 2 * math.pi * i / count + math.pi / 2
        r = 1 / (0.86 + 0.14 * math.cos(3 * (a - math.pi / 2) + math.pi)) * 0.5
        points.append((r * math.cos(a) * 1.12 * size, r * math.sin(a) * size))
    low = min(z for _, z in points)
    return [(x, z - low) for x, z in points]


def build(kit):
    shape = outline(0.79, kit.pick(56, 34, 18))
    put(kit, HERE, kit.plate(shape, 0.46, 0.13, 5), rice(), tint=0.5)
    # The seaweed goes over the foot, front and back.
    low, high = 0.0, 0.38
    wrap = [(-0.27, 0.012), (-0.265, high), (0.265, high), (0.27, 0.012)]
    for y in (-1, 1):
        put(kit, HERE, kit.plate(wrap, 0.03, 0.008, 1), seaweed(), (0, y * 0.231, 0), tint=0.5)
    put(kit, HERE, kit.box((0.54, 0.478, 0.03), 0.01, 1), seaweed(), (0, 0, 0.01), tint=0.45)
    if kit.detail == "low":
        return
    shuffle = random.Random(4)
    for i in range(kit.pick(15, 9, 0)):
        x, z = shuffle.uniform(-0.2, 0.2), shuffle.uniform(0.46, 0.66)
        x *= 1 - (z - 0.5) * 1.4
        for y in (-1, 1):
            put(kit, HERE, kit.ball((0.045, 0.014, 0.026), 10), plain("#e8c98b" if i % 3 else "#3b3436", 0.5), (x, y * 0.231, z), (0, shuffle.uniform(0, 180), 0), tint=0.5, density=0.7)

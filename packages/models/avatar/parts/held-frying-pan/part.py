"""A frying pan with a fried egg, held up to show it."""

import math

from held import TEXTURES, Holder, iron, timber  # noqa: F401
from kit import paint
from mathutils import Vector

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.tube([(0, 0, -0.1), (0, 0, 0.0), (0, 0.004, 0.09), (0, 0.006, 0.135)], [0.0145, 0.0135, 0.0125, 0.0115], timber("#7d4a2b"), segments=14, along=10)
    hold.tube([(0, 0.005, 0.12), (0, 0.006, 0.165)], [0.0095, 0.0125], iron(), segments=10, along=2)
    black, middle = paint("#3a3f49", 0.4, 0.3, 0.6), (0, 0.0, 0.265)
    # It is turned to face the front.
    pan = [(0.0, -0.022), (0.082, -0.022), (0.092, -0.016), (0.108, 0.016), (0.112, 0.018), (0.112, 0.014), (0.106, 0.018), (0.09, -0.01), (0.082, -0.0145), (0.0, -0.0145)]
    hold.add(kit.lathe(pan if kit.detail != "low" else [pan[i] for i in (0, 1, 3, 4, 7, 9)], kit.pick(44, 48, 52), sharp=50), black, at=middle, turn=(90, 0, 0), density=1.1)
    count = kit.pick(36, 22, 14)
    white = lambda r, y: [Vector((math.cos(a) * r * (1 + 0.13 * math.cos(a * 3 + 0.6) + 0.07 * math.cos(a * 5)), y, 0.262 + math.sin(a) * r * (1 + 0.13 * math.cos(a * 3 + 0.6) + 0.07 * math.cos(a * 5)))) for a in [2 * math.pi * j / count for j in range(count)]]
    rows = [white(0.062, 0.0145), white(0.063, 0.009), white(0.057, 0.0045), white(0.03, 0.0025), white(0.002, 0.002)]
    hold.cap(rows, paint("#fbf8ef", 0.3, edges=0), faces=Vector((0, -1, 0)), density=1.2, tint=0.7, shelter=0.5)
    hold.ball((0.048, 0.034, 0.048), paint("#f6a821", 0.14, edges=0), at=(0.006, 0.002, 0.266), segments=22, density=1.5)

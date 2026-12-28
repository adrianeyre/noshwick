"""A painted maraca: red and yellow, with a green zigzag."""

import math

from held import TEXTURES, Holder, timber  # noqa: F401
from kit import paint
from mathutils import Vector
from tailor import loop

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.105, 0.105, 0.0125, timber("#c98f52"), segments=14, top=0.0115)
    hold.ball(0.034, timber("#c98f52"), at=(0, 0, -0.108), segments=16)
    profile = [(0.0, 0.0), (0.016, 0.002), (0.034, 0.02), (0.052, 0.05), (0.058, 0.08), (0.053, 0.11), (0.036, 0.135), (0.016, 0.146), (0.0, 0.148)]
    hold.turned(profile, paint("#cf3b32", 0.26), segments=32, at=(0, 0, 0.09), density=1.2)
    def reach(z):
        for (a, low), (b, high) in zip(profile, profile[1:]):
            if low <= z <= high:
                return a + (b - a) * (z - low) / (high - low)
    def stripe(low, high, colour):
        heights = [low + (high - low) * i / 3 for i in range(4)]
        hold.turned([(reach(low) - 0.002, low), *[(reach(z) + 0.0018, z) for z in heights], (reach(high) - 0.002, high)], paint(colour, 0.3), segments=32, at=(0, 0, 0.09), density=0.9)
    stripe(0.034, 0.05, "#f7c23c")
    stripe(0.108, 0.122, "#f7c23c")
    if kit.detail != "low":
        points = 20
        line = [Vector((math.cos(a) * (reach(z) + 0.0015), math.sin(a) * (reach(z) + 0.0015), 0.09 + z)) for a, z in [(2 * math.pi * j / points, 0.092 if j % 2 else 0.066) for j in range(points)]]
        hold.add(loop(kit, line, 0.0036), paint("#3d8a4a", 0.35), density=0.9)

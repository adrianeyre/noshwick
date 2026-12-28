"""A round red and cream mooring buoy with a steel ring on top."""

import math

from city import bowl, dome
from harbour import steelwork, torus
from kit import metal, paint, rubber
from mathutils import Matrix


def build(kit):
    steps = kit.pick(9, 5, 3)
    low = bowl(0.24, 0.0, 0.53, 0.42, steps)
    high = dome(0.53, 0.56, 0.12, 0.95, steps)
    kit.add(kit.lathe([(0.0, 0.0), *low], 56, sharp=70), steelwork("barn red", 0.25), tint=0.45)
    kit.add(kit.lathe([low[-1], (0.55, 0.43), (0.553, 0.49), (0.55, 0.55), high[0]], 56, sharp=70), paint("cream", 0.35), tint=0.7)
    kit.add(kit.lathe([*high, (0.0, 0.95)], 56, sharp=70), steelwork("barn red", 0.25), tint=0.55)
    kit.add(kit.lathe([(0.545, 0.462), (0.572, 0.47), (0.572, 0.51), (0.545, 0.518)], 56, sharp=70), rubber("charcoal"), tint=0.5)
    steel = metal("steel", 0.35, 0.75)
    kit.add(kit.lathe([(0.0, 0.985), (0.13, 0.985), (0.165, 0.97), (0.17, 0.93), (0.17, 0.9)], 36, sharp=50), steel, tint=0.5)
    kit.add(kit.box((0.09, 0.05, 0.09), 0.016, 2), steel, at=(0, 0, 1.0), tint=0.5)
    torus(kit, Matrix.Translation((0, 0, 1.085)) @ Matrix.Rotation(math.radians(78), 4, "X"), 0.088, 0.024, steel, 30, 10, tint=0.65)
    if kit.detail != "low":
        for i in range(6):
            a = 2 * math.pi * i / 6
            kit.add(kit.ball((0.032, 0.032, 0.02), 10), steel, at=(0.145 * math.cos(a), 0.145 * math.sin(a), 0.985), tint=0.7)

"""An oil can with a long thin spout, a handle and a drop on its label."""

import math

from robots import DARK, RED, shell, steel
from kit import paint
from shop import HERE, put, spot


def build(kit):
    red = shell(RED)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.27, 0.0), (0.29, 0.03), (0.29, 0.36), (0.26, 0.41), (0.12, 0.56), (0.08, 0.6), (0.08, 0.66), (0.0, 0.66)], 40, sharp=50), red, (0.08, 0, 0), tint=0.5)
    for z in (0.045, 0.355):
        put(kit, spot((0.08, 0, z)), kit.lathe([(0.28, -0.022), (0.303, -0.018), (0.303, 0.018), (0.28, 0.022)], 40, sharp=50), steel(), tint=0.6)
    put(kit, HERE, kit.tube([(0.08, 0, 0.62), (0.06, 0, 0.78), (-0.16, 0, 0.92), (-0.46, 0, 1.0)], [0.065, 0.042, 0.018], 14, 18), steel(), tint=0.55)
    put(kit, HERE, kit.tube([(0.14, 0, 0.6), (0.36, 0, 0.66), (0.47, 0, 0.5), (0.4, 0, 0.24), (0.34, 0, 0.18)], [0.034, 0.034], 12, 20), shell(DARK), tint=0.5)
    drop = [(0.1 * math.sin(a) * math.sin(a / 2), 0.02 + 0.1 * math.cos(a)) for a in [2 * math.pi * i / 20 for i in range(20)]]
    for way in (0, 180):
        put(kit, spot((0.08, 0, 0.2), (0, 0, way)), kit.plate([(1.25 * math.cos(a) * 0.11, math.sin(a) * 0.13) for a in [2 * math.pi * i / 22 for i in range(22)]], 0.04, 0.01, 1), paint("cream", 0.4), (0, -0.282, 0), tint=0.6)
        put(kit, spot((0.08, 0, 0.2), (0, 0, way)), kit.plate(drop, 0.04, 0.006, 1), paint(DARK, 0.3), (0, -0.293, -0.02), tint=0.5)

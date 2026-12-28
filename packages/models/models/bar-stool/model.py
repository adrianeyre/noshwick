"""A round wooden bar stool with a red cushion."""

import math

from kit import plain, wood
from mathutils import Matrix
from shop import HERE, put


def build(kit):
    oak, dark = wood("oak"), wood("dark oak")
    put(kit, HERE, kit.lathe([(0.0, 1.05), (0.43, 1.05), (0.455, 1.08), (0.455, 1.14), (0.43, 1.17), (0.0, 1.17)], 48, sharp=50), dark, tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 1.16), (0.4, 1.16), (0.445, 1.2), (0.445, 1.26), (0.39, 1.32), (0.2, 1.345), (0.02, 1.325), (0.0, 1.32)], 52, sharp=80), plain("#c9382c", 0.8, 46.0, 0.0012), tint=0.55)
    put(kit, HERE, kit.ring(0.447, 0.013, 52, 8), plain("#a02c23", 0.7), (0, 0, 1.23), tint=0.5, density=0.7)
    put(kit, HERE, kit.ball((0.075, 0.075, 0.035), 16), plain("#a02c23", 0.7), (0, 0, 1.335), tint=0.5)
    legs = []
    for i in range(4):
        a = math.radians(45 + 90 * i)
        c, s = math.cos(a), math.sin(a)
        foot, head = (0.45 * c, 0.45 * s), (0.27 * c, 0.27 * s)
        at = lambda z, foot=foot, head=head: (foot[0] + (head[0] - foot[0]) * z / 1.06, foot[1] + (head[1] - foot[1]) * z / 1.06, z)
        legs.append(at)
        put(kit, HERE, kit.tube([at(0.0), at(0.5), at(1.07)], [0.05, 0.062, 0.058], 18, 4), oak, tint=0.4 + 0.07 * i)
    for i in range(4):
        for z in (0.34, 0.8) if kit.detail != "low" else (0.34,):
            put(kit, HERE, kit.tube([legs[i](z), legs[(i + 1) % 4](z)], [0.03, 0.03], 12, 1), dark, tint=0.5)

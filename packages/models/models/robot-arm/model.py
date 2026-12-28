"""A big orange robot arm on a round base, with a gripper that holds a cog."""

import math

from harbour import shift
from kit import metal, rubber
from robots import DARK, WHITE, YELLOW, bolts, cog, gripper, hazard, joint, shell, steel
from shop import HERE, put, spot


def build(kit):
    orange, dark, white = shell("pumpkin"), shell(DARK), shell(WHITE)
    b = spot((0, 0.75, 0))
    put(kit, b, kit.lathe([(0.0, 0.0), (1.0, 0.0), (1.04, 0.05), (1.04, 0.24), (0.98, 0.3), (0.0, 0.3)], 56, sharp=45), dark, tint=0.4)
    for i in range(10) if kit.detail != "low" else ():
        a = 2 * math.pi * i / 10
        put(kit, b @ spot((0.9 * math.cos(a), 0.9 * math.sin(a), 0.29)), kit.lathe([(0.0, 0.06), (0.05, 0.05), (0.07, 0.0), (0.0, 0.0)], 8, sharp=30), steel(), density=0.6)
    put(kit, b, kit.lathe([(0.0, 0.28), (0.74, 0.28), (0.76, 0.34), (0.7, 0.72), (0.6, 0.84), (0.0, 0.84)], 48, sharp=50), orange, tint=0.5)
    put(kit, b, kit.lathe([(0.735, 0.4), (0.775, 0.42), (0.765, 0.52), (0.72, 0.54)], 48, sharp=50), shell(YELLOW), tint=0.5)
    # Shoulder, upper arm, elbow and fore arm.
    shoulder, elbow, wrist = (0, 0.85, 1.22), (0, 1.2, 3.1), (0, -0.72, 3.18)
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.2, 0.74, 0.92), 0.12, 4), orange, (x * 0.42, 0.85, 1.12), tint=0.5)
    joint(kit, shoulder, 0.34, 1.14, dark)

    def beam(a, c, wide, high, look, taper=0.8):
        dy, dz = c[1] - a[1], c[2] - a[2]
        long = math.hypot(dy, dz)
        turn = math.degrees(math.atan2(dz, dy))
        shape = kit.box((wide, long, high), 0.1, 4)
        for v in shape.vertices:
            v.co.z *= 1 + (taper - 1) * (v.co.y / long + 0.5)
        put(kit, spot((0, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), (turn, 0, 0)), shape, look, tint=0.55)
        return spot((0, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), (turn, 0, 0)), long

    way, long = beam(shoulder, elbow, 0.46, 0.56, orange)
    for x in (-1, 1) if kit.detail != "low" else ():
        put(kit, way, kit.box((0.02, long * 0.56, 0.22), 0.008, 1), dark, (x * 0.232, 0, 0), tint=0.4)
    joint(kit, elbow, 0.31, 0.72, white)
    way, long = beam(elbow, wrist, 0.36, 0.44, orange, 0.7)
    put(kit, way, kit.box((0.4, 0.34, 0.42), 0.06, 3), shell(YELLOW), (0, 0.3, 0), tint=0.5)
    joint(kit, wrist, 0.2, 0.5, dark)
    put(kit, HERE, kit.tube([(0.3, 1.05, 1.5), (0.44, 1.5, 2.1), (0.4, 1.56, 2.9), (0.26, 0.9, 3.42), (0.16, -0.2, 3.42), (0.1, -0.6, 3.32)], [0.05, 0.05], 10, kit.pick(40, 26, 12)), rubber("#3a3640"), tint=0.4)
    put(kit, HERE, kit.tube([(-0.3, 0.7, 1.35), (-0.3, 1.0, 2.6)], [0.07, 0.07], 12, 1), dark, tint=0.5)
    put(kit, HERE, kit.tube([(-0.3, 0.86, 2.0), (-0.3, 1.1, 3.02)], [0.04, 0.04], 10, 1), steel(), tint=0.6)
    put(kit, HERE, kit.tube([(0, -0.74, 3.16), (0, -0.76, 2.76)], [0.13, 0.13], 18, 1), white, tint=0.5)
    gripper(kit, spot((0, -0.76, 2.8)), 0.74, dark)
    cog(kit, spot((0, -0.76, 2.02)), 0.46, 0.18, metal("#e0a63e", 0.3, 0.75), 11)
    hazard(kit, spot((0, -0.27, 0.15)), 0.9, 0.16, 0.06)
    shift(kit, y=-0.28)

"""A tall clock that leans a little, with a smiling face, a pendulum and a small bat on top."""

import math

from haunted import BONE, PLUM, brass, cobweb, finial, happy_face
from kit import plain, wood
from shop import HERE, put, spot
from snow import nub


def build(kit):
    oak, dark, gold = wood("#8d5537", roughness=0.5), wood("dark oak", roughness=0.5), brass()
    fine = kit.pick(3, 2, 1)
    put(kit, HERE, kit.box((1.86, 1.1, 0.2), 0.05, fine), dark, (0, 0, 0.1), tint=0.5)
    put(kit, HERE, kit.box((1.6, 0.94, 0.78), 0.05, fine), oak, (0, 0, 0.56), tint=0.55, grain=2)
    put(kit, HERE, kit.box((1.1, 0.06, 0.46), 0.03, fine), dark, (0, -0.47, 0.56), tint=0.6)
    put(kit, HERE, kit.box((1.74, 1.04, 0.12), 0.05, fine), dark, (0, 0, 0.98), tint=0.5)
    # The case leans to one side.
    b = spot((0, 0, 1.0), (0, 2.5, 0))
    put(kit, b, kit.box((1.2, 0.8, 1.56), 0.05, fine), oak, (0, 0, 0.76), tint=0.5)
    put(kit, b, kit.box((0.76, 0.05, 1.24), 0.02, fine), plain("#3f4c57", 0.25), (0, -0.4, 0.74), tint=0.4)
    for x in (-1, 1):
        put(kit, b, kit.box((0.09, 0.09, 1.36), 0.02, fine), gold, (x * 0.42, -0.41, 0.74), tint=0.5)
        put(kit, b, kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.07, 0.08), (0.06, 0.7), (0.07, 1.36), (0.09, 1.44), (0.0, 1.44)], kit.pick(16, 11, 7), sharp=60), dark, (x * 0.6, -0.34, 0.04), tint=0.6)
    for z in (0.08, 1.4):
        put(kit, b, kit.box((0.93, 0.09, 0.09), 0.02, fine), gold, (0, -0.41, z), tint=0.5)
    put(kit, b, kit.tube([(0, -0.44, 1.36), (0.12, -0.44, 0.52)], [0.022, 0.022], kit.pick(8, 6, 4), 1), gold, tint=0.6)
    put(kit, b @ spot((0.14, -0.45, 0.4), (90, 0, 0)), kit.rod(0.2, 0.06, kit.pick(32, 32, 48), 0.02), gold, tint=0.7)
    # The head, with a round dial.
    put(kit, b, kit.box((1.66, 0.98, 0.14), 0.05, fine), dark, (0, 0, 1.56), tint=0.5)
    put(kit, b, kit.box((1.44, 0.88, 1.1), 0.06, fine), oak, (0, 0, 2.14), tint=0.6, grain=2)
    dial = b @ spot((0, -0.45, 2.14))
    put(kit, dial @ spot(turn=(90, 0, 0)), kit.rod(0.5, 0.1, kit.pick(48, 48, 64), 0.03), gold, tint=0.6)
    put(kit, dial @ spot((0, -0.02, 0), (90, 0, 0)), kit.rod(0.43, 0.1, kit.pick(48, 48, 64), 0.01), plain(BONE, 0.5), tint=0.6)
    ink = plain("#3b3440", 0.5)
    for i in range(12) if kit.detail != "low" else range(0, 12, 3):
        a = math.radians(30 * i)
        put(kit, dial @ spot((0.36 * math.sin(a), -0.075, 0.36 * math.cos(a)), (0, 30 * i, 0)), kit.box((0.035, 0.02, 0.1 if i % 3 == 0 else 0.055), 0.006, 1), ink, density=0.7)
    happy_face(kit, dial @ spot((0, -0.075, -0.06)), 0.44, apart=0.52, cheeks="#e8a08e")
    for a, long in ((-38, 0.2), (32, 0.3)):
        put(kit, dial @ spot((0, -0.09, 0), (0, a, 0)), kit.plate([(-0.02, -0.04), (0.02, -0.04), (0.03, long * 0.7), (0.0, long), (-0.03, long * 0.7)], 0.02, 0.005, 1), plain(PLUM, 0.4), tint=0.6)
    crown = [(-0.78, 0.0), (0.78, 0.0), (0.8, 0.14), (0.62, 0.2), (0.44, 0.38), (0.22, 0.44), (0.12, 0.34), (0.0, 0.42), (-0.12, 0.34), (-0.22, 0.44), (-0.44, 0.38), (-0.62, 0.2), (-0.8, 0.14)]
    put(kit, b @ spot((0, 0, 2.66)), kit.plate(crown, 0.98, 0.04, fine), dark, tint=0.55)
    for x in (-0.66, 0.66):
        finial(kit, b @ spot((x, -0.32, 2.84)), 0.36)
    put(kit, b, nub(kit, (0.26, 0.26, 0.28), 20), plain("#6b5a63", 0.85), (0, -0.3, 3.18), tint=0.6)
    for s in (-1, 1):
        put(kit, b @ spot((s * 0.07, -0.3, 3.28), (0, s * 20, 0)), kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.0, 0.14)], kit.pick(10, 7, 5)), plain("#6b5a63", 0.85), tint=0.5)
        put(kit, b, nub(kit, (0.05, 0.03, 0.06), 10), plain("#ffd98a", 0.2), (s * 0.055, -0.42, 3.2), tint=0.6)
    cobweb(kit, b @ spot((-0.7, -0.46, 1.64)), 0.4)

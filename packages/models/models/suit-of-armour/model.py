"""A polished suit of armour with a red plume. Two friendly eyes look out of its helmet."""

import math

from haunted import brass, happy_face
from kit import metal, paint, plain
from shop import HERE, put, spot
from snow import nub


def build(kit):
    steel, dark, gold = metal("#c3cad2", 0.32, 0.45), plain("#4b4d58", 0.6), brass()
    n = kit.pick(28, 18, 9)
    put(kit, HERE, kit.box((1.06, 0.84, 0.16), 0.04, kit.pick(3, 2, 1)), plain("#7b4a2b", 0.5), (0, 0, 0.08), tint=0.5)
    put(kit, HERE, kit.box((0.94, 0.72, 0.06), 0.02, kit.pick(2, 1, 1)), plain("#a3403a", 0.9), (0, 0, 0.18), tint=0.5)
    for s in (-1, 1):
        x = s * 0.19
        put(kit, HERE, kit.ball((0.22, 0.42, 0.18), n), steel, (x, -0.09, 0.27), tint=0.6)
        put(kit, spot((x, 0, 0.27)), kit.lathe([(0.0, 0.0), (0.1, 0.0), (0.13, 0.22), (0.1, 0.4), (0.0, 0.4)], n, sharp=60), steel, tint=0.5)
        put(kit, HERE, nub(kit, (0.23, 0.25, 0.18), 18), gold, (x, -0.02, 0.7), tint=0.6)
        put(kit, spot((x, 0, 0.72)), kit.lathe([(0.0, 0.0), (0.11, 0.0), (0.15, 0.2), (0.14, 0.4), (0.0, 0.42)], n, sharp=60), steel, tint=0.55)
        # Arms: one hangs down, and the other waves.
        put(kit, HERE, kit.ball((0.34, 0.36, 0.3), n), steel, (s * 0.38, 0, 1.68), tint=0.65)
        down = s < 0
        elbow, hand = ((s * 0.47, -0.02, 1.36), (s * 0.46, -0.16, 1.08)) if down else ((s * 0.5, -0.1, 1.42), (s * 0.5, -0.24, 1.78))
        put(kit, HERE, kit.tube([(s * 0.4, 0, 1.62), elbow], [0.09, 0.085], kit.pick(14, 10, 5), 1), dark, tint=0.5)
        put(kit, HERE, nub(kit, (0.2, 0.2, 0.2), 18), gold, elbow, tint=0.6)
        put(kit, HERE, kit.tube([elbow, hand], [0.085, 0.11], kit.pick(16, 11, 6), 1), steel, tint=0.55)
        put(kit, HERE, nub(kit, (0.17, 0.16, 0.2), 16), dark, (hand[0], hand[1] - 0.02, hand[2] + (0.12 if not down else -0.08)), tint=0.6)
        for k in (-1, 0, 1) if kit.detail != "low" and not down else ():
            put(kit, HERE, kit.ball((0.06, 0.07, 0.14), 10), dark, (hand[0] + 0.055 * k, hand[1] - 0.03, hand[2] + 0.23), tint=0.6)
    put(kit, spot((0, 0, 1.0), size=1.0), kit.lathe([(0.0, 0.0), (0.36, 0.02), (0.33, 0.1), (0.31, 0.14), (0.27, 0.2), (0.0, 0.22)], kit.pick(36, 22, 11), sharp=50), steel, tint=0.45)
    put(kit, HERE, kit.blob([((0, 0, 1.36), (0.6, 0.46, 0.5)), ((0, -0.03, 1.58), (0.72, 0.52, 0.52))], 0.03, 5, kit.pick(1700, 640, 150)), steel, tint=0.55)
    put(kit, HERE, kit.lathe([(0.0, 1.15), (0.27, 1.155), (0.32, 1.17), (0.32, 1.24), (0.27, 1.255), (0.0, 1.26)], kit.pick(36, 36, 48), sharp=50), plain("#8a4a35", 0.6), tint=0.5)
    put(kit, HERE, nub(kit, (0.14, 0.06, 0.12), 14), gold, (0, -0.31, 1.205), tint=0.6)
    put(kit, spot((0, -0.285, 1.6)), kit.plate([(0.0, -0.17), (0.12, -0.05), (0.12, 0.1), (-0.12, 0.1), (-0.12, -0.05)], 0.04, 0.012, kit.pick(2, 1, 1)), paint("#b8453c", 0.35), tint=0.6)
    # The helmet, with an open visor.
    put(kit, HERE, kit.lathe([(0.0, 1.82), (0.2, 1.82), (0.24, 1.9), (0.25, 2.08), (0.2, 2.24), (0.1, 2.32), (0.0, 2.34)], kit.pick(34, 22, 11), sharp=60), steel, tint=0.6)
    put(kit, HERE, kit.ball((0.4, 0.18, 0.26), kit.pick(24, 16, 9)), dark, (0, -0.18, 2.05), tint=0.3)
    happy_face(kit, spot((0, -0.265, 2.03)), 0.34, eye="#ffd98a", apart=0.5, mouth=False)
    put(kit, spot((0, 0, 2.15), (-14, 0, 0)), kit.lathe([(0.2, -0.035), (0.268, -0.03), (0.262, 0.04), (0.19, 0.05)], kit.pick(36, 36, 48), sharp=50), gold, tint=0.6)
    red = plain("#d9473a", 0.8, 14.0, 0.01)
    put(kit, HERE, kit.tube([(0, 0.0, 2.3), (0, 0.06, 2.48), (0, 0.24, 2.5), (0, 0.36, 2.3)], [0.05, 0.1, 0.11, 0.03], kit.pick(14, 10, 6), kit.pick(16, 9, 5)), red, tint=0.6)

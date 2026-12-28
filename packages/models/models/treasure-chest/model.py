"""A sunken chest full of gold coins, with a string of pearls and a starfish on its lid."""

import math

from kit import metal, paint, wood
from shop import HERE, put, spot
from shore import sand, starfish
from snow import nub


def build(kit):
    oak, iron, gold = wood("#8d5c38"), metal("#c79a4a", 0.35, 0.7), metal("#f2bd3f", 0.26, 0.75)
    put(kit, HERE, kit.lathe([(0.0, 0.1), (0.8, 0.07), (0.98, 0.0), (0.0, 0.0)], 40, sharp=70), sand(), tint=0.4)
    b = spot((0, 0, 0.05), (0, 3, -6))
    for i in range(4):
        for y in (-0.44, 0.44):
            put(kit, b, kit.box((1.5, 0.08, 0.158), 0.016, 2), oak, (0, y, 0.09 + 0.165 * i), tint=0.35 + 0.1 * (i % 3))
    for x in (-0.72, 0.72):
        put(kit, b, kit.box((0.08, 0.84, 0.66), 0.016, 2), oak, (x, 0, 0.335), tint=0.5)
    for x in (-0.56, 0.0, 0.56):
        put(kit, b, kit.box((0.13, 0.03, 0.68), 0.01, 2), iron, (x, -0.49, 0.335), tint=0.6)
        for z in (0.08, 0.34, 0.6) if kit.detail != "low" else ():
            put(kit, b, nub(kit, (0.05, 0.03, 0.05), 10), gold, (x, -0.51, z), density=0.6)
    put(kit, b, kit.box((0.26, 0.05, 0.28), 0.03, 2), gold, (0, -0.505, 0.56), tint=0.6)
    put(kit, b, kit.box((0.05, 0.03, 0.1), 0.01, 1), paint("charcoal", 0.6), (0, -0.53, 0.53), tint=0.3)
    # The lid is thrown back.
    lid = b @ spot((0, 0.46, 0.68), (-66, 0, 0))
    n = 6
    for i in range(n):
        a0, a1 = math.pi * i / n, math.pi * (i + 1) / n
        p0, p1 = (-0.45 - 0.45 * -math.cos(a0), 0.3 * math.sin(a0)), (-0.45 - 0.45 * -math.cos(a1), 0.3 * math.sin(a1))
        long = math.dist(p0, p1)
        put(kit, lid @ spot((0, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 0.04), (math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])), 0, 0)), kit.box((1.5, long + 0.02, 0.06), 0.014, 2), oak, tint=0.35 + 0.1 * (i % 3))
        for x in (-0.56, 0.56):
            put(kit, lid @ spot((x, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 0.06), (math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])), 0, 0)), kit.box((0.13, long + 0.03, 0.07), 0.012, 1), iron, tint=0.6)
    for x in (-0.72, 0.72):
        side = [(0.45 * math.cos(math.pi * i / 8) - 0.45, 0.3 * math.sin(math.pi * i / 8) + 0.02) for i in range(9)]
        put(kit, lid @ spot((x, 0, 0), (0, 0, 90)), kit.plate(side, 0.07, 0.012, 1), oak, tint=0.4)
    # Coins heap up to the brim and over it.
    put(kit, b, kit.ball((1.32, 0.78, 0.5), 28), gold, (0, 0, 0.6), tint=0.4)
    coin = lambda at, turn: put(kit, spot(at, turn), kit.lathe([(0.0, 0.016), (0.058, 0.016), (0.066, 0.022), (0.078, 0.02), (0.08, -0.014), (0.0, -0.016)], kit.pick(16, 12, 7), sharp=50), gold, tint=0.7, density=0.6)
    for i in range(kit.pick(56, 34, 14)):
        q, a = 0.94 * math.sqrt((i + 0.5) / kit.pick(56, 34, 14)), i * 2.39996
        x, y = 0.6 * q * math.cos(a), 0.34 * q * math.sin(a)
        coin((x, y, 0.65 + 0.26 * math.sqrt(max(0, 1 - q * q)) + 0.02), (18 * math.sin(i * 2.1) - 30 * q * math.sin(a), 18 * math.cos(i * 1.7) + 30 * q * math.cos(a), i * 40))
    for x, y, t in ((0.5, -0.66, 8), (0.3, -0.74, -12), (-0.42, -0.68, 14), (0.7, -0.5, 30)):
        coin((x, y, 0.1), (t, t * 0.5, 0))
    pearls = [(-0.44, -0.18, 0.86), (-0.36, -0.36, 0.8), (-0.3, -0.52, 0.7), (-0.26, -0.56, 0.5), (-0.16, -0.565, 0.4), (-0.06, -0.55, 0.5), (0.0, -0.46, 0.76)]
    beads = kit.pick(17, 13, 8)
    for p in kit.curve(pearls, beads):
        put(kit, HERE, nub(kit, (0.075, 0.075, 0.075), kit.pick(12, 9, 6)), paint("#fdf8f0", 0.1, edges=0), tuple(p), tint=0.7, density=0.6)
    put(kit, HERE, nub(kit, (0.17, 0.17, 0.14), 6 if kit.detail == "low" else 10), paint("#d9343f", 0.08, edges=1.0), (0.24, 0.06, 0.95), (20, 20, 0), tint=0.7)
    starfish(kit, spot((-0.72, -0.5, 0.09), (0, 0, 30)), 0.17, "#ee7f4b", False)

"""A china cat that beckons with a raised paw, with a red collar, a bell and a golden coin."""

import math

from harbour import shift
from kit import paint, plain
from mathutils import Vector
from shop import HERE, put, spot
from sushi import glaze


def build(kit):
    white, red, gold = glaze("#fdf6ea"), glaze("#cf3a2e"), paint("#f2b632", 0.22, 0.35)
    body = [((0, 0.03, 0.2), (0.74, 0.64, 0.42)), ((0, 0.02, 0.42), (0.6, 0.52, 0.42)), ((0, 0.0, 0.82), (0.72, 0.56, 0.54))]
    for x in (-1, 1):
        # Feet, then ears.
        body += [((x * 0.2, -0.27, 0.075), (0.23, 0.24, 0.16)), ((x * 0.24, 0.02, 1.05), (0.2, 0.13, 0.2)), ((x * 0.255, 0.02, 1.13), (0.1, 0.08, 0.13))]
    # The left paw holds the coin and the right one is raised.
    body += [((-0.25, -0.2, 0.44), (0.18, 0.26, 0.17)), ((-0.17, -0.31, 0.4), (0.17, 0.16, 0.16))]
    body += [((0.345, -0.1, 0.52), (0.18, 0.2, 0.24)), ((0.4, -0.16, 0.66), (0.17, 0.18, 0.24)), ((0.4, -0.2, 0.83), (0.19, 0.19, 0.2)), ((0.4, -0.24, 0.93), (0.19, 0.2, 0.15))]
    skin = kit.blob(body, 0.017, 5, kit.pick(6600, 2100, 410))
    put(kit, HERE, skin, white, tint=0.6)
    out = lambda x, z, lift=0.0: kit.drape(skin, [(x, z)], lift)[0]
    for x in (-1, 1):
        put(kit, spot((x * 0.245, -0.05, 1.075), (-6, x * 8, 0)), kit.ball((0.11, 0.05, 0.13), 16), glaze("#f3a39a"), tint=0.55)
        # Happy closed eyes.
        count = kit.pick(10, 7, 4)
        arc = kit.drape(skin, [(x * 0.155 + 0.085 * math.cos(a), 0.86 + 0.05 * math.sin(a)) for a in [math.pi * i / count for i in range(count + 1)]], -0.002)
        put(kit, HERE, kit.tube(arc, [0.012, 0.019, 0.012], 8, count), plain("#34303a", 0.4), tint=0.4)
        if kit.detail != "low":
            put(kit, HERE, kit.ball((0.13, 0.03, 0.085), 14), glaze("#f7b9ad"), out(x * 0.25, 0.74, -0.008), tint=0.6)
            for tilt in (-0.035, 0.035):
                a, b = out(x * 0.19, 0.76 + tilt * 0.4, 0.002), out(x * 0.29, 0.77 + tilt * 0.8, 0.012)
                put(kit, HERE, kit.tube([a, b], [0.007, 0.005], 6, 3), plain("#34303a", 0.4), density=0.6)
    put(kit, HERE, kit.ball((0.075, 0.045, 0.05), 14), glaze("#e8736a"), out(0, 0.785, 0.0), tint=0.5)
    if kit.detail != "low":
        for x in (-1, 1):
            put(kit, HERE, kit.tube(kit.drape(skin, [(0, 0.755), (x * 0.03, 0.725), (x * 0.075, 0.735)], -0.002), [0.009, 0.009], 7, 6), plain("#34303a", 0.4), density=0.7)
    # Collar, bell and coin.
    ring = [Vector((0.262 * math.cos(a), 0.215 * math.sin(a) - 0.005, 0.605 + 0.02 * math.sin(a))) for a in [2 * math.pi * i / 16 for i in range(17)]]
    put(kit, HERE, kit.tube(ring, [0.045, 0.045], 12, kit.pick(40, 24, 40)), red, tint=0.5)
    put(kit, HERE, kit.ball((0.13, 0.12, 0.13), 20), gold, (0, -0.245, 0.565), tint=0.6)
    coin = [(0.15 * math.cos(a), 0.215 * math.sin(a)) for a in [2 * math.pi * i / kit.pick(36, 22, 14) for i in range(kit.pick(36, 22, 14))]]
    put(kit, HERE, kit.plate(coin, 0.055, 0.016, 2), gold, (0.02, -0.375, 0.3), (-8, 6, 0), tint=0.55)
    if kit.detail != "low":
        for z in (0.36, 0.3, 0.24):
            put(kit, HERE, kit.box((0.13, 0.02, 0.026), 0.006, 1), paint("#c4871d", 0.35, 0.2), (0.02, -0.402 + (0.3 - z) * 0.14, z), (-8, 6, 0), tint=0.4, density=0.7)
    shift(kit, x=-0.06)

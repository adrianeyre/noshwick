"""The Beach's Lighthouse: blue and white, on a chalk headland, with its keeper's cottage and a path of steps."""

import math

from city import dome
from harbour import pane, railing, shift
from kit import metal, paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN, chalk, sand
from snow import nub


def build(kit):
    rock = chalk()
    lumps = [((0, 0.1, 0.55), (5.6, 4.2, 1.9)), ((-1.3, 0.35, 0.8), (3.2, 3.2, 1.9)), ((1.5, 0.2, 0.6), (3.0, 3.4, 1.6)), ((-2.3, -0.7, 0.35), (1.5, 1.6, 1.1)), ((2.4, -0.9, 0.3), (1.4, 1.5, 1.0)), ((0.2, -1.6, 0.25), (1.8, 1.4, 0.8)), ((0.6, 1.4, 0.6), (3.0, 1.8, 1.5)), ((1.55, 0.75, 0.75), (3.0, 2.9, 1.9)), ((-2.4, 1.3, 0.4), (1.3, 1.4, 1.2))]
    mound = kit.blob(lumps, 0.07, 5, kit.pick(9000, 3200, 700))
    for v in mound.vertices:
        # The top is level, and the sides fall steeply.
        v.co.z = max(0.0, min(v.co.z, 1.5 + (v.co.z - 1.5) * 0.12))
    put(kit, HERE, mound, rock, tint=0.5)
    white, blue, red = paint(CREAM, 0.45, edges=0.2), paint(SEA, 0.42, edges=0.2), paint(CORAL, 0.45)
    # The tower.
    x, y, foot = -1.3, 0.45, 1.42
    b = spot((x, y, foot))
    put(kit, b, kit.lathe([(0.0, 0.0), (1.12, 0.0), (1.14, 0.04), (1.14, 0.3), (1.08, 0.36), (0.0, 0.36)], 56, sharp=50), plain("#dccfb8", 0.8), tint=0.5)
    wide = lambda s: 0.62 + 0.36 * (1 - s) ** 1.4
    high, count = 4.7, 6
    for k in range(count):
        steps = kit.pick(4, 3, 1)
        line = [(wide((k + i / steps) / count), 0.34 + high * (k + i / steps) / count) for i in range(steps + 1)]
        put(kit, b, kit.lathe(line, kit.pick(56, 36, 18), sharp=80), white if k % 2 else blue, tint=0.55, grain=2)
    top = 0.34 + high
    put(kit, b, kit.lathe([(0.6, top - 0.3), (0.66, top - 0.18), (0.98, top), (1.02, top + 0.03), (1.02, top + 0.11), (0.0, top + 0.13)], 48, sharp=50), plain("#4a4f63", 0.5), tint=0.5)
    posts = kit.pick(14, 14, 8)
    rail = [(x + 0.94 * math.cos(2 * math.pi * i / posts), y + 0.94 * math.sin(2 * math.pi * i / posts), foot + top + 0.11) for i in range(posts + 1)]
    railing(kit, rail, white, 0.42, kit.pick(3, 2, 1), 0.022, posts=rail[:-1])
    room = top + 0.12
    put(kit, b, kit.lathe([(0.0, room), (0.6, room), (0.62, room + 0.24), (0.0, room + 0.26)], 40, sharp=50), blue, tint=0.5)
    put(kit, b, kit.lathe([(0.0, room + 0.24), (0.52, room + 0.24), (0.52, room + 1.0), (0.0, room + 1.0)], 36, sharp=60), paint("#9fd0dc", 0.08, edges=0), tint=0.7)
    put(kit, b, kit.lathe([(0.0, room + 0.4), (0.53, room + 0.4), (0.545, room + 0.5), (0.545, room + 0.72), (0.53, room + 0.82)], 36, sharp=60), paint("#ffd977", 0.12, edges=0), tint=0.9)
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8
        put(kit, b, kit.tube([(0.545 * math.cos(a), 0.545 * math.sin(a), room + 0.22), (0.545 * math.cos(a), 0.545 * math.sin(a), room + 1.02)], [0.027, 0.027], 8, 1), plain("#4a4f63", 0.5), tint=0.5)
    put(kit, b, kit.lathe([(0.0, room + 0.98), (0.7, room + 0.98), (0.72, room + 1.02), *dome(0.64, room + 1.04, 0.07, room + 1.5, kit.pick(8, 5, 3)), (0.0, room + 1.56)], 44, sharp=50), red, tint=0.5)
    put(kit, b, nub(kit, (0.2, 0.2, 0.19), 18), metal("sunshine", 0.3, 0.6), (0, 0, room + 1.63), tint=0.6)
    put(kit, b, kit.tube([(0, 0, room + 1.68), (0, 0, room + 2.1)], [0.02, 0.012], 8, 1), metal("steel", 0.4, 0.6), tint=0.6)
    for turn, z in ((0, 2.3), (90, 3.1), (-90, 1.7), (180, 2.7), (0, 4.0), (180, 4.2)):
        r = wide((z - 0.34) / high)
        pane(kit, b @ spot((0, 0, z), (0, 0, turn)) @ spot((0, -r + 0.02, 0)), 0.34, 0.5, "#4a4f63", 0.08, 0.12)
    door = b @ spot((0, -1.02, 0.34))
    put(kit, door, kit.box((0.66, 0.2, 1.14), 0.05, 3), plain("#4a4f63", 0.5), (0, 0, 0.57), tint=0.5)
    put(kit, door, kit.box((0.5, 0.06, 1.0), 0.03, 2), red, (0, -0.1, 0.52), tint=0.6)
    put(kit, door, nub(kit, (0.07, 0.05, 0.07), 12), metal("sunshine", 0.3, 0.7), (0.17, -0.15, 0.5), tint=0.6)
    # The cottage.
    c = spot((1.42, 0.5, 1.44), (0, 0, -6))
    put(kit, c, kit.box((2.4, 1.8, 0.5), 0.05, 2), plain("#dccfb8", 0.8), (0, 0, -0.17), tint=0.5)
    put(kit, c, kit.box((2.3, 1.7, 1.3), 0.03, 2), white, (0, 0, 0.65), tint=0.55)
    put(kit, c @ spot(turn=(0, 0, 90)), kit.plate([(-0.85, 1.28), (0.85, 1.28), (0, 2.06)], 2.28, 0.02, 1), white, tint=0.55)
    slope = math.degrees(math.atan2(0.8, 0.86))
    for s in (-1, 1):
        put(kit, c @ spot((0, s * 0.5, 1.7), (s * -slope, 0, 0)), kit.box((2.52, 1.34, 0.1), 0.025, 2), red, tint=0.5)
        rows = kit.pick(5, 3, 0)
        for i in range(rows):
            t = (i + 0.5) / rows - 0.5
            put(kit, c @ spot((0, s * 0.5, 1.7), (s * -slope, 0, 0)), kit.box((2.54, 0.05, 0.125), 0.015, 1), paint("#cf5a47", 0.5), (0, t * 1.22, 0), tint=0.4)
    put(kit, c, kit.box((0.34, 0.34, 0.8), 0.03, 2), plain("#dccfb8", 0.8), (0.74, 0.28, 2.05), tint=0.5)
    put(kit, c, kit.lathe([(0.0, 0.0), (0.11, 0.0), (0.09, 0.22), (0.0, 0.22)], 18, sharp=50), plain("#cf7448", 0.8), (0.74, 0.28, 2.44), tint=0.6)
    for wx in (-0.68, 0.72):
        pane(kit, c @ spot((wx, -0.86, 0.78)), 0.5, 0.56, SEA, 0.07, 0.05)
        put(kit, c, kit.box((0.62, 0.18, 0.14), 0.03, 2), blue, (wx, -0.94, 0.42), tint=0.5)
        for k in range(5) if kit.detail != "low" else ():
            put(kit, c, nub(kit, (0.12, 0.12, 0.12), 10), plain((CORAL, SUN, "#f7c6cf")[k % 3], 0.7), (wx - 0.24 + 0.12 * k, -0.95, 0.53), tint=0.6)
    put(kit, c, kit.box((0.54, 0.07, 0.98), 0.03, 2), blue, (0.02, -0.86, 0.49), tint=0.6)
    put(kit, c, nub(kit, (0.06, 0.05, 0.06), 10), metal("sunshine", 0.3, 0.7), (0.2, -0.91, 0.48), tint=0.6)
    # Steps come down to the sand, beside a rope rail.
    for i in range(8):
        t = i / 7
        put(kit, spot((0.14 - 0.1 * t, -1.36 - 1.0 * t, 1.42 - 1.36 * t), (0, 0, 4 - 10 * t)), kit.box((0.92, 0.32, 0.2), 0.03, 2), plain("#dccfb8", 0.85), tint=0.5)
    for s in (-1, 1):
        line = [(0.14 - 0.1 * t + s * 0.52, -1.3 - 1.02 * t, 1.46 - 1.4 * t) for t in (0, 0.5, 1)]
        railing(kit, line, white, 0.5, 1, 0.026)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.9, 0.0), (0.8, 0.05), (0.0, 0.06)], 30, sharp=70), sand(), (0.0, -2.1, 0), tint=0.5)
    railing(kit, [(-2.5, -0.62, 1.42), (-1.6, -1.0, 1.44), (-0.6, -1.14, 1.46)], white, 0.45, kit.pick(2, 2, 1), 0.024)
    shift(kit, y=0.355)

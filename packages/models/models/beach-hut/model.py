"""A striped wooden beach hut on short legs, with its doors open, bunting, and a surfboard against its side."""

import math

from harbour import rounded
from kit import metal, paint, plain, wood
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN, sand
from snow import nub


def build(kit):
    w, d, high, peak = 2.7, 2.9, 2.35, 3.45
    first, second, oak = paint(SEA, 0.5), paint(CREAM, 0.5), wood("#c58d52")
    put(kit, HERE, kit.box((3.0, 3.6, 0.14), 0.03, 2), oak, (0, -0.2, 0.36), tint=0.5, grain=0)
    for x in (-1.3, 1.3):
        for y in (-1.8, -0.2, 1.4):
            put(kit, HERE, kit.box((0.2, 0.2, 0.34), 0.03, 2), oak, (x, y, 0.17), tint=0.3)
    # Boards stand side by side, in two colours by turns.
    n, back = 10, 1.45
    each = w / n
    top = lambda x: high + (peak - high) * (1 - abs(x) / (w / 2 + 0.0))
    for y, front in ((-1.35, True), (back, False)):
        for i in range(n):
            x0, x1 = -w / 2 + each * i, -w / 2 + each * (i + 1)
            low = 0.43
            if front and max(abs(x0), abs(x1)) < 0.83:
                low = 2.25
            put(kit, spot((0, y, 0)), kit.plate([(x0 + 0.006, low), (x1 - 0.006, low), (x1 - 0.006, top(x1)), (x0 + 0.006, top(x0))], 0.1, 0.012, 1), first if i % 2 else second, tint=0.5)
    m = 10
    for side in (-1, 1):
        for i in range(m):
            y = -1.35 + (back + 1.35) * (i + 0.5) / m
            put(kit, HERE, kit.box((0.1, (back + 1.35) / m - 0.012, high - 0.43), 0.012, 1), first if i % 2 else second, (side * (w / 2 - 0.05), y, 0.43 + (high - 0.43) / 2), tint=0.5)
        slope = math.atan2(peak - high, w / 2)
        long = math.hypot(peak - high, w / 2) + 0.24
        b = spot((side * (w / 4 + 0.07), 0.02, (high + peak) / 2 + 0.02), (0, side * math.degrees(slope), 0))
        put(kit, b, kit.box((long, 3.3, 0.1), 0.025, 2), paint(CORAL, 0.55), tint=0.5)
        # The open doors.
        b = spot((side * 0.82, -1.4, 0.45), (0, 0, side * -62)) @ spot((side * 0.4, 0, 0))
        put(kit, b, kit.box((0.8, 0.07, 1.76), 0.015, 1), second, (0, 0, 0.88), tint=0.6)
        for z in (0.3, 1.46):
            put(kit, b, kit.box((0.76, 0.1, 0.14), 0.015, 1), first, (0, 0, z), tint=0.6)
    put(kit, HERE, kit.box((1.62, 0.12, 0.1), 0.02, 1), oak, (0, -1.38, 2.24), tint=0.6)
    put(kit, HERE, kit.box((2.4, 0.06, 1.8), 0.01, 1), plain("#5b4a50", 0.9), (0, 1.3, 1.36), tint=0.2)
    # Inside: a bench with a cushion, and towels on hooks.
    put(kit, HERE, kit.box((1.9, 0.6, 0.12), 0.03, 2), oak, (0, 0.8, 0.95), tint=0.5)
    put(kit, HERE, kit.box((1.7, 0.52, 0.16), 0.07, 3), plain(SUN, 0.8), (0, 0.78, 1.08), tint=0.6)
    put(kit, spot((0, -1.42, 2.76), (90, 0, 0)), kit.ring(0.2, 0.05, 28, 10), paint(CREAM, 0.4), tint=0.6)
    put(kit, spot((0, -1.41, 2.76), (90, 0, 0)), kit.rod(0.19, 0.04, 26, 0.006), plain("#4d7a94", 0.15), tint=0.4)
    for i in range(3):
        put(kit, HERE, kit.box((1.3, 0.24, 0.1), 0.02, 2), oak, (0, -2.0 - 0.0 * i, 0.27) if i == 0 else (0, -2.08, 0.15) if i == 1 else (0, -1.96, 0.05), tint=0.5)
    flags = kit.pick(9, 9, 5)
    for i in range(flags):
        t = (i + 0.5) / flags
        x = -1.3 + 2.6 * t
        z = 2.4 - 0.32 * math.sin(math.pi * t)
        put(kit, spot((x, -1.62, z + 0.1)), kit.plate([(-0.11, 0), (0.0, -0.25), (0.11, 0)], 0.016, 0.005, 1), paint((CORAL, SUN, CREAM)[i % 3], 0.7), tint=0.6)
    line = [(-1.42 + 2.84 * i / 10, -1.62, 2.5 - 0.32 * math.sin(math.pi * i / 10)) for i in range(11)]
    put(kit, HERE, kit.tube(line, [0.014, 0.014], 6, 14), plain(CREAM, 0.8), density=0.6)

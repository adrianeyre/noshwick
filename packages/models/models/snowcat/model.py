"""An orange snow tractor on two wide tracks, with a cab, a snow blade and lamps on its roof."""

import math

from city import lamp, place
from harbour import pane, porthole
from kit import metal, paint, plain, rubber
from shop import HERE, put, spot


def track(kit, x):
    """One track, that runs along y."""
    wide, half, low, r = 0.86, 1.75, 0.5, 0.5
    path = [(half + r * math.cos(b), low + r * math.sin(b)) for b in [math.pi / 2 - math.pi * i / 10 for i in range(11)]]
    path += [(-half + r * math.cos(b), low + r * math.sin(b)) for b in [-math.pi / 2 - math.pi * i / 10 for i in range(11)]]
    inner = [(y * 0.94, low + (z - low) * 0.76) for y, z in path]
    put(kit, spot((x, 0, 0), (0, 0, 90)), kit.plate(inner, wide - 0.08, 0.02, 1), rubber("#3a3640"), tint=0.25)
    closed = path + [path[0]]
    length = [0.0]
    for p, q in zip(closed, closed[1:]):
        length.append(length[-1] + math.dist(p, q))
    count = kit.pick(38, 38, 16)
    for i in range(count):
        want = length[-1] * i / count
        k = max(j for j in range(len(path)) if length[j] <= want)
        s = (want - length[k]) / (length[k + 1] - length[k])
        (y0, z0), (y1, z1) = closed[k], closed[k + 1]
        here = spot((x, y0 + (y1 - y0) * s, z0 + (z1 - z0) * s), (math.degrees(math.atan2(z1 - z0, y1 - y0)), 0, 0))
        put(kit, here, kit.box((wide, length[-1] / count * (0.72 if kit.detail != "low" else 1.0), 0.09), 0.016, 1), rubber("#4a4552"), (0, 0, -0.03), tint=0.4 + 0.1 * (i % 3), density=0.7)
        if kit.detail == "high":
            put(kit, here, kit.box((wide * 0.92, 0.035, 0.09), 0.01, 1), metal("steel", 0.4), (0, 0, -0.06 if z0 < low else -0.06), tint=0.5, density=0.6)
    side = 1 if x > 0 else -1
    for i in range(5):
        y = -half + 2 * half * i / 4
        wheel = spot((x + side * (wide / 2 - 0.02), y, low), (0, 90, 0))
        put(kit, wheel, kit.rod(0.34, 0.12, 32, 0.03), paint("#f2a531", 0.35), tint=0.5)
        put(kit, wheel, kit.rod(0.13, 0.17, 20, 0.03), metal("steel", 0.35), tint=0.5)
        for k in range(5) if kit.detail != "low" else ():
            a = 2 * math.pi * k / 5
            put(kit, wheel, kit.rod(0.035, 0.14, 10, 0.01), paint("charcoal", 0.5), (0.22 * math.cos(a), 0.22 * math.sin(a), 0), density=0.6)


def build(kit):
    orange, cream, dark, steel = paint("pumpkin", 0.28), paint("cream", 0.4), paint("#4a4552", 0.5), metal("steel", 0.35)
    for x in (-1, 1):
        track(kit, x * 1.22)
        # Mudguards.
        put(kit, HERE, kit.box((0.96, 3.9, 0.09), 0.035, 3), orange, (x * 1.22, 0.05, 1.18), tint=0.5)
    put(kit, HERE, kit.box((1.7, 4.0, 0.7), 0.06, 3), dark, (0, 0.05, 0.86), tint=0.3)
    # Bonnet, cab and a load bed.
    put(kit, HERE, kit.box((2.1, 1.15, 0.78), 0.14, 4), orange, (0, -1.4, 1.52), tint=0.55)
    put(kit, HERE, kit.box((2.36, 1.75, 0.86), 0.08, 3), orange, (0, 0.05, 1.62), tint=0.5)
    profile = [(-0.88, 2.0), (-0.62, 2.92), (0.92, 2.92), (0.92, 2.0)]
    put(kit, spot((0, 0.05, 0), (0, 0, 90)), kit.plate(profile, 2.26, 0.08, 3), cream, tint=0.55)
    put(kit, HERE, kit.box((2.44, 1.86, 0.14), 0.06, 4), orange, (0, 0.2, 2.98), tint=0.6)
    slope = math.degrees(math.atan2(0.26, 0.92))
    for x in (-0.55, 0.55):
        pane(kit, spot((x, -0.73, 2.47), (-slope, 0, 0)), 0.96, 0.68, "charcoal", 0.05)
    for x in (-1, 1):
        pane(kit, spot((x * 1.135, -0.14, 2.45), (0, 0, 90 * x)), 0.68, 0.62, "charcoal", 0.05)
        pane(kit, spot((x * 1.135, 0.6, 2.45), (0, 0, 90 * x)), 0.56, 0.62, "charcoal", 0.05)
        put(kit, spot((x * 1.19, 0.22, 1.72)), kit.box((0.03, 0.72, 0.62), 0.012, 2), cream, tint=0.5)
        put(kit, spot((x * 1.23, 0.48, 1.8)), kit.box((0.04, 0.2, 0.05), 0.015, 2), steel, tint=0.5)
        lamp(kit, (x * 0.74, -1.98, 1.62), 0.17, turn=(90, 0, 0))
    lamp(kit, (0, 0.98, 1.4), 0.09, "#e5432f", turn=(-90, 0, 0))
    for i, x in enumerate((-0.84, -0.28, 0.28, 0.84)):
        put(kit, spot((x, -0.6, 3.08)), kit.box((0.28, 0.16, 0.2), 0.05, 3), dark, tint=0.5)
        lamp(kit, (x, -0.69, 3.09), 0.085, turn=(90, 0, 0))
    for i in range(5) if kit.detail != "low" else ():
        put(kit, spot((0, -1.98, 1.32 + 0.09 * i)), kit.box((1.0, 0.04, 0.04), 0.012, 1), dark, tint=0.4, density=0.7)
    # The bed carries boxes.
    put(kit, HERE, kit.box((2.36, 1.3, 0.1), 0.03, 2), dark, (0, 1.6, 1.3), tint=0.4)
    for x, y, w, d in [(-1.15, 1.6, 0.06, 1.3), (1.15, 1.6, 0.06, 1.3), (0, 2.22, 2.36, 0.06)]:
        put(kit, HERE, kit.box((w, d, 0.42), 0.02, 2), orange, (x, y, 1.55), tint=0.5)
    for x, y, s, colour in [(-0.6, 1.55, 0.72, "#5d86a8"), (0.25, 1.4, 0.6, "sunshine"), (0.72, 1.82, 0.54, "#5d86a8")]:
        put(kit, spot((x, y, 1.35 + s / 2), (0, 0, 6 if x < 0 else -4)), kit.box((s * 1.15, s, s), 0.05, 3), paint(colour, 0.45), tint=0.5)
        put(kit, spot((x, y, 1.35 + s * 0.78), (0, 0, 6 if x < 0 else -4)), kit.box((s * 1.18, s * 1.03, 0.05), 0.015, 1), dark, tint=0.5, density=0.6)
    # The exhaust and the blade.
    kit.add(kit.tube([(0.86, -0.92, 1.8), (0.86, -0.92, 2.45), (0.86, -0.84, 2.62)], [0.07, 0.07], 14, 10), steel, tint=0.5)
    blade = [(-2.42, 0.12), (-2.36, 0.12), (-2.24, 0.46), (-2.24, 0.78), (-2.4, 1.16), (-2.47, 1.16), (-2.33, 0.78), (-2.33, 0.46)]
    put(kit, spot((0, 0, 0), (0, 0, 90)), kit.plate(blade, 3.2, 0.012, 1), paint("sunshine", 0.35), tint=0.5)
    put(kit, HERE, kit.box((3.22, 0.07, 0.1), 0.02, 2), steel, (0, -2.4, 0.13), tint=0.5)
    for x in (-0.62, 0.62):
        kit.add(kit.tube([(x, -2.26, 0.6), (x, -1.8, 0.75)], [0.08, 0.08], 12, 1), dark, tint=0.5)
        kit.add(kit.tube([(x * 0.7, -2.28, 0.9), (x * 0.7, -1.9, 1.15)], [0.05, 0.05], 12, 1), steel, tint=0.5)

"""A fishmonger's stall: a sloping bed of ice and fish under a striped blind."""

import random

from city import awning
from harbour import fish, shift
from kit import paint, plain, wood
from mathutils import Matrix
from shop import spot, stock


def build(kit):
    white, oak = wood("cream", painted=True), wood("dark oak")
    blue = wood("#2f7fae", painted=True)
    w = 2.6
    # The counter.
    kit.add(kit.box((w, 1.3, 0.1), 0.02, 2), oak, at=(0, 0.02, 0.05), tint=0.4)
    kit.add(kit.box((w - 0.1, 1.2, 0.62), 0.02, 2), blue, at=(0, 0.02, 0.4), tint=0.5)
    count = 9
    for turn, wide, out in ((0, w - 0.1, 0.58), (180, w - 0.1, 0.62), (90, 1.2, 1.25), (270, 1.2, 1.25)):
        n = count if turn % 180 == 0 else 4
        for i in range(n):
            if kit.detail == "low" and n == 4:
                continue
            x = -wide / 2 + wide * (i + 0.5) / n
            kit.add(kit.box((wide / n - 0.03, 0.04, 0.54), 0.012, 1), blue if i % 2 else white, matrix=Matrix.Rotation(turn * 0.0174532925, 4, "Z") @ Matrix.Translation((x if turn != 180 else x, -out, 0.4)), tint=0.45 + 0.1 * (i % 3))
    # The tray slopes down to the front.
    slope = 13
    tray = spot((0, -0.02, 0.86), (slope, 0, 0))
    kit.add(kit.box((w + 0.06, 1.4, 0.07), 0.02, 2), oak, matrix=tray @ Matrix.Translation((0, 0, -0.02)), tint=0.5)
    for y in (-0.7, 0.7):
        kit.add(kit.box((w + 0.1, 0.07, 0.2), 0.022, 2), oak, matrix=tray @ Matrix.Translation((0, y, 0.05)), tint=0.6)
    for x in (-1, 1):
        kit.add(kit.box((0.07, 1.36, 0.198), 0.022, 2), oak, matrix=tray @ Matrix.Translation((x * (w / 2 + 0.01), 0, 0.05)), tint=0.55)
    shuffle = random.Random(8)
    lumps = [((x * 0.6, 0, 0.03), (0.9, 1.34, 0.15)) for x in (-1.3, -0.7, 0, 0.7, 1.3)]
    for i in range(19):
        for j in range(10):
            lumps.append((((i - 9) * 0.134 + shuffle.uniform(-0.03, 0.03), (j - 4.5) * 0.134 + shuffle.uniform(-0.03, 0.03), 0.075 + shuffle.uniform(-0.015, 0.02)), shuffle.uniform(0.13, 0.19)))
    lumps = [((min(1.16, max(-1.16, x)), min(0.58, max(-0.58, y)), z), size) for (x, y, z), size in lumps]
    kit.add(kit.blob(lumps, 0.03, 2, kit.pick(6000, 2000, 420)), plain("#e3f3f8", 0.22, 9.0, 0.008), matrix=tray, tint=0.7)
    # Each kind of fish is drawn once.
    kinds = [("#5f9fc4", "#f0f4f2", 0.62), ("#ee8a6a", "#fbe3d0", 0.66), ("#6d8fb0", "#eef2ee", 0.56), ("#e9b84c", "#fdf0cf", 0.6)]
    places = [[] for _ in kinds]
    for column in range(8):
        kind = (column // 2) % 4
        for row in range(2 if kit.detail != "low" else 1):
            x, y = -1.1 + 0.315 * column, (-0.31 if row == 0 else 0.33) * (1 if kit.detail != "low" else 0.2)
            places[kind].append(tray @ spot((x, y, 0.105 + 0.012 * (column % 2)), (0, 0, -90 + shuffle.uniform(-7, 7) + 6)))
    for (back, belly, long), spots in zip(kinds, places):
        stock(kit, lambda base, back=back, belly=belly, long=long: fish(kit, base, long, back, belly, 0.8), spots)
    # Lemons between the rows, and price tags.
    for i in range(4):
        x = -0.78 + 0.63 * i
        if kit.detail != "low":
            kit.add(kit.ball((0.13, 0.1, 0.1), 14), paint("sunshine", 0.4, edges=0), matrix=tray @ Matrix.Translation((x - 0.16, 0.0, 0.17)), tint=0.6)
            kit.add(kit.ball((0.12, 0.1, 0.1), 14), paint("sunshine", 0.4, edges=0), matrix=tray @ Matrix.Translation((x - 0.03, 0.03, 0.16)) @ Matrix.Rotation(0.8, 4, "Z"), tint=0.5)
        kit.add(kit.box((0.26, 0.022, 0.18), 0.012, 2), plain("cream", 0.6), matrix=tray @ Matrix.Translation((x - 0.16, -0.755, 0.12)), tint=0.7)
        kit.add(kit.box((0.15, 0.012, 0.035), 0.004, 1), plain("charcoal", 0.6), matrix=tray @ Matrix.Translation((x - 0.16, -0.769, 0.14)), tint=0.4)
    # Posts hold up the blind.
    for x in (-1, 1):
        kit.add(kit.box((0.1, 0.1, 2.56), 0.018, 2), white, at=(x * 1.27, 0.66, 1.28), tint=0.5)
        kit.add(kit.box((0.1, 0.1, 2.16), 0.018, 2), white, at=(x * 1.27, -0.62, 1.08), tint=0.5)
        kit.add(kit.tube([(x * 1.27, 0.66, 2.5), (x * 1.27, -0.62, 2.13)], [0.04, 0.04], 10, 1), white, tint=0.5)
    for y, z in ((0.66, 2.5), (-0.62, 2.12)):
        kit.add(kit.box((2.54, 0.08, 0.1), 0.016, 2), white, at=(0, y, z), tint=0.6)
    awning(kit, 2.84, 1.72, 0.5, (0, 0.76, 2.66), "#2f7fae", "cream", 0.24)
    # A wooden fish hangs from the front rail.
    kit.add(kit.tube([(-0.25, -0.62, 2.1), (-0.25, -0.62, 1.86)], [0.012, 0.012], 6, 1), plain("charcoal", 0.6), density=0.5)
    kit.add(kit.tube([(0.2, -0.62, 2.1), (0.2, -0.62, 1.86)], [0.012, 0.012], 6, 1), plain("charcoal", 0.6), density=0.5)
    shape = [(-0.42, 0.0), (-0.33, 0.1), (-0.16, 0.155), (0.04, 0.13), (0.22, 0.05), (0.4, 0.15), (0.36, 0.0), (0.4, -0.15), (0.22, -0.05), (0.04, -0.13), (-0.16, -0.155), (-0.33, -0.1)]
    kit.add(kit.plate(shape, 0.06, 0.016, 2), wood("pumpkin", painted=True), at=(0, -0.62, 1.8), tint=0.5)
    for side in (-1, 1):
        kit.add(kit.ball((0.055, 0.02, 0.055), 14), plain("#fffaf0", 0.4), at=(-0.27, -0.62 + side * 0.032, 1.83), tint=0.7)
    shift(kit, y=0.1)

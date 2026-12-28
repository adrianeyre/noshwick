"""A tall bookcase, crammed with books and a few toys."""

import random

from bedroom import foot, star
from kit import paint, plain, wood
from shop import put, spot, stock

COLOURS = ("barn red", "sky", "sunshine", "deep leaf", "blossom", "pumpkin", "duck egg", "#7a5ea8", "cream")


def volume(kit, base, wide, high, colour):
    """A book that stands with its spine to the front."""
    put(kit, base, kit.box((wide, 0.56, high), 0.018, 2), plain(colour, 0.5), (0, 0, high / 2), tint=0.55)
    put(kit, base, kit.box((wide * 0.72, 0.53, high - 0.02), 0.005, 1), plain("#fbf1dc", 0.8), (0, 0.022, high / 2 + 0.018), tint=0.6)
    if kit.detail != "low":
        trim = paint("cream" if colour != "cream" else "barn red", 0.4)
        for z in (0.2, 0.82):
            put(kit, base, kit.box((wide * 1.015, 0.02, high * 0.045), 0.004, 1), trim, (0, -0.274, high * z), tint=0.6)


def build(kit):
    body, back, oak = wood("deep leaf", painted=True), wood("cream", painted=True), wood("oak", roughness=0.5)
    wide, deep, high = 3.5, 1.02, 3.86
    for x in (-1, 1):
        kit.add(kit.box((0.13, deep, high), 0.035, 3), body, at=(x * (wide / 2 - 0.065), 0, 0.2 + high / 2), tint=0.5, grain=2)
        kit.add(kit.plate(star(0.3), 0.03, 0.01, 2), paint("sunshine", 0.35), at=(x * (wide / 2 + 0.005), 0, 3.3), turn=(0, 0, 90), tint=0.6)
    kit.add(kit.box((wide - 0.1, 0.06, high - 0.06), 0.015, 1), back, at=(0, deep / 2 - 0.04, 0.2 + high / 2), tint=0.5, grain=2)
    kit.add(kit.box((wide + 0.1, deep + 0.12, 0.14), 0.045, 4), oak, at=(0, 0, 4.1), tint=0.6, grain=0)
    kit.add(kit.box((wide + 0.08, deep + 0.1, 0.16), 0.045, 4), body, at=(0, 0, 0.27), tint=0.55, grain=0)
    for x in (-1.5, 1.5):
        for y in (-0.36, 0.36):
            foot(kit, (x, y, 0), 0.13, 0.21, oak)
    levels = [0.35, 1.29, 2.23, 3.17]
    for z in levels[1:]:
        kit.add(kit.box((wide - 0.2, deep - 0.06, 0.08), 0.022, 2), body, at=(0, -0.01, z - 0.04), tint=0.6, grain=0)
    kit.add(kit.box((0.09, deep - 0.08, 0.86), 0.022, 2), body, at=(0.35, -0.01, 1.72), tint=0.5, grain=2)
    # Nine books, each copied to many places. Gaps are left for the toys.
    shuffle = random.Random(11)
    sizes = [(0.13 + 0.03 * ((k * 5) % 4), 0.62 + 0.045 * ((k * 7) % 5)) for k in range(9)]
    places = {k: [] for k in range(9)}
    for level, (start, end) in ((0, (-1.62, 0.1)), (0, (0.98, 1.62)), (1, (-1.62, -0.72)), (1, (0.42, 1.62)), (2, (-0.75, 1.62)), (3, (-1.62, 0.35)), (3, (1.1, 1.62))):
        x, last = start, -1
        while True:
            k = shuffle.choice([k for k in range(9) if k != last])
            w = sizes[k][0]
            if x + w > end:
                break
            places[k].append(spot((x + w / 2, -0.12 + shuffle.uniform(-0.03, 0.03), levels[level])))
            x, last = x + w + 0.006, k
        if end < 1.6 and x + 0.2 < end + 0.3:
            # The last one leans on the others.
            k = (last + 4) % 9
            places[k].append(spot((x + sizes[k][0] / 2 + 0.145, -0.12, levels[level] + 0.012), (0, -11, 0)))
    for k, spots in places.items():
        stock(kit, lambda base, k=k: volume(kit, base, *sizes[k], COLOURS[k]), spots)
    # A flat pile, a ball, a small ship and a money box.
    z = levels[0]
    for (w, h), colour, turn in (((0.62, 0.13), "sky", 3), ((0.56, 0.11), "sunshine", -5), ((0.5, 0.12), "barn red", 6)):
        base = spot((0.55, -0.1, z), (0, 0, turn))
        put(kit, base, kit.box((w, 0.5, h), 0.02, 2), plain(colour, 0.5), (0, 0, h / 2), tint=0.55)
        put(kit, base, kit.box((w - 0.03, 0.48, h * 0.7), 0.005, 1), plain("#fbf1dc", 0.8), (0.02, -0.018, h / 2), tint=0.6)
        z += h
    kit.add(kit.ball((0.4, 0.4, 0.4), 32), paint("pumpkin", 0.3), at=(0.55, -0.1, z + 0.195), tint=0.55)
    kit.add(kit.ring(0.198, 0.012, 40, 8), paint("cream", 0.3), at=(0.55, -0.1, z + 0.195), turn=(20, 30, 0), tint=0.6)
    ship = spot((-0.2, -0.14, levels[1]))
    hull = [(-0.36, 0.2), (0.4, 0.2), (0.27, 0.0), (-0.27, 0.0)]
    put(kit, ship, kit.plate(hull, 0.24, 0.03, 3), wood("barn red", painted=True), (0, 0, 0.0), tint=0.5)
    put(kit, ship, kit.rod(0.016, 0.6, 12, 0.004), oak, (0, 0, 0.46), tint=0.6)
    put(kit, ship, kit.plate([(0.03, 0.26), (0.33, 0.26), (0.03, 0.72)], 0.025, 0.008, 1), plain("cream", 0.8), tint=0.6)
    put(kit, ship, kit.plate([(-0.03, 0.26), (-0.26, 0.26), (-0.03, 0.62)], 0.025, 0.008, 1), plain("sunshine", 0.8), tint=0.6)
    pig = spot((-1.2, -0.14, levels[2]), (0, 0, -24))
    pink = paint("blossom", 0.22, edges=0)
    put(kit, pig, kit.ball((0.5, 0.62, 0.46), 34), pink, (0, 0, 0.33), tint=0.6)
    put(kit, pig, kit.rod(0.1, 0.09, 26, 0.03), pink, (0, -0.32, 0.35), (90, 0, 0), tint=0.55)
    for side in (-1, 1):
        put(kit, pig, kit.ball((0.045, 0.03, 0.05), 14), paint("charcoal", 0.15, edges=0), (side * 0.115, -0.264, 0.43), tint=0.4)
        put(kit, pig, kit.ball((0.03, 0.02, 0.04), 10), plain("#a4544f", 0.6), (side * 0.035, -0.367, 0.35), tint=0.4)
        put(kit, pig, kit.lathe([(0.0, 0.0), (0.075, 0.0), (0.0, 0.14)], 14, sharp=80), pink, (side * 0.14, -0.14, 0.51), (18, side * 24, 0), tint=0.5)
        for y in (-0.15, 0.15):
            put(kit, pig, kit.rod(0.06, 0.16, 18, 0.02), pink, (side * 0.13, y, 0.08), tint=0.5)
    robot = spot((0.72, -0.12, levels[3]))
    put(kit, robot, kit.ball((0.44, 0.44, 0.44), 36), paint("sky", 0.25, edges=0), (0, 0, 0.36), (0, 0, 40), tint=0.55)
    for at, size in (((-0.09, -0.185, 0.42), (0.17, 0.06, 0.15)), ((0.1, -0.187, 0.3), (0.14, 0.06, 0.17)), ((0.03, -0.12, 0.535), (0.15, 0.12, 0.05))):
        put(kit, robot, kit.ball(size, 18), paint("leaf", 0.35, edges=0), at, tint=0.55)
    put(kit, robot, kit.lathe([(0.0, 0.0), (0.16, 0.0), (0.165, 0.02), (0.04, 0.05), (0.035, 0.14), (0.0, 0.15)], 30, sharp=50), oak, tint=0.5)

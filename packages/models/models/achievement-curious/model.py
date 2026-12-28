"""An award: an open Album with pictures in it, under a golden magnifying glass."""

import math

from awards import Group, TOP, everything, fruit, gold, leaf, leaf_skin, magnifier, place, plinth, star_line
from kit import paint, plain
from school import pages


def build(kit):
    plinth(kit, "deep leaf")
    base, shine = everything(kit), gold()
    base.add(kit.lathe([(0.0, 0.0), (0.2, 0.0), (0.2, 0.02), (0.11, 0.045), (0.055, 0.1), (0.05, 0.22), (0.075, 0.27), (0.0, 0.3)], 56, sharp=50), shine, at=(0, 0.1, TOP - 0.004), tint=0.6)
    book = Group(kit, place((0, 0.04, TOP + 0.38), x=52))
    half, tall = 0.44, 0.58
    cover = plain("#b8322a", 0.5, 60.0, 0.0008)
    steps = kit.pick(18, 10, 5)
    rise = lambda s: 0.012 + 0.075 * math.sin(math.pi * min(1.0, s * 1.02) ** 0.62) * (1 - 0.45 * s)
    for side in (-1, 1):
        book.add(kit.box((half + 0.03, tall + 0.05, 0.026), 0.011, 3), cover, at=(side * (half + 0.03) / 2, 0, -0.018), turn=(0, side * -2, 0), tint=0.5)
        for y in (-1, 1):
            book.add(kit.box((0.075, 0.075, 0.034), 0.012, 3), shine, at=(side * (half + 0.002), y * (tall / 2 - 0.002), -0.018), turn=(0, side * -2, 0), tint=0.6)
        line = [(side * (0.004 + half * i / steps), rise(i / steps)) for i in range(steps + 1)]
        block = [(line[0][0], -0.004), *line, (line[-1][0], -0.004)]
        book.add(kit.plate(block if side < 0 else list(reversed(block)), tall, 0.006, 2), pages(), tint=0.6)
        # The page on top, which is clean.
        sheet = [*[(x, z + 0.004) for x, z in line], *[(x, z - 0.001) for x, z in reversed(line)]]
        book.add(kit.plate(sheet if side < 0 else list(reversed(sheet)), tall - 0.012, 0.002, 1), plain("#fff8e6", 0.75, 40.0, 0.0003), tint=0.6)
    book.add(kit.tube([(0, -tall / 2 - 0.02, -0.012), (0, tall / 2 + 0.02, -0.012)], [0.03, 0.03], segments=20, along=2), cover, tint=0.4)
    # A ribbon to keep the place.
    book.add(kit.tube([(0.0, tall / 2, 0.028), (0.006, 0.0, 0.03), (0.0, -tall / 2 - 0.01, 0.022), (0.02, -tall / 2 - 0.05, -0.05), (0.03, -tall / 2 - 0.045, -0.14)], [0.011, 0.011], segments=8, along=30), paint("sky", 0.4), tint=0.6)

    def lean(s):
        """How much the page slopes there, in degrees."""
        return math.degrees(math.atan2(rise(s + 0.02) - rise(s - 0.02), 0.04 * half))

    def frame(side, s, y, wide, high, colour):
        spot = place((side * half * s, y, rise(s) + 0.009), y=-side * lean(s))
        book.add(kit.box((wide + 0.024, high + 0.024, 0.008), 0.003, 1), shine, matrix=spot, tint=0.6)
        book.add(kit.box((wide, high, 0.012), 0.003, 1), paint(colour, 0.4, edges=0.0), matrix=spot @ place((0, 0, 0.001)), tint=0.6)
        return Group(kit, book.matrix @ spot @ place((0, 0, 0.008)))

    # Pictures on the left: an apple, a star and a flower. On the right, one more star and lines to be filled.
    picture = frame(-1, 0.52, 0.12, 0.27, 0.21, "duck egg")
    picture.add(kit.ball((0.13, 0.125, 0.05), 28), fruit("#c9202a", "#f0a63c"), at=(0, -0.008, 0.006), tint=0.6)
    picture.add(kit.tube([(0, 0.05, 0.02), (0.01, 0.085, 0.016)], [0.007, 0.007], segments=8, along=2), plain("#6b4526", 0.7), tint=0.4)
    blade, veins = leaf(kit, 0.06, 0.034, 0.1)
    picture.add(blade, leaf_skin(), at=(0.008, 0.07, 0.016), turn=(0, 0, 15), mask=veins, tint=0.6)
    picture = frame(-1, 0.31, -0.14, 0.125, 0.15, "sunshine")
    picture.add(kit.plate(star_line(0.052, 0.5), 0.016, 0.004, 2), paint("barn red", 0.3, edges=0.0), turn=(-90, 0, 0), at=(0, 0, 0.004), tint=0.6)
    picture = frame(-1, 0.72, -0.14, 0.125, 0.15, "sky")
    for i in range(6):
        a = math.pi / 3 * i
        picture.add(kit.ball((0.036, 0.036, 0.018), 14), paint("cream", 0.4, edges=0.0), at=(0.027 * math.cos(a), 0.027 * math.sin(a), 0.004), tint=0.7, density=0.7)
    picture.add(kit.ball((0.032, 0.032, 0.026), 14), paint("sunshine", 0.3, edges=0.0), at=(0, 0, 0.006), tint=0.6)
    if kit.detail != "low":
        for row, wide in enumerate((0.8, 0.86, 0.6)):
            y = -0.12 - 0.05 * row
            path = [(half * s, y, rise(s) + 0.005) for s in [0.12 + wide * 0.9 * i / 6 for i in range(7)]]
            book.add(kit.tube(path, [0.0055, 0.0055], segments=6, along=18), plain("#8d7a66", 0.8), tint=0.5)
    picture = frame(1, 0.52, 0.11, 0.27, 0.22, "leaf")
    picture.add(kit.lathe([(0.0, 0.03), (0.035, 0.026), (0.055, 0.012), (0.06, 0.0)], 32, sharp=180), paint("pumpkin", 0.3, edges=0.0), at=(0, -0.01, 0), tint=0.6)

    glass = Group(kit, place((0.17, -0.2, TOP + 0.66), x=-34, y=-32, z=8))
    magnifier(kit, glass, 0.165, 0.26, "sky")

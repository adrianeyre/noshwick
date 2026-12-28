"""A small football goal with a rope net, corner flags of its own colour and a ball in the back of the net."""

import math

from kit import paint, plain
from school import bar, base_plate


def build(kit):
    white, cord = paint("cream", 0.28), plain("#e9e2cf", 0.9, 60.0, 0.002)
    wide, high, front, back, lip = 2.0, 2.1, -0.75, 0.78, 0.0
    for x in (-wide, wide):
        bar(kit, [(x, front, 0.0), (x, front, high)], 0.075, white, segments=26)
        bar(kit, [(x, front, high), (x, lip, high - 0.03), (x, back, 0.09)], 0.045, white, along=2, segments=18)
        kit.add(kit.ball((0.152,) * 3, 24), white, at=(x, front, high), tint=0.5)
        kit.add(kit.ball((0.092,) * 3, 16), white, at=(x, lip, high - 0.03), tint=0.5)
        bar(kit, [(x, front, 0.06), (x, back, 0.06)], 0.05, white, segments=18)
        for z in (0.16, 1.9):
            kit.add(kit.lathe([(0.073, -0.07), (0.083, -0.06), (0.083, 0.06), (0.073, 0.07)], 26, sharp=50), paint("barn red", 0.35), at=(x, front, z), tint=0.6)
    bar(kit, [(-wide, front, high), (wide, front, high)], 0.075, white, segments=26)
    bar(kit, [(-wide, back, 0.08), (wide, back, 0.08)], 0.055, white, segments=18)
    bar(kit, [(-wide, lip, high - 0.03), (wide, lip, high - 0.03)], 0.035, white, segments=16)
    # The net. Its cords bulge a little where the ball went in.
    thick, sides = kit.pick(0.012, 0.016, 0.026), kit.pick(6, 5, 4)
    bulge = lambda x, share: 0.16 * math.exp(-(((x - 0.5) / 0.6) ** 2)) * math.sin(math.pi * share)
    def spot(x, share):
        """A place on the net, from the crossbar over the top and down the back."""
        flat = lip - front
        slope = math.hypot(back - lip, high - 0.12)
        gone = share * (flat + slope)
        if gone <= flat:
            return (x, front + gone, high - 0.03 * gone / flat)
        part = (gone - flat) / slope
        return (x, lip + (back - lip) * part + bulge(x, part) * 0.55, high - 0.03 - (high - 0.12) * part)
    across, down = kit.pick(20, 14, 8), kit.pick(14, 10, 6)
    bends = kit.pick(14, 10, 6)
    for i in range(1, across):
        x = -wide + 2 * wide * i / across
        kit.add(kit.tube([spot(x, k / bends) for k in range(bends + 1)], [thick, thick], segments=sides, along=bends) if kit.detail != "high" else kit.tube([spot(x, k / bends) for k in range(bends + 1)], [thick, thick], segments=6, along=bends * 2), cord, tint=0.5, density=0.4)
    for k in range(1, down):
        points = [spot(-wide + 2 * wide * i / 10, k / down) for i in range(11)]
        kit.add(kit.tube(points, [thick, thick], segments=sides, along=kit.pick(20, 20, 20)), cord, tint=0.5, density=0.4)
    for x in (-wide, wide):
        edge = lambda z: back - (back - lip) * (z - 0.08) / (high - 0.11)
        rows, columns = kit.pick(9, 7, 4), kit.pick(7, 5, 3)
        for i in range(1, rows):
            z = high * i / rows
            bar(kit, [(x, front, z), (x, edge(z), z)], thick, cord, segments=sides, density=0.4)
        for i in range(1, columns):
            y = front + (back - front) * i / columns
            top = high if y < lip else high - 0.03 - (high - 0.11) * (y - lip) / (back - lip)
            bar(kit, [(x, y, 0.06), (x, y, top)], thick, cord, segments=sides, density=0.4)

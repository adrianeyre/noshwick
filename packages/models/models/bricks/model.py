"""A neat stack of red bricks, with the last ones put down askew."""

from building_site import bricks
from shop import spot

LONG, DEEP, HIGH = 0.52, 0.25, 0.24


def build(kit):
    places = []
    for row, y in enumerate((-0.262, 0, 0.262)):
        for x in (-0.27, 0.27):
            places.append(spot((x, y, HIGH / 2), (0, 0, (row * 7 + x * 9) % 3 - 1.5)))
    for x in (-0.4, -0.13, 0.14, 0.41):
        places.append(spot((x, -0.11, HIGH * 1.5 + 0.006), (0, 0, 90 + x * 5)))
    for x in (-0.27, 0.27):
        places.append(spot((x, 0.265, HIGH * 1.5 + 0.006), (0, 0, 2 - x * 6)))
    places += [spot((-0.24, -0.12, HIGH * 2.5 + 0.012), (0, 0, 7)), spot((0.25, 0.06, HIGH * 2.5 + 0.012), (0, 0, -24)), spot((-0.22, 0.2, HIGH * 2.5 + 0.012), (0, 0, -4))]
    bricks(kit, places, (LONG, DEEP, HIGH))

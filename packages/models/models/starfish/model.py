"""An orange starfish that leans on a round pebble, with a small yellow one beside it."""

from garden import stones
from harbour import shift
from shop import spot
from shore import starfish


def build(kit):
    stones(kit, [((0.06, 0.2, 0.13), (0.6, 0.44, 0.34), 20)], 3)
    starfish(kit, spot((0, 0.02, 0.17), (26, 0, 18)), 0.56, "#ee7f4b")
    starfish(kit, spot((0.36, -0.36, 0.0), (0, 0, 50)), 0.22, "#f2bd3f")
    shift(kit, z=0.055)

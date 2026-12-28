"""Two pieces of salmon on rice, on a red plate."""

from shop import HERE, spot
from sushi import dish, nigiri


def build(kit):
    dish(kit, HERE, 0.55, "#c9382c")
    for y, turn in ((-0.2, 14), (0.21, 10)):
        nigiri(kit, spot((0, y, 0.055), (0, 0, turn), 1.12), "salmon")

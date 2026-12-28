"""A magnifying glass with a brass rim and a turned handle."""

from held import TEXTURES, Holder, gold, timber  # noqa: F401
from kit import paint

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.turned([(0.0, -0.085), (0.013, -0.084), (0.018, -0.07), (0.0155, -0.045), (0.0125, 0.0), (0.0145, 0.045), (0.0175, 0.062), (0.013, 0.074), (0.0, 0.074)], timber("#5a3524"), segments=20)
    hold.rod(0.07, 0.112, 0.0085, gold(), segments=14)
    hold.add(kit.ring(0.083, 0.0095, 44, 12), gold(), at=(0, 0, 0.2), turn=(90, 0, 0), density=1.0)
    hold.ball((0.156, 0.02, 0.156), paint("#e6f4fa", 0.04, edges=0), at=(0, 0, 0.2), segments=30, part="glass", density=0.7)

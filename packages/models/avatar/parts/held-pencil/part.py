"""A yellow pencil, sharpened and much too large."""

from held import TEXTURES, Holder, silver  # noqa: F401
from kit import paint, plain

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    r = 0.021
    hold.turned([(0.0, -0.17), (r, -0.17), (r, 0.2), (0.0, 0.2)], paint("#f2b92f", 0.34), segments=6 if kit.detail == "high" else 12 if kit.detail == "medium" else 24, sharp=20, density=1.0)
    hold.rod(-0.2, -0.165, 0.0225, silver(), segments=22)
    hold.turned([(0.0, -0.232), (0.014, -0.231), (0.02, -0.224), (0.021, -0.2), (0.0, -0.2)], plain("#e88a9a", 0.8), segments=20)
    hold.turned([(0.0, 0.198), (0.0212, 0.198), (0.0085, 0.262), (0.0, 0.262)], plain("#e9c592", 0.7, 60.0), segments=22)
    hold.turned([(0.0, 0.258), (0.0092, 0.258), (0.002, 0.292), (0.0, 0.293)], plain("#33363f", 0.45), segments=18)

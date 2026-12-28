"""A pink fan shell that stands half open, with a pearl of light in its fold."""

from kit import paint
from shop import HERE, put, spot
from shore import scallop
from snow import nub


def build(kit):
    scallop(kit, spot((0, -0.02, 0.02), (6, 0, 0)), 0.47, "#fbe9df", "#f7c9b9", 0.1)
    # The upper half turns about the hinge that it shares with the lower one.
    scallop(kit, spot((0, 0.083, 0.293), (-50, 0, 0)), 0.47, "#ef9f98", "#f7c9b9", 0.13)
    put(kit, HERE, nub(kit, (0.24, 0.24, 0.24), 24), paint("#fdf8f0", 0.08, edges=0), (0, -0.08, 0.24), tint=0.7)

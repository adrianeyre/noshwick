"""A claw hammer with a blue rubber grip."""

from held import TEXTURES, Holder, iron, timber  # noqa: F401
from kit import paint, rubber

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.095, 0.075, 0.0155, rubber("#2f5f9c"), segments=18, density=0.9)
    if kit.detail != "low":
        for z in (-0.08, -0.05, 0.05, 0.066):
            hold.add(kit.ring(0.0153, 0.0025, 18, 6), paint("#f0b83c", 0.5), at=(0, 0, z), density=0.7)
    hold.rod(0.07, 0.22, 0.011, timber("#d3a263"), segments=14)
    hold.rod(0.196, 0.25, 0.02, iron(), segments=18)
    hold.turned([(0.0, 0.0), (0.0135, 0.0), (0.0135, 0.04), (0.024, 0.052), (0.026, 0.056), (0.026, 0.078), (0.022, 0.083), (0.0, 0.083)], iron(), segments=20, at=(-0.006, 0, 0.226), turn=(0, -90, 0))
    # The two halves of the claw curve down and apart.
    for way in (-1, 1):
        hold.tube([(0.01, way * 0.006, 0.23), (0.05, way * 0.009, 0.232), (0.08, way * 0.013, 0.214), (0.098, way * 0.017, 0.178)], [0.0135, 0.0125, 0.0095, 0.004], iron(), segments=10, along=9)

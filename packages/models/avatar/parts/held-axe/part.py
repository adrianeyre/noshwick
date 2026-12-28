"""A fire axe, with a red head, a bright edge and a curved wooden handle."""

from held import TEXTURES, Holder, silver, timber  # noqa: F401
from kit import paint

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.tube([(0.012, 0, -0.2), (-0.002, 0, -0.14), (0, 0, 0.0), (0.004, 0, 0.14), (0, 0, 0.3)], [0.0165, 0.0125, 0.013, 0.0125, 0.0125], timber("#d3a263"), segments=14, along=16, density=0.9)
    red = paint("#c2382c", 0.36)
    # The head: a blade on one side and a pick on the other.
    blade = [(-0.026, 0.252), (-0.06, 0.246), (-0.094, 0.212), (-0.1, 0.27), (-0.094, 0.33), (-0.06, 0.29), (-0.026, 0.284), (0.028, 0.284), (0.088, 0.262), (0.092, 0.255), (0.028, 0.252)]
    hold.plate(blade, 0.026, red, radius=0.006, density=1.2)
    hold.plate([(-0.092, 0.208), (-0.112, 0.202), (-0.124, 0.27), (-0.112, 0.34), (-0.092, 0.334), (-0.1, 0.27)], 0.016, silver(), radius=0.006, density=1.2, tint=0.8)
    hold.rod(0.242, 0.294, 0.021, red, segments=18)
    hold.rod(-0.19, -0.165, 0.018, paint("#33363f", 0.5), segments=14)

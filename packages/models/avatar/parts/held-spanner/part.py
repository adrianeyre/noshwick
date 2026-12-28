"""A big spanner, open at one end and a ring at the other."""

from held import TEXTURES, Holder  # noqa: F401
from kit import paint

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    steel_ = paint("#aab6c0", 0.28, 0.6, 0.5)
    hold.add(kit.box((0.03, 0.017, 0.27), 0.006, 2), steel_, at=(0, 0, 0.045), density=1.0)
    if kit.detail != "low":
        hold.add(kit.box((0.014, 0.02, 0.1), 0.003, 1), paint("#c2402f", 0.4), at=(0, 0, 0.115))
    jaw = [(-0.018, 0.0), (0.018, 0.0), (0.045, 0.02), (0.053, 0.05), (0.045, 0.085), (0.024, 0.1), (0.022, 0.05), (0.012, 0.04), (-0.012, 0.04), (-0.022, 0.05), (-0.024, 0.1), (-0.045, 0.085), (-0.053, 0.05), (-0.045, 0.02)]
    hold.plate(jaw, 0.024, steel_, radius=0.005, at=(0, 0, 0.165), turn=(0, 14, 0), density=1.2)
    hold.add(kit.ring(0.03, 0.0125, 28, 10), steel_, at=(0, 0, -0.115), turn=(90, 0, 0), density=1.1)

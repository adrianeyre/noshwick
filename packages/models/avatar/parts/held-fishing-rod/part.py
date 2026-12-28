"""A fishing rod with a cork grip, a reel, and an orange fish on its line."""

from held import TEXTURES, Holder, gold, iron  # noqa: F401
from kit import paint, plain
from mathutils import Vector

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.turned([(0.0, -0.11), (0.013, -0.11), (0.0165, -0.1), (0.014, -0.06), (0.0135, 0.06), (0.0155, 0.08), (0.0095, 0.092), (0.0, 0.092)], plain("#d2a56c", 0.85, 70.0, 0.0015), segments=18)
    hold.tube([(0, 0, 0.085), (0, -0.004, 0.25), (-0.03, -0.02, 0.4), (-0.085, -0.04, 0.485)], [0.0085, 0.007, 0.005, 0.0032], paint("#2f5f9c", 0.3), segments=10, along=20)
    # The reel hangs in front, below the fist.
    hold.tube([(0, -0.01, -0.082), (0, -0.034, -0.085)], [0.0065, 0.0065], iron(), segments=8, along=2)
    hold.add(kit.rod(0.026, 0.03, 24), gold(), at=(0, -0.05, -0.085), turn=(0, 90, 0), density=1.1)
    hold.tube([(-0.015, -0.05, -0.085), (-0.03, -0.05, -0.085), (-0.03, -0.066, -0.1)], [0.004, 0.004, 0.004], iron(), segments=8, along=6)
    hold.ball(0.015, paint("#c2402f", 0.4), at=(-0.032, -0.067, -0.102), segments=12)
    if kit.detail != "low":
        for z, x, y in ((0.18, 0.0, -0.01), (0.3, -0.008, -0.018)):
            hold.add(kit.ring(0.0085, 0.0018, 14, 6), gold(), at=(x, y, z), density=0.7)
    # The line, and what is on it.
    tip, low = Vector((-0.085, -0.04, 0.485)), 0.27
    hold.tube([tip, (-0.09, -0.041, 0.4), (-0.09, -0.041, low)], [0.0018, 0.0018, 0.0018], plain("#f3efe6", 0.7), segments=5, along=6, density=0.4)
    fish = paint("#ef8432", 0.3)
    hold.ball((0.034, 0.026, 0.078), fish, at=(-0.09, -0.041, low - 0.034), segments=20, density=1.5)
    hold.plate([(0, 0.004), (0.026, -0.03), (0.008, -0.024), (0, -0.018), (-0.008, -0.024), (-0.026, -0.03)], 0.008, fish, at=(-0.09, -0.041, low - 0.068), density=1.4)
    if kit.detail != "low":
        for x in (-1, 1):
            hold.plate([(0, 0.012), (x * 0.017, -0.006), (0, -0.01)], 0.005, paint("#f7b733", 0.4), radius=0.002, at=(-0.09 + x * 0.013, -0.041, low - 0.036))
        hold.ball(0.0105, paint("#fbfbf4", 0.2, edges=0), at=(-0.082, -0.053, low - 0.012), segments=10)
        hold.ball(0.006, paint("#22252c", 0.2, edges=0), at=(-0.081, -0.0575, low - 0.012), segments=8)

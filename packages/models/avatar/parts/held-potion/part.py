"""A round flask of violet potion that fizzes at its cork."""

from held import TEXTURES, Holder, gold  # noqa: F401
from kit import paint, plain
from tailor import star

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.turned([(0.015, -0.03), (0.0165, 0.05), (0.022, 0.056), (0.022, 0.066), (0.0165, 0.068)], paint("#dff2ee", 0.05, edges=0), segments=22, part="glass")
    hold.rod(0.05, 0.09, 0.0155, plain("#b98a55", 0.9, 80.0, 0.002), segments=16, top=0.018)
    # What is inside is a little smaller than the glass.
    middle = -0.088
    hold.ball((0.142, 0.142, 0.136), paint("#e6f7f4", 0.04, edges=0), at=(0, 0, middle), segments=32, part="glass", density=0.8)
    drink = [(0.0, middle - 0.062), (0.03, middle - 0.055), (0.053, middle - 0.034), (0.0635, middle - 0.004), (0.0585, middle + 0.024), (0.0, middle + 0.026)]
    hold.turned(drink, paint("#8a3fc0", 0.12, edges=0), segments=30, density=1.3, tint=0.7, shelter=0.2)
    hold.rod(-0.05, 0.05, 0.0105, paint("#b77fe0", 0.2, edges=0), segments=14, shelter=0.2)
    bubbles = ((0.02, -0.03, 0.03, 0.018), (-0.022, -0.02, 0.031, 0.014), (0.0, 0.026, 0.03, 0.02), (-0.03, 0.015, 0.028, 0.011), (0.036, 0.008, 0.028, 0.013))
    for x, y, z, size in bubbles[: kit.pick(5, 4, 2)]:
        hold.ball(size, paint("#d9a8f2", 0.1, edges=0), at=(x, y, middle + z), segments=12, shelter=0.0)
    hold.add(kit.ring(0.0185, 0.004, 22, 8), gold(), at=(0, 0, -0.024))
    hold.plate([(-0.024, -0.017), (0.024, -0.017), (0.024, 0.017), (-0.024, 0.017)], 0.003, plain("#f6ecd2", 0.8), radius=0.001, at=(0, -0.071, middle), density=1.3)
    if kit.detail != "low":
        hold.add(star(kit, 0.013, 0.004), gold(), at=(0, -0.074, middle), density=1.3)

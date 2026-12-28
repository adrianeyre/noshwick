"""A short, broad knight's sword, with blunt edges and a red stone in its pommel."""

from held import TEXTURES, Holder, gold, silver  # noqa: F401
from kit import paint
from tailor import leather

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.056, 0.05, 0.0125, leather("#6b3f2a", 0.55), segments=14)
    if kit.detail != "low":
        for z in (-0.036, -0.012, 0.012, 0.036):
            hold.add(kit.ring(0.0126, 0.0026, 18, 6), gold(), at=(0, 0, z), density=0.8)
    hold.ball((0.042, 0.032, 0.042), gold(), at=(0, 0, -0.074), segments=18, density=1.2)
    hold.ball((0.021, 0.04, 0.021), paint("#c2402f", 0.12, edges=0), at=(0, 0, -0.074), segments=14, density=1.2)
    hold.tube([(-0.085, 0, 0.074), (-0.045, 0, 0.058), (0, 0, 0.056), (0.045, 0, 0.058), (0.085, 0, 0.074)], [0.0125, 0.0095, 0.012, 0.0095, 0.0125], gold(), segments=12, along=14, density=1.2)
    # The blade has a flat rim and a ridge down its middle.
    rows = []
    for z, wide in ((0.055, 0.027), (0.12, 0.0265), (0.3, 0.024), (0.375, 0.019), (0.412, 0.008), (0.42, 0.0015)):
        deep = 0.0085 * min(1, wide / 0.02)
        rows.append([(wide, 0, z), (wide * 0.3, deep, z), (-wide * 0.3, deep, z), (-wide, 0, z), (-wide * 0.3, -deep, z), (wide * 0.3, -deep, z)])
    blade = hold.cap(rows, silver(), density=1.2, tint=0.7)
    blade.data.set_sharp_from_angle(angle=0.35)

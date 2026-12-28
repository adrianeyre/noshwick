"""A small teddy bear with a blue bow, held around its middle."""

from held import TEXTURES, Holder  # noqa: F401
from kit import paint, plain

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    fur, pale = plain("#b9803f", 0.95, 110.0, 0.0035), plain("#e8c99a", 0.95, 110.0, 0.003)
    # The fist holds a leg, and the bear sits up above it.
    hold.ball((0.034, 0.034, 0.11), fur, at=(0, 0, 0.0), segments=16)
    base = 0.105
    hold.ball((0.108, 0.092, 0.12), fur, at=(0.012, -0.004, base), segments=22, density=1.2)
    hold.ball((0.07, 0.03, 0.08), pale, at=(0.012, -0.042, base - 0.004), segments=18, density=1.1)
    hold.ball((0.108, 0.098, 0.096), fur, at=(0.012, -0.008, base + 0.096), segments=24, density=1.4)
    hold.ball((0.05, 0.04, 0.038), pale, at=(0.012, -0.05, base + 0.082), segments=18, density=1.2)
    for x in (-1, 1):
        ear = (0.012 + x * 0.042, -0.002, base + 0.138)
        hold.ball((0.04, 0.022, 0.04), fur, at=ear, segments=16)
        if kit.detail != "low":
            hold.ball((0.024, 0.014, 0.024), pale, at=(ear[0], ear[1] - 0.008, ear[2]), segments=12)
        hold.ball((0.034, 0.036, 0.074), fur, at=(0.012 + x * 0.058, -0.016, base + 0.022), turn=(-24, -x * 42, 0), segments=16)
        hold.ball(0.0125, paint("#26221f", 0.12, edges=0), at=(0.012 + x * 0.021, -0.052, base + 0.104), segments=12, density=1.2)
    hold.ball((0.038, 0.044, 0.07), fur, at=(0.052, -0.03, base - 0.056), turn=(-30, -16, 0), segments=16)
    hold.ball((0.018, 0.013, 0.012), paint("#26221f", 0.2, edges=0), at=(0.012, -0.071, base + 0.09), segments=12)
    blue = plain("#3f7fc4", 0.6)
    for x in (-1, 1) if kit.detail != "low" else ():
        hold.ball((0.04, 0.016, 0.026), blue, at=(0.012 + x * 0.021, -0.048, base + 0.048), turn=(0, -x * 16, 0), segments=14)
    hold.ball(0.017, blue, at=(0.012, -0.054, base + 0.048), segments=12)

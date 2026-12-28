"""A sea-green trident with three barbed points and a shell where they meet."""

import math

from held import TEXTURES, Holder, gold  # noqa: F401
from kit import paint

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.36, 0.25, 0.0125, paint("#2f8f8c", 0.4), segments=14, density=0.8)
    hold.ball((0.034, 0.034, 0.05), gold(), at=(0, 0, -0.37), segments=14)
    for z in (-0.07, 0.07):
        hold.rod(z - 0.009, z + 0.009, 0.017, gold(), segments=16)
    hold.turned([(0.0, 0.226), (0.016, 0.228), (0.023, 0.246), (0.016, 0.268), (0.0, 0.272)], gold(), segments=18)
    hold.tube([(-0.078, 0, 0.40), (-0.078, 0, 0.325), (-0.055, 0, 0.278), (0, 0, 0.262), (0.055, 0, 0.278), (0.078, 0, 0.325), (0.078, 0, 0.40)], [0.0095, 0.0105, 0.012, 0.0125, 0.012, 0.0105, 0.0095], gold(), segments=12, along=24)
    hold.rod(0.26, 0.44, 0.0115, gold(), segments=12, top=0.0095)
    for x, z in ((-0.078, 0.39), (0, 0.43), (0.078, 0.39)):
        hold.plate([(-0.024, 0.0), (0, 0.012), (0.024, 0.0), (0.006, 0.062), (0, 0.068), (-0.006, 0.062)], 0.018, gold(), radius=0.005, at=(x, 0, z), density=1.2, tint=0.75)
    # The shell.
    if kit.detail != "low":
        for k in range(-2, 3):
            a = math.radians(24 * k)
            hold.ball((0.015, 0.014, 0.048), paint("#f2a58c", 0.4), at=(math.sin(a) * 0.022, -0.016, 0.272 + math.cos(a) * 0.022), turn=(0, 24 * k, 0), segments=12)

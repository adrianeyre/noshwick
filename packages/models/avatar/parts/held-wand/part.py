"""A wand: dark wood with a wound grip and a golden star at its tip."""

from held import TEXTURES, Holder, gold, timber  # noqa: F401
from kit import paint
from tailor import star

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.turned([(0.0, -0.075), (0.011, -0.075), (0.016, -0.067), (0.013, -0.058), (0.0125, 0.05), (0.0165, 0.056), (0.0165, 0.064), (0.0095, 0.07), (0.0065, 0.27), (0.0, 0.272)], timber("#5a3524"), segments=18)
    if kit.detail != "low":
        for z in (-0.066, 0.06):
            hold.add(kit.ring(0.0155, 0.0035, 20, 8), gold(), at=(0, 0, z), density=1.2)
    hold.add(star(kit, 0.062, 0.022), gold(), at=(0, 0, 0.315), density=1.6, tint=0.7)
    hold.ball((0.026, 0.03, 0.026), paint("#7fd6e8", 0.12, edges=0), at=(0, 0, 0.315), segments=16, density=1.4)

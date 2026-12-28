"""A golden cup with two handles and a star, on a dark base."""

from held import TEXTURES, Holder, gold, timber  # noqa: F401
from kit import paint
from tailor import star

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.turned([(0.0, -0.092), (0.047, -0.092), (0.047, -0.06), (0.041, -0.055), (0.0, -0.055)], timber("#4a2c1f"), segments=28)
    hold.turned([(0.0, -0.058), (0.034, -0.057), (0.03, -0.047), (0.0165, -0.036), (0.0125, 0.0), (0.0145, 0.034), (0.021, 0.041), (0.0145, 0.049), (0.0, 0.05)], gold(), segments=26)
    hold.turned([(0.0, 0.046), (0.022, 0.05), (0.046, 0.072), (0.06, 0.11), (0.064, 0.158), (0.069, 0.162), (0.069, 0.169), (0.062, 0.171), (0.058, 0.158), (0.052, 0.112), (0.036, 0.082), (0.0, 0.074)], gold(), segments=36, density=1.2)
    for x in (-1, 1):
        hold.tube([(x * 0.061, 0, 0.15), (x * 0.092, 0, 0.152), (x * 0.1, 0, 0.12), (x * 0.078, 0, 0.09), (x * 0.05, 0, 0.082)], [0.0068, 0.0075, 0.0075, 0.007, 0.006], gold(), segments=10, along=14)
    hold.add(star(kit, 0.03, 0.012), paint("#fff3cf", 0.22, 0.4, 0.3), at=(0, -0.062, 0.122), turn=(9, 0, 0), density=1.5, tint=0.8)
    if kit.detail != "low":
        hold.add(kit.box((0.044, 0.004, 0.018), 0.001, 1), gold(), at=(0, -0.0465, -0.076), density=1.2)

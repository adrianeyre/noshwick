"""A bedside table with a drawer, a shelf of books and a cloth on top."""

from bedroom import foot, heart, knob, panel, star
from kit import paint, plain, wood
from school import book
from shop import spot


def build(kit):
    body, trim, oak = wood("duck egg", painted=True), wood("cream", painted=True), wood("oak", roughness=0.5)
    kit.add(kit.box((1.5, 1.3, 0.1), 0.04, 4), oak, at=(0, 0, 1.53), tint=0.6, grain=0)
    for x in (-0.65, 0.65):
        kit.add(kit.box((0.1, 1.16, 1.32), 0.03, 3), body, at=(x, 0.02, 0.83), tint=0.5, grain=2)
    kit.add(kit.box((1.26, 0.06, 1.32), 0.02, 2), body, at=(0, 0.56, 0.83), tint=0.4, grain=2)
    for z in (0.23, 0.9, 1.44):
        kit.add(kit.box((1.26, 1.1, 0.08), 0.025, 3), body, at=(0, 0.02, z), tint=0.5, grain=0)
    kit.add(kit.box((1.42, 1.22, 0.1), 0.03, 3), trim, at=(0, 0.01, 0.17), tint=0.55, grain=0)
    for x in (-0.6, 0.6):
        for y in (-0.48, 0.5):
            foot(kit, (x, y, 0), 0.085, 0.14, oak)
    kit.add(kit.box((1.18, 0.9, 0.36), 0.02, 2), body, at=(0, 0.06, 1.17), tint=0.45)
    panel(kit, spot((0, -0.5, 1.17)), 1.18, 0.42, trim, body, 0.08, 0.075)
    knob(kit, spot((0, -0.53, 1.17)), 0.065, paint("barn red", 0.3))
    # Books on the shelf, and a heart cut out of nothing: a painted one on each side.
    z = 0.27
    for (wide, deep, high), colour, turn in (((0.8, 0.62, 0.13), "barn red", 2), ((0.72, 0.56, 0.11), "sunshine", -4), ((0.62, 0.5, 0.1), "sky", 5)):
        book(kit, (-0.08, -0.08, z), (wide, deep, high), colour, turn, band="cream")
        z += high + 0.002
    for side in (-1, 1):
        kit.add(kit.plate(heart(0.34), 0.03, 0.01, 2), paint("blossom", 0.4), at=(side * 0.7, 0.02, 0.88), turn=(0, 0, side * 90), tint=0.6)
    # A round cloth with a star on it.
    kit.add(kit.lathe([(0.0, 0.0), (0.46, 0.0), (0.475, 0.008), (0.46, 0.018), (0.0, 0.02)], 56, sharp=60), plain("cream", 0.88, 30.0, 0.0012), at=(0, 0, 1.578), tint=0.6)
    kit.add(kit.ring(0.44, 0.012, 56, 8), plain("barn red", 0.85), at=(0, 0, 1.596), tint=0.6)
    lay = spot((0, 0, 1.6), (-90, 0, 0))
    kit.add(kit.plate(star(0.2), 0.012, 0.004, 1), plain("sunshine", 0.8), matrix=lay, tint=0.6)

"""A leaning stack of five school books with a red apple on top."""

from kit import paint, plain, wood
from school import book


def build(kit):
    book(kit, (0.0, 0.0, 0.0), (0.98, 0.74, 0.17), "sky", 2, 0.5, "sunshine")
    book(kit, (-0.02, 0.02, 0.17), (0.88, 0.7, 0.13), "barn red", -7, 0.55)
    book(kit, (0.03, -0.01, 0.3), (0.84, 0.64, 0.15), "leaf", 5, 0.5, "cream")
    book(kit, (0.0, 0.0, 0.45), (0.74, 0.6, 0.1), "sunshine", -4, 0.6)
    book(kit, (-0.05, 0.01, 0.55), (0.68, 0.54, 0.09), "pumpkin", 12, 0.5)
    # The apple, with a dimple around its stalk.
    fruit = [(0.0, 0.02), (0.05, 0.0), (0.1, 0.025), (0.14, 0.09), (0.155, 0.16), (0.135, 0.225), (0.09, 0.255), (0.045, 0.245), (0.0, 0.215)]
    skin = [(max(0.0, p.x), p.y) for p in kit.curve([(r, z, 0) for r, z in fruit], kit.pick(28, 14, 8))]
    kit.add(kit.lathe(skin, 40, sharp=180), paint("barn red", 0.22, edges=0), at=(0.06, 0.02, 0.64), tint=0.6)
    kit.add(kit.tube([(0.06, 0.02, 0.85), (0.065, 0.02, 0.9), (0.085, 0.015, 0.945)], [0.012, 0.016], segments=10, along=4), wood("dark oak"), tint=0.5)
    leaf = kit.ball((0.13, 0.07, 0.018), 14)
    kit.add(leaf, plain("leaf", 0.5), at=(0.14, 0.02, 0.905), turn=(12, -22, 15), tint=0.6)

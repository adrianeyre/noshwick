"""Three iron posts with a thick rope slung between them."""

from city import bowl, dome
from harbour import rope, steelwork
from kit import paint


def build(kit):
    iron = steelwork("#3f4a63", 0.45)
    post = [(0.0, 0.0), (0.17, 0.0), (0.185, 0.02), (0.18, 0.08), (0.125, 0.12), (0.1, 0.17), (0.088, 0.78), (0.115, 0.8), (0.115, 0.83), (0.075, 0.855), *bowl(0.06, 0.87, 0.125, 0.99, kit.pick(6, 4, 2)), *dome(0.125, 1.0, 0.0, 1.13, kit.pick(8, 5, 2))]
    band = [(0.094, 0.56), (0.108, 0.565), (0.107, 0.655), (0.09, 0.66)]
    for x in (-1.0, 0.0, 1.0):
        kit.add(kit.lathe(post, 32, sharp=50), iron, at=(x, 0, 0), tint=0.5)
        kit.add(kit.lathe(band, 32, sharp=50), paint("cream", 0.4), at=(x, 0, 0), tint=0.7)
        kit.add(kit.ring(0.118, 0.034, 24, 9), paint("steel", 0.35, 0.5), at=(x, 0, 0.74), tint=0.6)
    for x in (-1.0, 0.0):
        rope(kit, [(x + 0.1, 0, 0.74), (x + 0.28, 0, 0.6), (x + 0.5, 0, 0.545), (x + 0.72, 0, 0.6), (x + 0.9, 0, 0.74)], 0.05, along=26, tint=0.5)

"""A soft red holdall with cream straps, a pocket and a label."""

from airport import bag, tag
from kit import plain
from school import canvas
from shop import HERE, put, spot


def build(kit):
    bag(kit, HERE, "barn red", (1.5, 0.8, 0.73))
    put(kit, HERE, kit.box((0.44, 0.09, 0.34), 0.05, 3), canvas("pumpkin"), (0, -0.37, 0.34), tint=0.5)
    put(kit, HERE, kit.box((0.38, 0.03, 0.025), 0.01, 1), plain("charcoal", 0.6), (0, -0.418, 0.44), tint=0.5)
    tag(kit, spot((0.45, -0.428, 0.53)))

"""A red paper lantern that hangs from a wooden stand."""

from kit import wood
from shop import HERE, put, spot
from sushi import lantern


def build(kit):
    oak = wood("dark oak")
    for turn in (0, 90):
        put(kit, HERE, kit.box((0.98, 0.13, 0.11), 0.025, 2), oak, (0, 0, 0.055 + 0.004 * (turn > 0)), (0, 0, turn + 45), tint=0.5)
    put(kit, HERE, kit.box((0.11, 0.11, 1.98), 0.022, 2), oak, (0, 0.485, 1.05), tint=0.5)
    put(kit, HERE, kit.box((0.09, 0.7, 0.09), 0.02, 2), oak, (0, 0.18, 1.985), tint=0.6)
    put(kit, HERE, kit.tube([(0, 0.46, 1.74), (0, 0.38, 1.86), (0, 0.24, 1.95)], [0.035, 0.035], 12, 8), oak, tint=0.55)
    put(kit, HERE, kit.box((0.09, 0.52, 0.07), 0.018, 2), oak, (0, 0.24, 0.13), tint=0.45)
    lantern(kit, spot((0, -0.085, 0.72)), 0.5, 1.06)
    put(kit, HERE, kit.tube([(0, -0.085, 1.76), (0, -0.085, 1.96)], [0.014, 0.014], 8, 1), wood("charcoal"), tint=0.5)
    # A tassel beneath, and a cream band with a wave.
    red = wood("sunshine", painted=True)
    put(kit, HERE, kit.lathe([(0.0, 0.72), (0.03, 0.7), (0.045, 0.66), (0.03, 0.63), (0.06, 0.45), (0.0, 0.45)], 18, sharp=60), red, (0, -0.085, 0), tint=0.6)

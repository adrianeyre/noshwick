"""A two-legged loader robot with a cab, big arms that hold a crate, and a flashing lamp."""

import math

from harbour import pane, shift
from kit import paint, wood
from robots import BLUE, DARK, RED, WHITE, YELLOW, bellows, block, bolts, face, glow, hazard, joint, shell, smile, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    yellow, dark, white = shell(YELLOW), shell(DARK), shell(WHITE)
    for x in (-1, 1):
        # A broad foot, two parts of a leg, and their joints.
        put(kit, HERE, block(kit, (0.86, 1.32, 0.26), 0.09, 4), dark, (x * 0.72, -0.02, 0.13), tint=0.5)
        put(kit, HERE, kit.box((0.6, 0.46, 0.2), 0.07, 3), yellow, (x * 0.72, -0.44, 0.3), tint=0.5)
        joint(kit, (x * 0.72, 0.12, 0.42), 0.2, 0.5, white)
        put(kit, spot((x * 0.72, 0.0, 0.88), (10, 0, 0)), kit.box((0.42, 0.44, 0.94), 0.12, 4), yellow, tint=0.5)
        joint(kit, (x * 0.72, -0.08, 1.34), 0.26, 0.58, dark)
        put(kit, spot((x * 0.72, 0.08, 1.74), (-20, 0, 0)), kit.box((0.36, 0.4, 0.8), 0.1, 4), white, tint=0.5)
        put(kit, HERE, kit.tube([(x * 0.72, 0.24, 0.56), (x * 0.72, 0.22, 1.68)], [0.05, 0.05], 10, 1), steel(), tint=0.6)
        joint(kit, (x * 0.62, 0.2, 2.06), 0.24, 0.4, dark)
    put(kit, HERE, kit.box((1.3, 0.8, 0.44), 0.12, 4), dark, (0, 0.16, 2.12), tint=0.45)
    # The body has a window for its driver and a bar over it.
    put(kit, HERE, block(kit, (1.9, 1.5, 1.42), 0.26, 5), yellow, (0, 0.12, 3.02), tint=0.55)
    pane(kit, spot((0, -0.65, 3.22)), 1.2, 0.66, DARK, 0.09, 0.2)
    for side in (-1, 1):
        put(kit, spot((side * 0.26, -0.7, 3.26)), nub(kit, (0.17, 0.05, 0.22), 18), glow(), density=1.4, shelter=0.2)
    smile(kit, HERE, 0.17, -0.705, 3.13, glow(), 0.02, 0.59)
    hazard(kit, spot((0, -0.645, 2.52)), 1.3, 0.17)
    vents(kit, spot((0, 0.885, 3.1), (0, 0, 180)), 1.0, 0.6, 6)
    for x in (-0.5, 0.5):
        put(kit, HERE, kit.tube([(x, 0.66, 3.5), (x, 0.74, 4.02)], [0.09, 0.09], 16, 1), steel(), tint=0.5)
        put(kit, spot((x * 1.28, -0.5, 3.78), (90, 0, 0)), kit.lathe([(0.0, 0.1), (0.12, 0.09), (0.15, 0.02), (0.15, -0.08), (0.0, -0.1)], 26, sharp=50), white, tint=0.6)
        put(kit, spot((x * 1.28, -0.6, 3.78), (90, 0, 0)), kit.lathe([(0.0, 0.03), (0.1, 0.015), (0.11, 0.0), (0.0, 0.0)], 22), glow("#fff3c4"), tint=0.6)
    put(kit, spot((0, 0.1, 3.72)), kit.lathe([(0.0, 0.32), (0.09, 0.3), (0.14, 0.18), (0.14, 0.06), (0.18, 0.05), (0.18, 0.0), (0.0, 0.0)], 28, sharp=50), glow("#f5b13a", 0.15), tint=0.6)
    # Arms that reach forwards to the crate.
    for x in (-1, 1):
        joint(kit, (x * 1.1, 0.12, 3.2), 0.34, 0.42, dark)
        put(kit, spot((x * 1.18, -0.02, 2.72), (-18, 0, 0)), kit.box((0.34, 0.4, 0.86), 0.12, 4), yellow, tint=0.5)
        joint(kit, (x * 1.18, -0.14, 2.3), 0.22, 0.42, white)
        put(kit, spot((x * 1.12, -0.6, 2.12), (18, 0, 0)), kit.box((0.28, 0.92, 0.3), 0.1, 4), yellow, tint=0.5)
        put(kit, HERE, kit.box((0.12, 0.5, 0.5), 0.05, 3), dark, (x * 0.93, -1.04, 1.94), tint=0.5)
    pine, frame = wood("straw"), wood("oak")
    put(kit, HERE, kit.box((1.6, 0.7, 0.72), 0.02, 2), pine, (0, -1.06, 1.94), tint=0.5)
    for z in (-0.32, 0.32):
        put(kit, HERE, kit.box((1.7, 0.78, 0.12), 0.02, 2), frame, (0, -1.06, 1.94 + z), tint=0.5)
    for sx in (-0.79, 0.79):
        put(kit, HERE, kit.box((0.12, 0.78, 0.7), 0.02, 2), frame, (sx, -1.06, 1.94), tint=0.4)
    shift(kit, y=0.275)

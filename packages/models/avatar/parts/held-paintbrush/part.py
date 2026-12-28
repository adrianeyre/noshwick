"""An artist's brush as long as an arm, still wet with blue paint."""

import math

from held import TEXTURES, Holder, gold  # noqa: F401
from kit import paint, plain

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.turned([(0.0, -0.2), (0.004, -0.198), (0.0085, -0.15), (0.0125, -0.05), (0.0145, 0.03), (0.0125, 0.1), (0.0125, 0.13), (0.0, 0.13)], paint("#c2402f", 0.28), segments=18)
    hold.turned([(0.0, 0.12), (0.0145, 0.12), (0.0165, 0.13), (0.0155, 0.142), (0.0185, 0.152), (0.0205, 0.195), (0.0, 0.195)], gold(), segments=22)
    bristles = [(0.0, 0.185), (0.0195, 0.19), (0.0265, 0.225), (0.0255, 0.25)]
    hold.turned([*bristles, (0.0, 0.25)], plain("#d9b27c", 0.8, 90.0, 0.002), segments=20)
    paint_ = [(0.0, 0.242), (0.0262, 0.244), (0.0275, 0.258), (0.0235, 0.28), (0.014, 0.305), (0.004, 0.33), (0.0, 0.332)]
    hold.turned(paint_, paint("#3a7fd0", 0.14, edges=0), segments=22, density=1.3)
    if kit.detail != "low":
        # Paint runs down the bristles.
        for turn, long in ((20, 0.03), (140, 0.02), (255, 0.036)):
            a = math.radians(turn)
            hold.ball((0.012, 0.012, long * 2), paint("#3a7fd0", 0.14, edges=0), at=(math.cos(a) * 0.022, math.sin(a) * 0.022, 0.247 - long * 0.35), segments=12)

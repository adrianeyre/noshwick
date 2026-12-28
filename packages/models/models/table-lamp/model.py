"""A bedside lamp: a round china base and a cloth shade with a trim."""

import math

from bedroom import dots, sparing
from kit import metal, paint, plain, wood


def build(kit):
    sparing(kit, 0.9)
    china, brass, trim = paint("duck egg", 0.18, edges=0), metal("sunshine", 0.26, 0.85), plain("barn red", 0.8)
    kit.add(kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.25, 0.02), (0.25, 0.055), (0.235, 0.075), (0.0, 0.075)], 48, sharp=40, radius=0.008), wood("oak", roughness=0.45), tint=0.5)
    belly = [(0.0, 0.07), (0.12, 0.07), (0.17, 0.1), (0.225, 0.17), (0.245, 0.26), (0.225, 0.35), (0.16, 0.44), (0.09, 0.5), (0.065, 0.55), (0.075, 0.575), (0.0, 0.58)]
    smooth = [(p.x, p.y) for p in kit.curve([(r, z, 0) for r, z in belly[1:-1]], kit.steps(30, 9))]
    kit.add(kit.lathe([belly[0], *smooth, belly[-1]], 56, sharp=70), china, tint=0.55)
    kit.add(kit.lathe([(0.23, 0.235), (0.256, 0.24), (0.256, 0.275), (0.23, 0.28)], 56, sharp=50), paint("cream", 0.25), tint=0.6)
    kit.add(kit.rod(0.032, 0.18, 20, 0.004), brass, at=(0, 0, 0.64), tint=0.5)
    # The shade is open at both ends, with a bulb inside.
    shade = [(0.4, 0.62), (0.245, 1.17), (0.228, 1.17), (0.38, 0.62)]
    kit.add(kit.lathe([*shade, shade[0]], 64, sharp=50), dots("sunshine", "#fff3d6", 0.17, 0.2, 11), tint=0.65, shelter=0.4)
    for r, z in ((0.396, 0.63), (0.241, 1.165)):
        kit.add(kit.ring(r, 0.017, 64, 10), trim, at=(0, 0, z), tint=0.55)
    kit.add(kit.ball((0.17, 0.17, 0.2), 24), plain("#fff8df", 0.3), at=(0, 0, 0.85), tint=0.8, shelter=0)
    for turn in (0, 60, 120):
        kit.add(kit.rod(0.009, 0.47, 8, 0.002), brass, at=(0, 0, 1.15), turn=(90, 0, turn), tint=0.5, density=0.6)
    kit.add(kit.lathe([(0.0, 0.0), (0.028, 0.0), (0.03, 0.02), (0.018, 0.04), (0.034, 0.065), (0.026, 0.09), (0.0, 0.098)], 20, sharp=60), brass, at=(0, 0, 1.145), tint=0.6)

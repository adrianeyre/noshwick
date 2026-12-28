"""A dolls' house with a red roof, a chimney, windows with boxes of flowers and a round-topped door."""

import math
import random

from mathutils import Matrix

from bedroom import heart
from buildings import shingles
from city import window
from kit import metal, paint, plain, wood
from shop import put, spot


def build(kit):
    wall, trim, oak = wood("blossom", painted=True), wood("cream", painted=True), wood("oak", roughness=0.5)
    kit.add(kit.box((2.2, 1.42, 0.1), 0.03, 3), oak, at=(0, 0, 0.05), tint=0.5, grain=0)
    kit.add(kit.box((1.96, 1.14, 1.58), 0.02, 2), wall, at=(0, 0.02, 0.88), tint=0.55, grain=0)
    # Gables at both ends, under a roof that slopes to the front and back.
    low, ridge, half = 1.66, 2.42, 0.57
    kit.add(kit.plate([(-half, 0), (half, 0), (0.05, ridge - low), (-0.05, ridge - low)], 1.95, 0.012, 2), wall, at=(0, 0.02, low), turn=(0, 0, 90), tint=0.55, grain=1)
    shuffle = random.Random(5)
    drop, reach = ridge + 0.1 - 1.53, 0.72
    angle, long = math.atan2(drop, reach), math.hypot(drop, reach)
    roof = paint("barn red", 0.5, edges=0.5)
    for side in (-1, 1):
        # x runs down the slope and z out of it.
        slope = Matrix.Translation((0, 0.02, ridge + 0.1)) @ Matrix.Rotation(math.radians(90 * side), 4, "Z") @ Matrix.Rotation(angle, 4, "Y")
        kit.add(kit.box((long, 2.18, 0.06), 0.02, 2), trim, matrix=slope @ Matrix.Translation((long / 2, 0, -0.035)), tint=0.5, grain=1)
        if kit.detail == "low":
            kit.add(kit.box((long, 2.2, 0.07), 0.02, 1), roof, matrix=slope @ Matrix.Translation((long / 2, 0, 0.03)), tint=0.5)
        else:
            shingles(kit, shuffle, slope, 2.2, long, kit.pick(6, 5, 3), kit.pick(11, 8, 5), roof, 40 if side > 0 else 0, kit.pick(5, 3, 2), 0.045)
    kit.add(kit.rod(0.055, 2.24, 20, 0.02), roof, at=(0, 0.02, ridge + 0.13), turn=(0, 90, 0), tint=0.45)
    kit.add(kit.box((0.26, 0.26, 0.62), 0.02, 3), trim, at=(0.6, 0.26, 2.4), tint=0.5)
    kit.add(kit.box((0.34, 0.34, 0.08), 0.02, 3), roof, at=(0.6, 0.26, 2.7), tint=0.6)
    kit.add(kit.rod(0.07, 0.1, 20, 0.02), paint("pumpkin", 0.5), at=(0.6, 0.26, 2.77), tint=0.6)
    # Corner boards and a band between the floors.
    for x in (-0.98, 0.98):
        for y in (-0.55, 0.59):
            kit.add(kit.box((0.09, 0.09, 1.56), 0.02, 3), trim, at=(x, y, 0.88), tint=0.6)
    for y in (-0.56, 0.6):
        kit.add(kit.box((1.94, 0.05, 0.08), 0.018, 2), trim, at=(0, y, 0.96), tint=0.6)
    panes = [((-0.6, 0.55), 0), ((0.6, 0.55), 0), ((-0.6, 1.36), 0), ((0.0, 1.36), 0), ((0.6, 1.36), 0), ((-0.6, 0.55), 180), ((0.0, 0.55), 180), ((0.6, 0.55), 180), ((-0.6, 1.36), 180), ((0.0, 1.36), 180), ((0.6, 1.36), 180)]
    for (x, z), turn in panes:
        base = spot((0, 0.02, 0), (0, 0, turn)) @ Matrix.Translation((x, -0.57, z))
        put(kit, base, kit.box((0.36, 0.03, 0.42), 0.006, 1), plain("#4d7a94", 0.18, creases=0.2), tint=0.5, density=0.6)
        for side in (-1, 1):
            put(kit, base, kit.box((0.05, 0.06, 0.47), 0.014, 2), trim, (side * 0.19, -0.015, 0), tint=0.6, density=0.7)
            put(kit, base, kit.box((0.4, 0.06, 0.05), 0.014, 2), trim, (0, -0.015, side * 0.21), tint=0.6, density=0.7)
        if kit.detail != "low":
            put(kit, base, kit.box((0.024, 0.045, 0.4), 0.006, 1), trim, (0, -0.012, 0), tint=0.6, density=0.6)
            put(kit, base, kit.box((0.35, 0.045, 0.024), 0.006, 1), trim, (0, -0.012, 0), tint=0.6, density=0.6)
        if turn == 0:
            put(kit, base, kit.box((0.44, 0.11, 0.09), 0.02, 2), oak, (0, -0.06, -0.265), tint=0.55, density=0.7)
            for i in range(kit.pick(6, 4, 2)):
                along = -0.17 + 0.34 * i / (kit.pick(6, 4, 2) - 1)
                put(kit, base, kit.ball((0.1, 0.09, 0.08), 12), plain("leaf", 0.7), (along, -0.065, -0.21), tint=0.4 + 0.05 * i, density=0.7)
                put(kit, base, kit.ball((0.055, 0.055, 0.05), 10), plain("sunshine" if i % 2 else "barn red", 0.6), (along, -0.095, -0.175), tint=0.6, density=0.8)
    # Side windows in the gables, shaped like hearts.
    for side in (-1, 1):
        kit.add(kit.plate(heart(0.36), 0.04, 0.012, 2), trim, at=(side * 0.99, 0.02, 1.98), turn=(0, 0, 90), tint=0.6)
        kit.add(kit.plate(heart(0.25), 0.05, 0.01, 2), plain("#4d7a94", 0.18), at=(side * 0.995, 0.02, 1.98), turn=(0, 0, 90), tint=0.5)
        kit.add(kit.box((0.05, 0.42, 0.46), 0.014, 2), trim, at=(side * 0.985, 0.02, 0.62), tint=0.6)
        kit.add(kit.box((0.05, 0.33, 0.37), 0.01, 1), plain("#4d7a94", 0.18), at=(side * 0.99, 0.02, 0.62), tint=0.5)
    # The door, its step and a small roof over it.
    steps = kit.steps(14, 5)
    arch = lambda w, h: [(-w, 0), (w, 0), *[(w * math.cos(math.pi * i / steps), h + w * math.sin(math.pi * i / steps)) for i in range(steps + 1)]]
    kit.add(kit.plate(arch(0.22, 0.46), 0.06, 0.016, 2), trim, at=(0, -0.565, 0.1), tint=0.6)
    kit.add(kit.plate(arch(0.17, 0.46), 0.05, 0.014, 2), wood("sky", painted=True), at=(0, -0.59, 0.1), tint=0.5)
    kit.add(kit.ball((0.045, 0.045, 0.045), 14), metal("sunshine", 0.25), at=(0.11, -0.625, 0.4), tint=0.6)
    kit.add(kit.rod(0.055, 0.02, 22, 0.006), plain("#4d7a94", 0.18), at=(0, -0.612, 0.62), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.box((0.52, 0.2, 0.05), 0.018, 2), oak, at=(0, -0.6, 0.12), tint=0.6)
    for side in (-1, 1):
        kit.add(kit.box((0.36, 0.26, 0.045), 0.016, 2), roof, at=(side * 0.14, -0.65, 0.89), turn=(0, side * 30, 0), tint=0.5)

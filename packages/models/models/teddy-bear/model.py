"""A teddy bear sitting down, with a red bow."""

import math

from mathutils import Vector

from bedroom import fur, sparing
from kit import paint, plain


def build(kit):
    sparing(kit, 0.8)
    coat, pale = fur(), fur("#e3bf8d", "#f3dcb4")
    # One soft skin for the body and head, so nothing shows where they meet.
    body = [((0, 0.06, 0.33), (0.62, 0.54, 0.62)), ((0, 0.05, 0.52), (0.48, 0.42, 0.42)), ((0, 0.02, 0.84), (0.56, 0.48, 0.5)), ((0, 0.02, 0.8), (0.6, 0.46, 0.4))]
    kit.add(kit.blob(body, 0.015, 6, kit.pick(3600, 1100, 220)), coat, tint=0.5, density=1.1)
    kit.add(kit.ball((0.42, 0.16, 0.42), 28), pale, at=(0, -0.17, 0.36), turn=(-8, 0, 0), tint=0.6)
    for side in (-1, 1):
        kit.add(kit.ball((0.22, 0.13, 0.22), 24), coat, at=(side * 0.225, 0.03, 1.045), turn=(0, side * 20, 0), tint=0.55)
        if kit.detail != "low":
            kit.add(kit.ball((0.13, 0.06, 0.13), 18), pale, at=(side * 0.225, -0.025, 1.045), turn=(0, side * 20, 0), tint=0.6)
        arm = [(side * 0.21, 0.02, 0.63), (side * 0.33, -0.05, 0.53), (side * 0.4, -0.17, 0.4), (side * 0.385, -0.25, 0.33)]
        kit.add(kit.tube(arm, [0.085, 0.1, 0.095, 0.09], segments=22, along=14), coat, tint=0.45)
        kit.add(kit.ball((0.19, 0.18, 0.19), 22), coat, at=arm[-1], tint=0.45)
        if kit.detail != "low":
            kit.add(kit.ball((0.12, 0.06, 0.12), 16), pale, at=(side * 0.385, -0.325, 0.315), turn=(-20, 0, 0), tint=0.6)
        leg = [(side * 0.17, 0.02, 0.16), (side * 0.24, -0.15, 0.15), (side * 0.28, -0.29, 0.15)]
        kit.add(kit.tube(leg, [0.13, 0.14, 0.125], segments=22, along=10), coat, tint=0.55)
        kit.add(kit.ball((0.28, 0.17, 0.3), 26), coat, at=(side * 0.285, -0.3, 0.155), turn=(0, 0, side * 14), tint=0.5)
        kit.add(kit.ball((0.19, 0.05, 0.2), 22), pale, at=(side * 0.303, -0.375, 0.155), turn=(0, 0, side * 14), tint=0.62)
        # Shiny button eyes.
        kit.add(kit.ball((0.075, 0.05, 0.08), 20), paint("#2f2328", 0.1, edges=0), at=(side * 0.115, -0.198, 0.9), turn=(0, 0, side * 20), tint=0.4, density=1.6)
        if kit.detail != "low":
            kit.add(kit.ball((0.022, 0.012, 0.024), 10), paint("#ffffff", 0.15, edges=0), at=(side * 0.115 - 0.014, -0.224, 0.918), tint=0.8)
    kit.add(kit.ball((0.28, 0.2, 0.21), 26), pale, at=(0, -0.21, 0.785), tint=0.6)
    kit.add(kit.ball((0.105, 0.06, 0.075), 18), paint("#4a2c25", 0.25, edges=0), at=(0, -0.308, 0.835), tint=0.4, density=1.3)
    if kit.detail != "low":
        kit.add(kit.tube([(0, -0.313, 0.8), (0, -0.31, 0.765)], [0.007, 0.007], segments=8, along=2), plain("#4a2c25", 0.6), tint=0.4)
    kit.add(kit.tube([(-0.07, -0.278, 0.748), (-0.035, -0.3, 0.736), (0, -0.308, 0.762), (0.035, -0.3, 0.736), (0.07, -0.278, 0.748)], [0.006, 0.0085, 0.0085, 0.006], segments=8, along=18), plain("#4a2c25", 0.6), tint=0.4)
    # The bow.
    red = plain("barn red", 0.6, 40.0, 0.0008)
    for side in (-1, 1):
        loop = kit.ball((0.19, 0.09, 0.15), 20)
        for vertex in loop.vertices:
            share = vertex.co.x / 0.19 + 0.5
            vertex.co.z *= 0.4 + 0.8 * share
        kit.add(loop, red, at=(side * 0.105, -0.232, 0.62), turn=(0, 0 if side > 0 else 180, 0), tint=0.6)
        kit.add(kit.box((0.07, 0.025, 0.17), 0.011, 2), red, at=(side * 0.055, -0.238, 0.53), turn=(-6, side * -22, 0), tint=0.45)
    kit.add(kit.ball((0.075, 0.07, 0.085), 16), red, at=(0, -0.25, 0.62), tint=0.7)
    kit.add(kit.ball((0.13, 0.12, 0.13), 18), coat, at=(0, 0.33, 0.24), tint=0.55)

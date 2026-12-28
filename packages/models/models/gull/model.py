"""A bold white gull with grey wings, black wing tips and a yellow bill."""

import math

from creatures import eyes
from kit import paint, plain
from mathutils import Matrix


def wing(kit, side):
    grey, dark, white = plain("#9fb0bf", 0.62), plain("#3a3640", 0.6), plain("#fbf7ee", 0.65)
    kit.add(kit.ball((0.1, 0.52, 0.27), 28), grey, at=(side * 0.2, 0.06, 0.48), turn=(-12, 0, side * 9), tint=0.6)
    if kit.detail == "low":
        kit.add(kit.ball((0.05, 0.32, 0.09), 8), dark, at=(side * 0.13, 0.38, 0.47), turn=(-10, 0, side * 15), tint=0.4)
        return
    # Rows of long feathers, with white edges and then black tips.
    for i in range(4):
        kit.add(kit.ball((0.035, 0.4 - 0.03 * i, 0.08), 16), grey, at=(side * 0.212, 0.1, 0.55 - 0.05 * i), turn=(-12 - i * 2, 0, side * 9), tint=0.45 + 0.1 * i, density=0.7)
    for i in range(3):
        kit.add(kit.ball((0.034, 0.27, 0.06), 14), white, at=(side * (0.188 - 0.004 * i), 0.24, 0.51 - 0.045 * i), turn=(-12 - i * 2, 0, side * 15), tint=0.6, density=0.7)
    for i in range(3):
        kit.add(kit.ball((0.034, 0.34, 0.062), 16), dark, at=(side * (0.13 - 0.02 * i), 0.38 - 0.02 * i, 0.5 - 0.035 * i), turn=(-9 - i * 3, 0, side * 15), tint=0.4 + 0.1 * i, density=0.8)


def build(kit):
    white, bill, pink = plain("#fdf9f0", 0.62, 22.0, 0.0012), paint("#f7b52c", 0.35, edges=0), plain("#f0a04b", 0.55)
    balls = [((0, 0.05, 0.42), (0.43, 0.66, 0.41)), ((0, -0.13, 0.47), (0.38, 0.38, 0.42)), ((0, -0.23, 0.61), (0.25, 0.25, 0.32)), ((0, -0.27, 0.77), (0.275, 0.3, 0.27)), ((0, 0.33, 0.43), (0.24, 0.36, 0.16))]
    kit.add(kit.blob(balls, 0.018, 10, kit.pick(3400, 1200, 170)), white, tint=0.6, grain=1)
    for side in (-1, 1):
        wing(kit, side)
    for i in range(5) if kit.detail != "low" else (0, 2, 4):
        kit.add(kit.box((0.085, 0.24, 0.02), 0.009, 2), white, matrix=Matrix.Translation((0, 0.36, 0.43 + 0.004 * abs(i - 2))) @ Matrix.Rotation(math.radians((i - 2) * 9), 4, "Z") @ Matrix.Rotation(math.radians(-7), 4, "X") @ Matrix.Translation((0, 0.1, 0)), tint=0.6)
    # A stout bill with a hooked tip and a red spot.
    kit.add(kit.tube([(0, -0.385, 0.765), (0, -0.46, 0.762), (0, -0.535, 0.75), (0, -0.565, 0.715)], [0.052, 0.046, 0.036, 0.012], 16, 10), bill, tint=0.6)
    if kit.detail != "low":
        kit.add(kit.tube([(0, -0.385, 0.735), (0, -0.45, 0.722), (0, -0.52, 0.72)], [0.036, 0.034, 0.012], 14, 6), bill, tint=0.45)
        kit.add(kit.ball((0.06, 0.05, 0.032), 12), paint("barn red", 0.35, edges=0), at=(0, -0.488, 0.713), tint=0.6)
    eyes(kit, [((side * 0.105, -0.36, 0.815), (side, -0.75, 0.05)) for side in (-1, 1)], 0.72)
    for side in (-1, 1):
        x = side * 0.1
        kit.add(kit.tube([(x, 0.02, 0.28), (x, 0.0, 0.14), (x, -0.02, 0.03)], [0.034, 0.021, 0.025], 10, 5), pink, tint=0.5)
        # Webbed feet.
        toes = [(x + 0.17 * math.sin(math.radians(t)), -0.02 - 0.17 * math.cos(math.radians(t))) for t in (-34, 0, 34)]
        if kit.detail != "low":
            web = [(x, 0.0), toes[0], ((toes[0][0] + toes[1][0]) / 2, toes[0][1] - 0.002), toes[1], ((toes[2][0] + toes[1][0]) / 2, toes[2][1] - 0.002), toes[2]]
            kit.add(kit.plate(web, 0.018, 0.005, 1), pink, matrix=Matrix.Translation((0, 0, 0.012)) @ Matrix.Rotation(math.radians(-90), 4, "X"), tint=0.6)
        for toe in toes if kit.detail != "low" else toes[::2]:
            kit.add(kit.tube([(x, -0.02, 0.026), (*toe, 0.013)], [0.019, 0.013], 8, 2), pink, density=0.7)

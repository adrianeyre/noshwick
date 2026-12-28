"""A quayside fuel pump with a round sign, a dial and a hose."""

import math

from harbour import steelwork
from kit import metal, paint, plain, rubber
from mathutils import Matrix


def build(kit):
    red, cream, bright = steelwork("barn red", 0.2, 0.32), paint("cream", 0.35), metal("steel", 0.3, 0.75)
    kit.add(kit.box((0.98, 0.8, 0.12), 0.035, 3), plain("#8f8a8c", 0.85), at=(0, 0, 0.06), tint=0.5)
    kit.add(kit.box((0.76, 0.58, 1.42), 0.11, 5), red, at=(0, 0, 0.82), tint=0.5)
    kit.add(kit.box((0.8, 0.62, 0.1), 0.03, 2), bright, at=(0, 0, 0.17), tint=0.5)
    for turn in (0, 180):
        face = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -0.29, 0))
        kit.add(kit.box((0.6, 0.03, 0.56), 0.05, 3), cream, matrix=face @ Matrix.Translation((0, 0.0, 1.16)), tint=0.6)
        kit.add(kit.rod(0.215, 0.05, 40, 0.014), bright, matrix=face @ Matrix.Translation((0, -0.012, 1.16)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        kit.add(kit.rod(0.185, 0.05, 40, 0.004), paint("#fffaf0", 0.2, edges=0), matrix=face @ Matrix.Translation((0, -0.017, 1.16)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.8)
        if kit.detail != "low":
            for i in range(9):
                a = math.radians(-120 + 30 * i)
                kit.add(kit.box((0.014, 0.012, 0.04), 0.003, 1), plain("charcoal", 0.5), matrix=face @ Matrix.Translation((0.15 * math.sin(a), -0.042, 1.16 + 0.15 * math.cos(a))) @ Matrix.Rotation(a, 4, "Y"), density=0.7)
        kit.add(kit.box((0.024, 0.014, 0.17), 0.006, 1), paint("barn red", 0.3), matrix=face @ Matrix.Translation((0.035, -0.045, 1.2)) @ Matrix.Rotation(math.radians(38), 4, "Y"), tint=0.6)
        kit.add(kit.box((0.5, 0.025, 0.42), 0.03, 2), red, matrix=face @ Matrix.Translation((0, 0.0, 0.56)), tint=0.65)
        for z in (0.46, 0.56, 0.66) if kit.detail != "low" else (0.56,):
            kit.add(kit.box((0.36, 0.02, 0.028), 0.008, 1), plain("charcoal", 0.6), matrix=face @ Matrix.Translation((0, -0.013, z)), tint=0.4)
    # The round sign on top, with a drop on both of its faces.
    kit.add(kit.lathe([(0.0, 1.5), (0.24, 1.5), (0.26, 1.53), (0.2, 1.57), (0.11, 1.61), (0.1, 1.66), (0.0, 1.66)], 32, sharp=50), bright, tint=0.5)
    kit.add(kit.lathe([(0.0, 0.1), (0.2, 0.095), (0.265, 0.075), (0.285, 0.04), (0.285, -0.04), (0.265, -0.075), (0.2, -0.095), (0.0, -0.1)], 40, sharp=60), cream, at=(0, 0, 1.91), turn=(90, 0, 0), tint=0.7)
    kit.add(kit.ring(0.268, 0.03, 40, 10), paint("sky", 0.35), at=(0, 0, 1.91), turn=(90, 0, 0), tint=0.5)
    drop = [(0.0, 0.17), *[(0.105 * math.cos(t), -0.05 + 0.105 * math.sin(t)) for t in [math.radians(28 - 236 * i / 14) for i in range(15)]]]
    kit.add(kit.plate(drop, 0.225, 0.012, 2), paint("sky", 0.35), at=(0, 0, 1.91), tint=0.5)
    # The hose loops down from the side to its nozzle.
    kit.add(kit.box((0.09, 0.2, 0.3), 0.03, 2), bright, at=(0.41, -0.02, 0.98), tint=0.5)
    hose = [(0.38, 0.12, 1.36), (0.475, 0.1, 1.32), (0.485, 0.06, 0.9), (0.475, 0.02, 0.45), (0.47, -0.08, 0.36), (0.47, -0.16, 0.5), (0.47, -0.15, 0.86)]
    kit.add(kit.tube(hose, [0.032, 0.032], 14, 30), rubber("charcoal"), tint=0.5)
    kit.add(kit.tube([(0.47, -0.15, 0.84), (0.47, -0.14, 1.0), (0.465, -0.1, 1.1), (0.45, 0.0, 1.13)], [0.04, 0.045, 0.034, 0.024], 14, 10), paint("sunshine", 0.35), tint=0.6)

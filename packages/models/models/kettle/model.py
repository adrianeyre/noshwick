"""A big yellow stove kettle with a whistle on its spout and a high wooden handle."""

import math

from mathutils import Matrix

from kit import wood
from kitchen import chrome, enamel


def build(kit):
    yellow, steel, oak = enamel("sunshine", 0.16), chrome(), wood("dark oak", roughness=0.45)
    x = 0.07
    pot = [(0.0, 0.03), (0.38, 0.03), (0.4, 0.0), (0.43, 0.02), (0.445, 0.08), (0.435, 0.26), (0.38, 0.44), (0.27, 0.57), (0.2, 0.6)]
    kit.add(kit.lathe(pot, 60, sharp=45), yellow, at=(x, 0, 0), tint=0.5)
    kit.add(kit.lathe([(0.436, 0.055), (0.452, 0.062), (0.452, 0.1), (0.436, 0.108)], 60, sharp=60), steel, at=(x, 0, 0), tint=0.6, density=0.8)
    kit.add(kit.lathe([(0.17, 0.585), (0.215, 0.595), (0.215, 0.615), (0.16, 0.655), (0.08, 0.675), (0.0, 0.68)], 44, sharp=60), yellow, at=(x, 0, 0), tint=0.65)
    kit.add(kit.lathe([(0.03, 0.67), (0.028, 0.695), (0.055, 0.715), (0.055, 0.75), (0.0, 0.765)], 22, sharp=60), oak, at=(x, 0, 0), tint=0.5)
    # The spout points up and to the left, with a whistle at its end.
    kit.add(kit.tube([(x - 0.3, 0, 0.27), (x - 0.43, 0, 0.36), (x - 0.51, 0, 0.5), (x - 0.555, 0, 0.6)], [0.12, 0.1, 0.075, 0.062], segments=22, along=22), yellow, tint=0.55)
    tip = Matrix.Translation((x - 0.558, 0, 0.61)) @ Matrix.Rotation(math.radians(-20), 4, "Y")
    kit.add(kit.lathe([(0.0, 0.065), (0.03, 0.065), (0.05, 0.055), (0.078, 0.02), (0.08, -0.02), (0.065, -0.03)], 26, sharp=50), steel, matrix=tip, tint=0.6)
    kit.add(kit.ball((0.045, 0.045, 0.045), 12), enamel("barn red"), matrix=tip @ Matrix.Translation((0, 0, 0.07)), tint=0.6, density=0.7)
    # The handle: steel arms from both sides that hold a wooden grip.
    for side in (-1, 1):
        arm = [(x + side * 0.315, 0, 0.5), (x + side * 0.36, 0, 0.66), (x + side * 0.345, 0, 0.86), (x + side * 0.23, 0, 0.995)]
        kit.add(kit.tube(arm, [0.026, 0.026], segments=12, along=18), steel, tint=0.6)
        kit.add(kit.ball((0.085, 0.1, 0.1), 16), steel, at=(x + side * 0.32, 0, 0.5), tint=0.5, density=0.7)
    grip = [(x - 0.27, 0, 0.965), (x - 0.13, 0, 1.035), (x, 0, 1.05), (x + 0.13, 0, 1.035), (x + 0.27, 0, 0.965)]
    kit.add(kit.tube(grip, [0.036, 0.05, 0.052, 0.05, 0.036], segments=16, along=18), oak, tint=0.55)

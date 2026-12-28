"""A round red teapot with cream spots, a curved spout, a big handle and a knob on its lid."""

import math

from mathutils import Matrix, Vector

from kitchen import ceramic


def build(kit):
    red, cream = ceramic("barn red"), ceramic()
    x = 0.0
    pot = [(0.0, 0.0), (0.27, 0.01), (0.4, 0.18), (0.435, 0.34), (0.405, 0.5), (0.22, 0.665), (0.0, 0.665)] if kit.detail == "low" else [(0.0, 0.03), (0.22, 0.03), (0.24, 0.0), (0.27, 0.01), (0.3, 0.06), (0.4, 0.18), (0.435, 0.34), (0.405, 0.5), (0.31, 0.62), (0.22, 0.665), (0.0, 0.665)]
    kit.add(kit.lathe(pot, 60, sharp=50), red, at=(x, 0, 0), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.645), (0.2, 0.645), (0.235, 0.655), (0.245, 0.675), (0.23, 0.695), (0.19, 0.735), (0.1, 0.775), (0.0, 0.785)], 48, sharp=60), cream, at=(x, 0, 0), tint=0.7)
    kit.add(kit.lathe([(0.04, 0.77), (0.038, 0.8), (0.068, 0.83), (0.076, 0.87), (0.055, 0.915), (0.0, 0.93)], 28, sharp=70), red, at=(x, 0, 0), tint=0.6)
    spout = [(-0.33, 0, 0.27), (-0.46, 0, 0.32), (-0.53, 0, 0.45), (-0.58, 0, 0.6), (-0.65, 0, 0.67)]
    kit.add(kit.tube(spout, [0.13, 0.11, 0.078, 0.06, 0.055], segments=24, along=kit.pick(26, 26, 12)), red, tint=0.55)
    kit.add(kit.ring(0.05, 0.018, 26, 10), cream, matrix=Matrix.Translation((-0.648, 0, 0.668)) @ Matrix.Rotation(math.radians(-42), 4, "Y"), tint=0.7, density=0.8)
    grip = [(0.33, 0, 0.55), (0.47, 0, 0.64), (0.61, 0, 0.58), (0.635, 0, 0.4), (0.55, 0, 0.24), (0.38, 0, 0.2)]
    kit.add(kit.tube(grip, [0.05, 0.052, 0.05, 0.044], segments=18, along=kit.pick(30, 30, 16)), cream, tint=0.6)
    # Spots all over, each facing straight out.
    for z, r, slope, count, start in ((0.17, 0.392, -32, 9, 10), (0.34, 0.434, 0, 9, 30), (0.51, 0.4, 32, 9, 10)):
        count = count if kit.detail != "low" else 4
        for i in range(count):
            angle = start + 360 / count * i
            if min(abs(angle % 360 - 180), abs((angle + 180) % 360 - 180)) < 17:
                continue
            way = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(math.radians(angle), 4, "Z") @ Matrix.Translation(Vector((r, 0, 0))) @ Matrix.Rotation(math.radians(90 - slope), 4, "Y")
            kit.add(kit.lathe([(0.0, 0.01), (0.044, 0.01), (0.05, 0.004), (0.05, -0.012)], 18, sharp=60), cream, matrix=way, tint=0.7, density=0.7)

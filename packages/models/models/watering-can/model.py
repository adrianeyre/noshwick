"""A painted watering can with a brass rose, pouring towards the front."""

import math

from mathutils import Matrix, Vector

from kit import metal, paint


def build(kit):
    green, brass = paint("duck egg", 0.38), metal("#d9a441", 0.28)
    middle = 0.19
    body = [(0.0, 0.02), (0.3, 0.02), (0.315, 0.0), (0.335, 0.0), (0.342, 0.02), (0.342, 0.05), (0.33, 0.065), (0.318, 0.5), (0.33, 0.51), (0.332, 0.53), (0.32, 0.545), (0.28, 0.6), (0.21, 0.63), (0.2, 0.62), (0.18, 0.56)]
    kit.add(kit.lathe(body, 52, sharp=55), green, at=(0, middle, 0), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.575), (0.195, 0.575)], 32), paint("#2f5f63", 0.1), at=(0, middle, 0), density=0.5, tint=0.4)
    kit.add(kit.lathe([(0.332, 0.2), (0.338, 0.205), (0.337, 0.235), (0.33, 0.24)], 52, sharp=60), paint("cream", 0.4), at=(0, middle, 0), tint=0.5)

    # The spout, its brace and the rose.
    start, end = Vector((0, middle - 0.29, 0.16)), Vector((0, -0.49, 0.66))
    kit.add(kit.tube([start, start + Vector((0, -0.13, 0.06)), Vector((0, -0.3, 0.44)), end], [0.085, 0.062, 0.05, 0.043], segments=20, along=18), green, tint=0.5)
    kit.add(kit.tube([(0, middle - 0.3, 0.52), (0, -0.33, 0.49)], [0.014, 0.014], segments=10, along=3), green, tint=0.4)
    way = (end - Vector((0, -0.3, 0.44))).normalized()
    tilt = Matrix.Translation(end) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4()
    rose = [(0.0, -0.02), (0.046, -0.02), (0.05, 0.0), (0.1, 0.075), (0.112, 0.09), (0.112, 0.105), (0.1, 0.115), (0.06, 0.13), (0.0, 0.136)]
    kit.add(kit.lathe(rose, 36, sharp=55), brass, matrix=tilt, tint=0.6)
    if kit.detail != "low":
        dot = kit.add(kit.rod(0.0085, 0.012, 8), paint("charcoal", 0.6), matrix=tilt @ Matrix.Translation((0, 0, 0.136)), tint=0.4)
        # Each hole is moved within the rose's own axes.
        first = tilt @ Matrix.Translation((0, 0, 0.136))
        spots = [(r * math.cos(2 * math.pi * i / count), r * math.sin(2 * math.pi * i / count), z) for r, count, z in ((0.033, 6, 0.134), (0.066, 11, 0.128)) for i in range(count)]
        kit.repeat(dot, [tilt @ Matrix.Translation(spot) @ first.inverted() for spot in spots])

    # One handle over the top and one at the back.
    kit.add(kit.tube([(0, middle - 0.24, 0.58), (0, middle - 0.2, 0.79), (0, middle + 0.02, 0.89), (0, middle + 0.2, 0.79), (0, middle + 0.24, 0.58)], [0.022, 0.026, 0.022], segments=14, along=28), green, tint=0.45)
    kit.add(kit.tube([(0, middle + 0.31, 0.5), (0, middle + 0.42, 0.47), (0, middle + 0.42, 0.25), (0, middle + 0.32, 0.16)], [0.02, 0.024, 0.02], segments=14, along=24), green, tint=0.45)

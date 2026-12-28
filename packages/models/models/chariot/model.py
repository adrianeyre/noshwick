"""A light two-wheeled chariot with a painted body, six-spoked wheels, a quiver case and a long pole."""

import math

from egypt import BLUE, GOLD, RED, gold, sign
from kit import paint, plain, wood
from mathutils import Matrix
from shop import HERE, put, spot


def build(kit):
    red, blue, oak = paint(RED, 0.4), paint(BLUE, 0.4), wood("oak")
    axle, r = 0.6, 0.6
    y0 = 0.95
    for x in (-1, 1):
        way = spot((x * 0.86, y0, r)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
        put(kit, way, kit.lathe([(0.5, -0.045), (0.57, -0.045), (0.57, 0.045), (0.5, 0.045), (0.5, -0.045)], 48, sharp=50, radius=0.012), red, tint=0.5)
        put(kit, way, kit.lathe([(0.565, -0.05), (0.6, -0.05), (0.6, 0.05), (0.565, 0.05)], 48, sharp=50), plain("#6a4a34", 0.7), tint=0.4)
        put(kit, way, kit.lathe([(0.0, -0.13), (0.07, -0.13), (0.1, -0.05), (0.1, 0.05), (0.07, 0.13), (0.0, 0.13)], 22, sharp=60), gold(), tint=0.6)
        for i in range(6):
            put(kit, way @ spot(turn=(0, 0, 60 * i)), kit.tube([(0.08, 0, 0), (0.51, 0, 0)], [0.034, 0.024], 8, 1), oak, tint=0.4 + 0.1 * (i % 3))
    put(kit, spot((0, y0, axle), (0, 90, 0)), kit.rod(0.045, 1.78, 14, 0.01), wood("dark oak"), tint=0.5)
    # The floor is round at the front and open at the back.
    half, deep = 0.56, 0.52
    front = 0.62
    outline = [(half, 0.36)] + [(half * math.cos(a), -(front - 0.2) * math.sin(a) + 0.02) for a in [math.pi * i / 16 for i in range(17)]] + [(-half, 0.36)]
    put(kit, spot((0, y0 - 0.1, 0.7), (90, 0, 0)), kit.plate([(x, -y) for x, y in outline][::-1], 0.07, 0.015, 2), oak, tint=0.45)

    def wall(low, high, lift, look, inside=0.0, start=0, end=20, n=20):
        vertices, faces = [], []
        for i in range(start, end + 1):
            t = i / n
            if t < 0.18:
                x, y = half, 0.36 - 0.34 * t / 0.18
            elif t > 0.82:
                x, y = -half, 0.02 + 0.34 * (t - 0.82) / 0.18
            else:
                a = math.pi * (t - 0.18) / 0.64
                x, y = half * math.cos(a), 0.02 - (front - 0.2) * math.sin(a)
            tall = high - 0.32 * max(0.0, (y + 0.1) / 0.46) ** 1.6
            grow = 1 + lift
            vertices += [(x * grow, y0 - 0.1 + y * grow - (lift * 0.0), low), (x * grow * 1.05, y0 - 0.1 + y * grow * 1.05, max(low + 0.03, tall))]
        m = end - start
        faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(m)]
        put(kit, HERE, kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.035, "offset": 0})), look, tint=0.5)
        return [vertices[2 * i + 1] for i in range(m + 1)]

    top = wall(0.72, 1.52, 0.0, red)
    put(kit, HERE, kit.tube(top, [0.04, 0.04], 10, 34), gold(), tint=0.6)
    wall(0.72, 0.98, 0.045, blue, n=20)
    if kit.detail != "low":
        for angle, kind in ((0, "sun"), (-42, "lotus"), (42, "lotus"), (-78, "bird"), (78, "bird")):
            a = math.radians(angle)
            x, y = (half + 0.03) * 1.03 * math.sin(a), 0.02 - (front - 0.2 + 0.03) * 1.04 * math.cos(a)
            facing = math.degrees(math.atan2(math.sin(a) / half, math.cos(a) / (front - 0.2)))
            sign(kit, spot((x, y0 - 0.1 + y - 0.008, 1.22), (0, 0, facing)), kind, 0.27)
    # A case for a bow, across the side.
    put(kit, spot((0.62, y0 - 0.15, 1.12), (0, 0, 0)) @ spot((0, 0, 0), (38, 0, 0)), kit.lathe([(0.0, -0.42), (0.06, -0.42), (0.1, 0.0), (0.12, 0.4), (0.1, 0.42), (0.0, 0.4)], 20, sharp=60), blue, tint=0.5)
    # The pole and the yoke.
    put(kit, HERE, kit.tube([(0, y0 + 0.2, 0.62), (0, 0.4, 0.6), (0, -0.2, 0.68), (0, -0.9, 0.95), (0, -1.58, 1.02)], [0.05, 0.042, 0.036], 12, 26), oak, tint=0.5)
    put(kit, HERE, kit.tube([(-0.72, -1.42, 0.86), (-0.46, -1.48, 1.08), (0, -1.52, 1.03), (0.46, -1.48, 1.08), (0.72, -1.42, 0.86)], [0.028, 0.044, 0.028], 12, 28), red, tint=0.5)
    for x in (-0.72, 0.72):
        put(kit, HERE, kit.ball((0.12, 0.12, 0.12), 14), gold(), (x, -1.42, 0.86), tint=0.6)
    put(kit, spot((0, -1.6, 1.02), (90, 0, 0)), kit.lathe([(0.0, -0.1), (0.05, -0.1), (0.09, 0.04), (0.0, 0.07)], 18), gold(), tint=0.6)
    # A prop holds the pole up while nothing pulls it.
    put(kit, HERE, kit.tube([(0, -1.2, 1.0), (0, -1.28, 0.02)], [0.03, 0.034], 10, 1), wood("dark oak"), tint=0.5)

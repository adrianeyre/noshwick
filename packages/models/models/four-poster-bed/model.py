"""A big four-poster bed with curtains tied back, a scalloped roof, a quilt with moons and stars, and a sleepy bat."""

import math

from bedroom import cushion, quilted, star
from haunted import PLUM, brass, finial
from kit import plain, wood
from shop import HERE, put, spot
from snow import nub


def build(kit):
    dark, oak = wood("dark oak", roughness=0.5), wood("#8d5537", roughness=0.5)
    fine = kit.pick(3, 2, 1)
    w, d = 2.7, 3.3
    n = kit.pick(20, 14, 8)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, spot((x * (w / 2 - 0.12), y * (d / 2 - 0.12), 0)), kit.lathe([(0.0, 0.0), (0.12, 0.0), (0.13, 0.5), (0.09, 0.6), (0.13, 0.72), (0.08, 0.9), (0.07, 1.8), (0.11, 1.96), (0.07, 2.06), (0.07, 2.4), (0.0, 2.4)], n, sharp=60), dark, tint=0.5)
            finial(kit, spot((x * (w / 2 - 0.12), y * (d / 2 - 0.12), 2.62)), 0.42)
        put(kit, HERE, kit.box((0.12, d - 0.4, 0.34), 0.04, fine), dark, (x * (w / 2 - 0.14), 0, 0.46), tint=0.5)
    head = [(-1.2, 0.0), (1.2, 0.0), (1.2, 0.9), (0.8, 1.02), (0.45, 1.3), (0.0, 1.42), (-0.45, 1.3), (-0.8, 1.02), (-1.2, 0.9)]
    put(kit, spot((0, d / 2 - 0.12, 0.3)), kit.plate(head, 0.12, 0.04, fine), oak, tint=0.55)
    put(kit, spot((0, -d / 2 + 0.12, 0.3)), kit.plate([(-1.2, 0.0), (1.2, 0.0), (1.2, 0.5), (0.0, 0.72), (-1.2, 0.5)], 0.12, 0.04, fine), oak, tint=0.55)
    for x, r in ((0, 0.18), (-0.42, 0.1), (0.42, 0.1)):
        put(kit, spot((x, -d / 2 + 0.04, 0.68 - 0.1 * (x != 0))), kit.plate(star(r), 0.05, 0.012, 1), brass(), tint=0.6)
    # Mattress, quilt and pillows.
    put(kit, HERE, kit.box((2.36, 2.96, 0.44), 0.14, kit.pick(5, 3, 1)), plain("#f7ecd6", 0.9), (0, 0, 0.68), tint=0.6)
    put(kit, HERE, kit.box((2.46, 2.16, 0.42), 0.15, kit.pick(5, 3, 1)), quilted("#3f7f8c", 0.46, 0.014), (0, -0.4, 0.75), tint=0.55)
    put(kit, HERE, kit.box((2.48, 0.36, 0.44), 0.15, kit.pick(5, 3, 1)), plain("#f7ecd6", 0.9), (0, 0.56, 0.76), tint=0.65)
    for x, y, r in ((-0.7, -0.1, 0.2), (0.5, -0.9, 0.22), (0.66, 0.02, 0.13), (-0.42, -1.0, 0.14), (0.0, -0.42, 0.16)):
        put(kit, spot((x, y, 0.965), (-90, 0, 20 * x)), kit.plate(star(r), 0.03, 0.01, 1), plain("#f0b54a", 0.8), tint=0.6)
    for x in (-0.58, 0.58):
        put(kit, spot((x, 1.12, 1.04), (22, 0, 4 * x)), cushion(kit, (1.04, 0.68, 0.36), kit.pick(26, 18, 10)), plain("#fbf4e4", 0.9), tint=0.6)
    # The roof, with a scalloped edge.
    put(kit, HERE, kit.box((w, d, 0.14), 0.05, fine), dark, (0, 0, 2.5), tint=0.5)
    cloth, trim = plain(PLUM, 0.85, 40.0, 0.002), plain("#e6b85a", 0.7)
    put(kit, HERE, kit.box((w - 0.3, d - 0.3, 0.16), 0.08, fine), cloth, (0, 0, 2.6), tint=0.5)
    for turn, wide, out in ((0, w, d / 2), (180, w, d / 2), (90, d, w / 2), (-90, d, w / 2)):
        count = 7 if wide == w else 9
        step = (wide - 0.1) / count
        line = [(wide / 2 - 0.05, 0.0), (-(wide / 2 - 0.05), 0.0)]
        for i in range(count):
            for k in range(kit.pick(6, 4, 3)):
                t = (k + 0.5) / kit.pick(6, 4, 3)
                line.append((-(wide / 2 - 0.05) + step * (i + t), -0.12 - 0.17 * math.sin(math.pi * t)))
        put(kit, spot((0, 0, 0), (0, 0, turn)) @ spot((0, -out + 0.0, 2.44)), kit.plate(line, 0.05, 0.015, 1), cloth, tint=0.55)
        put(kit, spot((0, 0, 0), (0, 0, turn)) @ spot((0, -out - 0.01, 2.44)), kit.box((wide, 0.07, 0.08), 0.025, fine), trim, tint=0.6)
    # Curtains at the four corners, gathered in the middle.
    folds = kit.pick(7, 6, 4)
    for x in (-1, 1):
        for y in (-1, 1):
            rows, around = kit.pick(16, 10, 5), kit.pick(42, 24, 8)
            vertices, faces = [], []
            for j in range(rows + 1):
                t = j / rows
                pinch = 0.52 + 0.48 * abs(2 * t - 0.84) ** 1.1 if t < 0.92 else 1.0
                for i in range(around):
                    a = 2 * math.pi * i / around
                    r = 0.2 * min(1.15, pinch) * (1 + 0.13 * math.cos(folds * a))
                    vertices.append((x * (w / 2 - 0.16) + r * math.cos(a) * 0.9, y * (d / 2 - 0.34) + r * math.sin(a) * 1.35, 0.36 + 2.06 * t))
            for j in range(rows):
                for i in range(around):
                    k = (i + 1) % around
                    faces.append((j * around + i, j * around + k, (j + 1) * around + k, (j + 1) * around + i))
            faces.append(tuple(range(around))[::-1])
            put(kit, HERE, kit.mesh(vertices, faces), cloth, tint=0.6)
            put(kit, spot((x * (w / 2 - 0.16), y * (d / 2 - 0.34), 1.22)), kit.lathe([(0.1, -0.04), (0.17, -0.03), (0.17, 0.03), (0.1, 0.04)], kit.pick(20, 14, 8)), trim, tint=0.6)
    # A small bat sleeps upside down from the edge of the roof.
    fur, wing = plain("#6b5a63", 0.85), plain("#a4606b", 0.7)
    b = spot((0.5, -d / 2 - 0.02, 1.96))
    put(kit, b, nub(kit, (0.2, 0.16, 0.28), 18), fur, tint=0.55)
    for s in (-1, 1):
        put(kit, b, nub(kit, (0.1, 0.18, 0.3), 14), wing, (s * 0.085, -0.01, 0.02), tint=0.5)
        put(kit, b, kit.tube([(s * 0.05, 0, 0.12), (s * 0.05, 0.02, 0.26)], [0.014, 0.014], 6, 1), fur, density=0.6)

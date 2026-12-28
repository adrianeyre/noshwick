"""A tall grain silo with cream boards, steel hoops and a red and cream dome."""

import math
import random

from mathutils import Matrix

from buildings import fieldstone
from kit import metal, paint, wood

R, LOW, HIGH = 2.2, 0.5, 4.55


def build(kit):
    shuffle = random.Random(9)
    kit.add(kit.lathe([(0.0, 0.0), (2.4, 0.0), (2.42, 0.05), (2.4, 0.46), (2.36, 0.52), (2.1, 0.54)], 72, sharp=50, radius=0.03), fieldstone(), tint=0.5, density=0.8)

    # Upright boards, made from eight that are repeated around the wall.
    count = 40
    wide = 2 * math.pi * R / count
    masters = []
    for i in range(8):
        away = Matrix.Translation((5 * i, 0, -60))
        board = kit.box((wide - 0.022, 0.1, HIGH - LOW), 0.022, 2, bend=0.004)
        masters.append((kit.add(board, wood("cream" if i % 4 else "#ecdcbc", painted=True), matrix=away, tint=shuffle.random(), grain=2, template=True), away.inverted()))
    for i in range(count):
        board, back = masters[i % 8]
        angle = 2 * math.pi * i / count
        kit.repeat(board, [Matrix.Rotation(angle, 4, "Z") @ Matrix.Translation((0, -R, (LOW + HIGH) / 2)) @ back])
    kit.add(kit.lathe([(R - 0.02, LOW), (R - 0.02, HIGH)], 60), wood("#8a7350"), density=0.05)

    hoops = 6
    # With fewer sides, a hoop would cut into the boards.
    out = R + kit.pick(0, 0.01, 0.035)
    for i in range(hoops):
        z = LOW + 0.3 + (HIGH - LOW - 0.6) * i / (hoops - 1)
        kit.add(kit.lathe([(out + 0.03, z - 0.06), (out + 0.085, z - 0.05), (out + 0.092, z), (out + 0.085, z + 0.05), (out + 0.03, z + 0.06)], 72, sharp=60), metal("steel", 0.35), tint=0.5, density=0.6)
        for turn in (75, 255):
            kit.add(kit.box((0.2, 0.07, 0.16), 0.02, 2), metal("charcoal", 0.45), matrix=Matrix.Rotation(math.radians(turn + 14 * (i % 2)), 4, "Z") @ Matrix.Translation((0, -R - 0.1, z)), density=0.7)

    # The dome: twelve slices in two colours, with a rib over each join.
    slices, rise, base = 12, 1.42, HIGH + 0.06
    around, up = kit.pick(5, 3, 2), kit.pick(12, 7, 4)
    outline = [((R + 0.14) * math.cos(math.pi / 2 * i / up) ** 0.92, rise * math.sin(math.pi / 2 * i / up)) for i in range(up)] + [(0.18, rise)]
    for k in range(slices):
        vertices, faces = [], []
        for r, z in outline:
            for j in range(around + 1):
                angle = 2 * math.pi * (k + j / around) / slices
                vertices.append((r * math.cos(angle), r * math.sin(angle), z))
        n = around + 1
        faces = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(outline) - 1) for j in range(around)]
        piece = kit.mesh(vertices, faces)
        if sum(p.normal.z for p in piece.polygons) < 0:
            piece.flip_normals()
        kit.add(piece, paint("barn red" if k % 2 else "cream", 0.38), at=(0, 0, base), tint=0.5)
    rib = kit.tube([(r + 0.012, 0, z + 0.012) for r, z in outline[:: kit.pick(2, 2, 1)] + [outline[-1]]], [0.036, 0.036], segments=10, along=14)
    first = kit.add(rib, metal("steel", 0.35), at=(0, 0, base), tint=0.5, density=0.6)
    kit.repeat(first, [Matrix.Rotation(2 * math.pi * i / slices, 4, "Z") for i in range(1, slices)])
    kit.add(kit.lathe([(R - 0.05, HIGH - 0.03), (R + 0.17, HIGH - 0.02), (R + 0.2, HIGH + 0.03), (R + 0.2, HIGH + 0.09), (R + 0.15, HIGH + 0.13), (R, HIGH + 0.13)], 72, sharp=60), wood("dark oak"), tint=0.5, density=0.6)
    kit.add(kit.lathe([(0.34, -0.04), (0.35, 0.03), (0.24, 0.1), (0.23, 0.2), (0.33, 0.22), (0.33, 0.25), (0.12, 0.36), (0.05, 0.4), (0.0, 0.41)], 32, sharp=50), metal("steel", 0.3), at=(0, 0, base + rise), tint=0.6)

    # The feed chute up the front, with a hatch at the bottom and a ladder beside it.
    kit.add(kit.box((0.86, 0.3, 3.3), 0.05), wood("barn red", painted=True), at=(0, -R - 0.06, 2.75), grain=2, tint=0.5)
    for x in (-0.43, 0.43):
        kit.add(kit.box((0.09, 0.36, 3.36), 0.02), wood("cream", painted=True), at=(x, -R - 0.06, 2.75), grain=2)
    lid = Matrix.Translation((0, -R - 0.07, 4.46)) @ Matrix.Rotation(math.radians(22), 4, "X")
    kit.add(kit.box((1.06, 0.52, 0.07), 0.024), wood("dark oak"), matrix=lid, grain=0)
    for i in range(3):
        z = 1.7 + 0.95 * i
        kit.add(kit.box((0.6, 0.06, 0.66), 0.02), wood("cream", painted=True), at=(0, -R - 0.215, z), grain=2, tint=0.4)
        kit.add(kit.box((0.5, 0.05, 0.08), 0.014), wood("barn red", painted=True), at=(0, -R - 0.25, z + 0.19), grain=0)
        kit.add(kit.box((0.5, 0.05, 0.08), 0.014), wood("barn red", painted=True), at=(0, -R - 0.25, z - 0.19), grain=0)
        kit.add(kit.rod(0.028, 0.06, 12), metal("charcoal", 0.4), at=(0.2, -R - 0.27, z), turn=(90, 0, 0))
    kit.add(kit.box((0.92, 0.36, 0.72), 0.05), metal("steel", 0.36), at=(0, -R - 0.08, 0.82), tint=0.5)
    kit.add(kit.box((0.62, 0.04, 0.46), 0.02), metal("charcoal", 0.5), at=(0, -R - 0.265, 0.82), tint=0.5)

    ladder = Matrix.Rotation(math.radians(27), 4, "Z") @ Matrix.Translation((0, -R - 0.17, 0))
    rail = metal("charcoal", 0.42)
    for x in (-0.2, 0.2):
        kit.add(kit.tube([(x, 0, 0.5), (x, 0, 2.5), (x, 0, 4.4), (x, 0.03, 4.75), (x, 0.32, 4.95)], [0.03, 0.03], segments=10, along=20), rail, matrix=ladder, tint=0.5, density=0.7)
    rung = kit.add(kit.rod(0.022, 0.4, 10), rail, matrix=ladder @ Matrix.Translation((0, 0, 0.8)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), tint=0.5, density=0.7)
    kit.repeat(rung, [Matrix.Translation((0, 0, 0.32 * i)) for i in range(1, 12)])

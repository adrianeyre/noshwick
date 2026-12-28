"""A tall sunflower growing out of a mound of soil, facing the front."""

import math
import random

from mathutils import Matrix, Vector

from kit import material, plain
from plants import blade, greenery


@material
def petal(n):
    at = n.attribute("local", vector=True)
    lines = n.noise(n.stretch(at, (1.5, 26.0, 26.0)), 3.0, 2.0)
    shade = n.mix(n.smooth(lines, 0.35, 0.65), "#f3a51f", "#fcc838")
    return n.finish(shade, 0.5, height=lines, bump=0.003, creases=0.5)


@material
def seeds(n):
    at = n.attribute("local", vector=True)
    dots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 34.0})
    shade = n.mix(n.smooth(dots, 0.15, 0.5), "#8a5528", "#3f2719")
    return n.finish(shade, 0.8, height=n.math("SUBTRACT", 1.0, dots), bump=0.012, creases=0.4)


@material
def soil(n):
    at = n.attribute("local", vector=True)
    lumps = n.noise(at, 9.0, 4.0)
    return n.finish(n.mix(n.smooth(lumps, 0.35, 0.65), "#6b4329", "#9a6a42"), 0.95, height=lumps, bump=0.03, creases=0.5)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(12)
    mound = [((0, 0, 0.02), (0.84, 0.84, 0.26))] + [((0.3 * math.cos(a), 0.3 * math.sin(a), 0.05), (0.3, 0.3, 0.17)) for a in [2 * math.pi * i / 7 for i in range(7)]]
    heap = kit.blob(mound, 0.018, smooth=4, triangles=kit.pick(1500, 500, 160))
    for v in heap.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(heap, soil(), tint=0.5, density=0.7)

    stem = greenery("#5a8f36", "#83b548")
    path = [(0, 0.02, 0.05), (0.02, 0.05, 0.6), (-0.015, 0.09, 1.2), (0, 0.07, 1.62)]
    kit.add(kit.tube(path, [0.05, 0.043, 0.038, 0.036], segments=14, along=16), stem, grain=2)
    kit.add(kit.tube([(0, 0.07, 1.6), (0, 0.05, 1.7), (0, -0.03, 1.735)], [0.036, 0.042, 0.06], segments=14, along=8), stem)

    for z, turn, size in ((0.42, 20, 0.44), (0.62, 190, 0.45), (0.86, 95, 0.42), (1.06, 285, 0.42), (1.22, 10, 0.38), (1.3, 165, 0.38)):
        data, mask = blade(kit, size, 0.34, rise=0.32, droop=0.42, rows=9, fold=0.16)
        kit.add(data, greenery(), mask=mask, at=(0, 0.06, z), turn=(shuffle.uniform(-8, 8), 0, turn), grain=0)

    # The flower: two rings of petals around the seeds.
    face = Matrix.Translation((0, -0.07, 1.7)) @ Matrix.Rotation(math.radians(68), 4, "X")
    for ring, count, reach, start, lift in ((0, 17, 0.27, 0.19, -0.02), (1, 17, 0.235, 0.18, 0.014)):
        data, _ = blade(kit, reach, 0.115, rise=0.14, droop=0.12, rows=5, fold=0.25)
        place = lambda i: face @ Matrix.Rotation(2 * math.pi * (i + 0.5 * ring) / count + shuffle.uniform(-0.05, 0.05), 4, "Z") @ Matrix.Translation((start, 0, lift)) @ Matrix.Rotation(shuffle.uniform(-0.16, 0.1), 4, "Y")
        first = kit.add(data, petal(), at=(0, 0, 0), grain=0, density=2, shelter=0.5, tint=0.35 + 0.35 * ring)
        spots = [place(i) for i in range(count)]
        first.matrix_world = spots[0]
        kit.repeat(first, spots[1:])
    disc = [(0.0, 0.062), (0.1, 0.055), (0.17, 0.04), (0.205, 0.015), (0.2, -0.02), (0.0, -0.03)]
    kit.add(kit.lathe(disc, 36, sharp=180), seeds(), matrix=face, density=1.6, tint=0.5)
    back = [(0.0, -0.09), (0.09, -0.08), (0.19, -0.045), (0.215, -0.02), (0.18, -0.015)]
    kit.add(kit.lathe(back, 28, sharp=180), stem, matrix=face, tint=0.5)

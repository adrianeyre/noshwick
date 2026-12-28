"""A sweetcorn plant with two ripe cobs and a feathery top."""

import math
import random

from mathutils import Matrix, Vector

from kit import material
from plants import blade, greenery


@material
def kernels(n):
    at = n.attribute("local", vector=True)
    bump = n.attribute("mask")
    shade = n.mix(n.smooth(bump, 0.1, 0.7), "#d98a17", "#fbc834")
    return n.finish(n.mix(n.smooth(n.noise(at, 11.0, 2.0), 0.4, 0.7, 0.0, 0.35), shade, "#ffe07a"), 0.3, height=bump, bump=0.012, creases=0.3)


@material
def soil(n):
    at = n.attribute("local", vector=True)
    lumps = n.noise(at, 9.0, 4.0)
    return n.finish(n.mix(n.smooth(lumps, 0.35, 0.65), "#6b4329", "#9a6a42"), 0.95, height=lumps, bump=0.03, creases=0.5)


def cob(kit):
    """A cob along z, with a bump for every kernel."""
    around, rows = kit.pick(48, 24, 10), kit.pick(48, 22, 8)
    vertices, faces, mask = [], [], []
    for i in range(rows + 1):
        up = i / rows
        radius = 0.088 * min(1, 0.6 + 2.2 * up) * math.sqrt(max(0.0, 1 - max(0, (up - 0.55) / 0.45) ** 2.2))
        for j in range(around):
            angle = 2 * math.pi * j / around
            bump = abs(math.sin(angle * 6)) ** 0.6 * abs(math.sin(up * math.pi * 12 + (int(j / around * 12) % 2) * math.pi / 2)) ** 0.6
            r = radius * (0.93 + 0.1 * bump)
            vertices.append((r * math.cos(angle), r * math.sin(angle), 0.42 * up))
            mask.append(bump)
    for i in range(rows):
        for j in range(around):
            k = (j + 1) % around
            faces.append((i * around + j, i * around + k, (i + 1) * around + k, (i + 1) * around + j))
    data = kit.mesh(vertices, faces)
    places = {tuple(round(c, 4) for c in v): m for v, m in zip(vertices, mask)}
    return data, [places.get(tuple(round(c, 4) for c in v.co), 0.6) for v in data.vertices]


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(5)
    mound = [((0, 0, 0.02), (0.88, 0.88, 0.26))] + [((0.32 * math.cos(a), 0.32 * math.sin(a), 0.05), (0.3, 0.3, 0.16)) for a in [2 * math.pi * i / 7 + 0.4 for i in range(7)]]
    heap = kit.blob(mound, 0.018, smooth=4, triangles=kit.pick(1500, 500, 160))
    for v in heap.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(heap, soil(), tint=0.5, density=0.7)

    stem = greenery("#6f9f3c", "#9dc257")
    kit.add(kit.tube([(0, 0, 0.05), (0.012, 0, 0.7), (-0.01, 0.01, 1.3), (0, 0, 1.85)], [0.062, 0.055, 0.045, 0.02], segments=14, along=16), stem, grain=2)
    for z in (0.3, 0.55, 0.8, 1.05, 1.3):
        kit.add(kit.ring(0.05, 0.012, 16, 8), stem, at=(0, 0, z), density=0.5)

    leaves = [(0.32, 40, 0.56), (0.46, 215, 0.6), (0.62, 125, 0.62), (0.78, 310, 0.62), (0.94, 30, 0.62), (1.1, 200, 0.6), (1.26, 115, 0.55), (1.4, 290, 0.5), (1.52, 20, 0.42)]
    for z, turn, reach in leaves:
        data, mask = blade(kit, reach, 0.17, rise=0.62, droop=0.62, rows=13, fold=0.3, ruffle=0.07)
        kit.add(data, greenery("#4b8b3a", "#7fb64a"), mask=mask, at=(0, 0, z), turn=(0, 0, turn + shuffle.uniform(-10, 10)), grain=0)

    for turn, z in ((-65, 0.7), (150, 0.92)):
        base = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0.05, 0, z)) @ Matrix.Rotation(math.radians(24), 4, "Y")
        data, mask = cob(kit)
        kit.add(data, kernels(), mask=mask, matrix=base @ Matrix.Translation((0, 0, 0.05)), density=2, grain=2, tint=0.5)
        # The husk, peeled back around the lower half.
        for i in range(5):
            data, mask = blade(kit, 0.36, 0.17, rise=0.12, droop=0.1, rows=7, fold=0.3)
            lean = base @ Matrix.Rotation(2 * math.pi * i / 5, 4, "Z") @ Matrix.Translation((0.045, 0, 0)) @ Matrix.Rotation(math.radians(-74 + 6 * (i % 2)), 4, "Y")
            kit.add(data, greenery("#7fae4c", "#b3d06f"), mask=mask, matrix=lean, grain=0)

    tassel = greenery("#c99a3f", "#ecc968", "#f6dc94")
    for i in range(kit.pick(11, 8, 5)):
        angle = 2.4 * i
        spread = 0.05 + 0.02 * i
        end = (spread * 1.5 * math.cos(angle), spread * 1.5 * math.sin(angle), 2.1 - 0.022 * i)
        middle = (spread * 0.6 * math.cos(angle), spread * 0.6 * math.sin(angle), 1.97)
        kit.add(kit.tube([(0, 0, 1.8), middle, end], [0.012, 0.022, 0.024, 0.01], segments=7, along=7), tassel, density=0.8)

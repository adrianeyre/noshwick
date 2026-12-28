"""A round stone tub that overflows with flowers in three colours."""

import math
import random

from mathutils import Matrix, Vector

from city import stone
from kit import material, plain


@material
def leaf_skin(n, dark, light):
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 6.0, 2.0), 0.3, 0.7), dark, light)
    return n.finish(shade, 0.55, height=n.attribute("mask"), bump=0.003, creases=0.3)


@material
def petal(n, inner, outer):
    """The mask runs from the middle of the flower to its tips."""
    shade = n.mix(n.smooth(n.attribute("mask"), 0.12, 0.6), inner, outer)
    return n.finish(shade, 0.6, height=n.noise(n.attribute("local", vector=True), 40.0, 2.0), bump=0.0008, creases=0.4)


def flower(kit, colours, petals=6, turn=0.0):
    """A flower that faces up, with petals that dip in the middle. Returns its parts."""
    rows, around = kit.pick(2, 2, 1), petals * kit.pick(4, 2, 1)
    vertices, faces, mask = [(0, 0, -0.012)], [], [0.0]
    for row in range(1, rows + 1):
        share = row / rows
        for i in range(around):
            angle = 2 * math.pi * i / around
            lobe = abs(math.cos(petals * angle / 2)) ** 0.55 if kit.detail != "low" else 0.8
            r = share * 0.075 * (0.45 + 0.55 * lobe) if row == rows else share * 0.075 * (0.7 + 0.3 * lobe)
            vertices.append((r * math.cos(angle + turn), r * math.sin(angle + turn), -0.012 + 0.034 * math.sin(share * math.pi * 0.62) - 0.008 * (1 - lobe)))
            mask.append(share)
    for i in range(around):
        faces.append((0, 1 + i, 1 + (i + 1) % around))
    for row in range(rows - 1):
        a, b = 1 + row * around, 1 + (row + 1) * around
        for i in range(around):
            j = (i + 1) % around
            faces.append((a + i, b + i, b + j, a + j))
    data = kit.mesh(vertices, faces)
    if data.vertices[0].normal.z < 0:
        data.flip_normals()
    values = [mask[min(range(len(vertices)), key=lambda k: (Vector(vertices[k]) - v.co).length_squared)] for v in data.vertices]
    head = kit.add(data, petal(*colours), mask=values, at=(0, 0, 0), tint=0.5, density=1.4, template=True)
    middle = kit.add(kit.lathe([(0.017, -0.002), (0.013, 0.009), (0.0, 0.012)] if kit.detail == "high" else [(0.018, -0.002), (0.0, 0.012)], 10, sharp=80), plain("sunshine", 0.7), at=(0, 0, 0.004), tint=0.7, density=1.2, template=True)
    return [head, middle]


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(8)
    tub = stone("#dccfb8")
    profile = [(0.0, 0.0), (0.36, 0.0), (0.385, 0.02), (0.385, 0.075), (0.36, 0.095), (0.37, 0.13), (0.45, 0.26), (0.5, 0.42), (0.51, 0.5), (0.545, 0.51), (0.565, 0.53), (0.565, 0.59), (0.545, 0.61), (0.48, 0.61), (0.47, 0.55), (0.0, 0.55)]
    kit.add(kit.lathe(profile if kit.detail != "low" else [profile[k] for k in (0, 1, 5, 9, 11, 12, 13, 15)], 60, sharp=40), tub, tint=0.5)
    # A row of raised arches round the side.
    if kit.detail != "low":
        steps = kit.steps(12, 5)
        outline = [(0.075 * math.cos(math.pi * i / steps), 0.055 + 0.075 * math.sin(math.pi * i / steps)) for i in range(steps + 1)] + [(-0.052, -0.09), (0.052, -0.09)]
        panel = kit.add(kit.plate(outline, 0.03, 0.01, 2), tub, matrix=Matrix.Translation((0, -0.468, 0.33)) @ Matrix.Rotation(math.radians(17), 4, "X"), tint=0.75)
        kit.repeat(panel, [Matrix.Rotation(2 * math.pi * i / 12, 4, "Z") for i in range(1, 12)])

    centre, reach = Vector((0, 0, 0.55)), Vector((0.52, 0.52, 0.44))
    core = kit.ball((1.04, 1.04, 0.86), 40) if kit.detail == "low" else kit.blob([(centre + Vector((0, 0, 0.05)), (0.93, 0.93, 0.66))], 0.05, 3, kit.pick(800, 260, 90))
    kit.add(core, leaf_skin("deep leaf", "#4a8b38"), at=centre if kit.detail == "low" else (0, 0, 0), density=0.3, tint=0.4)

    # Leaves lie like tiles over the mound.
    masters = []
    for i, colours in enumerate((("#3b7a35", "#4f9139"), ("#4a8b38", "#62a33b"), ("#5d9f3b", "leaf"))):
        rows = 2
        vertices, faces, vein = [], [], []
        for row in range(rows + 1):
            share = row / rows
            half = 0.3 * math.sin(math.pi * min(1, share**0.8 * 0.95 + 0.05)) if row < rows else 0.0
            for side in (-1, 0, 1):
                vertices.append((share, side * half, 0.12 * math.sin(math.pi * share) - 0.18 * share**2 + abs(side) * half * 0.4))
                vein.append(1.0 if side == 0 else 0.0)
        for row in range(rows):
            for side in (0, 1):
                a = row * 3 + side
                faces.append((a, a + 3, a + 4, a + 1))
        data = kit.mesh(vertices, faces)
        if data.vertices[0].normal.z < 0:
            data.flip_normals()
        values = [vein[min(range(len(vertices)), key=lambda k: (Vector(vertices[k]) - v.co).length_squared)] for v in data.vertices]
        masters.append(kit.add(data, leaf_skin(*colours), mask=values, at=(5 * i, 0, -50), tint=0.5, density=0.5, shelter=0.3, template=True))
    for way in kit.on_surface(kit.pick(640, 190, 76), seed=3):
        if way.z < 0.02:
            continue
        point = centre + Vector((way.x * reach.x, way.y * reach.y, way.z * reach.z)) * shuffle.uniform(0.9, 1.0)
        down = Vector((shuffle.uniform(-0.6, 0.6), shuffle.uniform(-0.6, 0.6), -1))
        heading = (down - way * down.dot(way)).normalized()
        heading = (heading + way * shuffle.uniform(0.15, 0.6)).normalized()
        across = way.cross(heading).normalized()
        matrix = Matrix((heading, across, heading.cross(across))).transposed().to_4x4()
        pick = min(2, max(0, int(way.z * 2.2 + shuffle.uniform(0, 1))))
        size = kit.pick(0.14, 0.215, 0.27) * shuffle.uniform(0.8, 1.2)
        kit.repeat(masters[pick], [Matrix.Translation(point) @ matrix @ Matrix.Diagonal((size, size, size, 1)) @ Matrix.Translation((-5 * pick, 0, 50))])

    # The flowers stand just above the leaves.
    colours = [("#ffe28a", "barn red"), ("#fff3d8", "blossom"), ("#f7b733", "cream")]
    heads = []
    for i, pair in enumerate(colours):
        parts = flower(kit, pair, 6 if i != 1 else 5)
        for part in parts:
            part.matrix_world = Matrix.Translation((0, 0, -60 - 5 * i))
        heads.append(parts)
    placed = []
    for index, way in enumerate(kit.on_surface(kit.pick(150, 130, 44), seed=12)):
        if way.z < 0.08:
            continue
        spot = centre + Vector((way.x * reach.x, way.y * reach.y, way.z * reach.z)) * 1.07
        if any((spot - other).length < 0.118 for other in placed):
            continue
        placed.append(spot)
        facing = (way + Vector((0, 0, 0.45))).to_track_quat("Z", "Y").to_matrix().to_4x4()
        pick = index % 3
        size = shuffle.uniform(0.95, 1.25)
        for part in heads[pick]:
            kit.repeat(part, [Matrix.Translation(spot) @ facing @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z") @ Matrix.Diagonal((size, size, size, 1))])

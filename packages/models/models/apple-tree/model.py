"""An apple tree: a stout trunk, a rounded crown made of separate leaves, and red apples."""

import math
import random

from mathutils import Matrix, Vector

from kit import Kit, material

# The crown's clumps: where each is, and its radius.
CLUMPS = [
    ((0.0, 0.0, 3.05), 1.0),
    ((0.78, -0.28, 2.65), 0.72),
    ((-0.72, -0.38, 2.72), 0.74),
    ((0.12, 0.8, 2.7), 0.74),
    ((-0.05, -0.8, 2.55), 0.68),
    ((0.68, 0.55, 3.0), 0.66),
    ((-0.62, 0.5, 3.0), 0.7),
    ((0.35, -0.42, 3.35), 0.66),
    ((-0.3, -0.15, 3.42), 0.66),
]


@material
def bark(n):
    at = n.attribute("local", vector=True)
    ridges = n.noise(n.stretch(at, (1.3, 6.5, 6.5)), 2.4, 4.0, 0.8)
    plates = n.math("PINGPONG", n.math("MULTIPLY", ridges, 5.0), 1.0)
    shade = n.mix(n.smooth(plates, 0.1, 0.8), "#5d3a26", "#a06d45")
    moss = n.math("MULTIPLY", n.smooth(n.noise(at, 2.2, 3.0), 0.55, 0.7), 0.45)
    return n.finish(n.mix(moss, shade, "#8a9148"), 0.86, height=plates, bump=0.02, edges=0.3, creases=0.6)


@material
def foliage(n, dark, light):
    vein = n.attribute("mask")
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.3, 0.7), dark, light)
    shade = n.mix(n.smooth(vein, 0.78, 1.0, 0.0, 0.35), shade, "#d3e59a")
    return n.finish(shade, 0.5, height=vein, bump=0.004, creases=0)


@material
def inside(n):
    at = n.attribute("local", vector=True)
    spots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 9.0})
    return n.finish(n.mix(n.smooth(spots, 0.1, 0.6), "#5a9a40", "#417f36"), 0.85, creases=0)


@material
def apple_skin(n):
    at = n.attribute("local", vector=True)
    blush = n.smooth(n.noise(at, 5.0, 2.0), 0.4, 0.65)
    streaks = n.noise(n.stretch(at, (3.0, 3.0, 30.0)), 2.0, 2.0)
    shade = n.mix(blush, "#d3281f", "#e8542e")
    return n.finish(n.mix(n.smooth(streaks, 0.55, 0.8, 0.0, 0.35), shade, "#f7b75a"), 0.25, creases=0.3)


def leaf(kit):
    """A leaf 1 m long, pointing along +x and curling down, to be scaled."""
    rows = kit.pick(3, 3, 2)
    vertices, faces, mask = [], [], []
    for i in range(rows + 1):
        share = i / rows
        half = 0.3 * math.sin(math.pi * min(1, share**0.8 * 0.97 + 0.03)) if i < rows else 0.0
        z = 0.16 * math.sin(math.pi * share) - 0.2 * share**2
        for side in (-1, 0, 1):
            vertices.append((share, side * half, z + abs(side) * half * 0.35))
            mask.append(1.0 if side == 0 else 0.0)
    for i in range(rows):
        for side in (0, 1):
            a = i * 3 + side
            faces.append((a, a + 3, a + 4, a + 1))
    data = kit.modified(kit.mesh(vertices, faces), ("TRIANGULATE", {}))
    # Rounds the shading, so a clump of flat leaves still looks soft.
    if data.vertices[0].normal.z < 0:
        data.flip_normals()
    normals = [(v.normal * 0.5 + Vector((0, 0, 1))).normalized() for v in data.vertices]
    values = []
    for v in data.vertices:
        nearest = min(range(len(vertices)), key=lambda k: (Vector(vertices[k]) - v.co).length_squared)
        values.append(mask[nearest])
    data.shade_smooth()
    data.normals_split_custom_set_from_vertices(normals)
    return data, values


def crown(kit, shuffle, spots):
    core = kit.blob([(centre, radius * 1.72) for centre, radius in CLUMPS], 0.09, smooth=4, triangles=kit.pick(1400, 700, 260))
    kit.add(core, inside(), density=0.25, tint=0.5, shelter=0.3)

    colours = [("#2f6b33", "#417f38"), ("#3b7a35", "#4f9139"), ("#4a8b38", "#62a33b"), ("#5d9f3b", "#7ab644"), ("#77b341", "#97c950")]
    masters = []
    for i in range(10):
        data, mask = leaf(kit)
        masters.append(kit.add(data, foliage(*colours[i // 2]), mask=mask, tint=0.3 + 0.4 * (i % 2), at=(5 * i, 0, -50), shelter=0, density=0.6, grain=0, template=True))
    total = sum(radius**2 for _, radius in CLUMPS)
    wanted = kit.pick(5000, 1700, 620)
    size = kit.pick(0.265, 0.39, 0.52)
    for index, (centre, radius) in enumerate(CLUMPS):
        for way in kit.on_surface(round(wanted * radius**2 / total), seed=index):
            point = Vector(centre) + way * radius * shuffle.uniform(0.9, 1.04)
            buried = any((point - Vector(other)).length < r * 0.86 for k, (other, r) in enumerate(CLUMPS) if k != index)
            if buried:
                continue
            # Leaves lie like tiles: along the surface, hanging down, with their tips lifted.
            down = Vector((shuffle.uniform(-0.7, 0.7), shuffle.uniform(-0.7, 0.7), -1))
            along = (down - way * down.dot(way)).normalized()
            along = (along + way * shuffle.uniform(0.0, 0.45)).normalized()
            across = way.cross(along).normalized()
            up = along.cross(across)
            # No leaf may cut into an apple.
            if any((point + along * size * share - spot).length < 0.17 for spot in spots for share in (0, 0.35, 0.7, 1.0)):
                continue
            matrix = Matrix((along, across, up)).transposed().to_4x4()
            matrix = Matrix.Translation(point) @ matrix @ Matrix.Diagonal((*(size * shuffle.uniform(0.8, 1.2),) * 3, 1))
            light = (point.z - 2.0) / 2.1 * 0.6 + (way.z + 1) / 2 * 0.4 + shuffle.uniform(-0.16, 0.16)
            pick = max(0, min(9, int(light * 10)))
            kit.repeat(masters[pick], [matrix @ Matrix.Translation((-5 * pick, 0, 50))])


def apple_spots():
    spots = []
    for index, (centre, radius) in enumerate(CLUMPS):
        for way in Kit.on_surface(9, seed=40 + index):
            point = Vector(centre) + way * (radius + 0.05)
            clear = all((point - Vector(other)).length > r + 0.04 for k, (other, r) in enumerate(CLUMPS) if k != index)
            if clear and way.z < 0.62 and all((point - other).length > 0.42 for other in spots):
                spots.append(point)
    return spots


def apples(kit, shuffle, spots):
    profile = [(0.0, 0.055), (0.02, 0.06), (0.05, 0.082), (0.085, 0.078), (0.108, 0.045), (0.113, 0.0), (0.1, -0.05), (0.07, -0.088), (0.035, -0.095), (0.0, -0.082)]
    fruit = kit.add(kit.lathe(profile if kit.detail == "high" else profile[::3], 16, sharp=180), apple_skin(), tint=0.5, density=2.5, shelter=0.3)
    stalk = kit.add(kit.tube([(0, 0, 0.05), (0.004, 0, 0.09), (0.018, 0, 0.13)], [0.007, 0.009], segments=6, along=3), bark(), density=2, shelter=0)
    for index, point in enumerate(spots):
        matrix = Matrix.Translation(point) @ Matrix.Rotation(shuffle.uniform(0, 6.28), 4, "Z") @ Matrix.Rotation(shuffle.uniform(-0.35, 0.35), 4, "X")
        for part in (fruit, stalk):
            if index == 0:
                part.matrix_world = matrix
            else:
                kit.repeat(part, [matrix])


def trunk(kit):
    skin = bark()
    roots = lambda angle, share: 1 + (0.2 * math.cos(5 * angle + 0.6) + 0.07 * math.cos(3 * angle)) * max(0, 1 - share * 2.6) ** 1.6 + 0.045 * math.cos(7 * angle + 5 * share)
    kit.add(kit.tube([(0, 0, 0.0), (0.0, 0.0, 0.22), (0.05, -0.02, 0.85), (-0.03, 0.02, 1.6), (0.0, 0.0, 2.5)], [0.42, 0.285, 0.225, 0.2, 0.2, 0.16, 0.1], segments=40, along=26, ridges=roots), skin, grain=2, tint=0.5)
    wobble = lambda angle, share: 1 + 0.06 * math.cos(4 * angle + 3 * share)
    branches = [
        [(0.02, -0.02, 1.25), (0.32, -0.16, 1.72), (0.72, -0.3, 2.3)],
        [(0.0, 0.0, 1.4), (-0.34, -0.12, 1.85), (-0.7, -0.34, 2.4)],
        [(0.0, 0.02, 1.5), (0.08, 0.34, 1.95), (0.12, 0.72, 2.45)],
        [(0.0, -0.05, 1.6), (-0.02, -0.34, 1.98), (-0.04, -0.7, 2.35)],
    ]
    for path in branches:
        kit.add(kit.tube(path, [0.14, 0.1, 0.06], segments=16, along=10, ridges=wobble), skin, grain=2)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(5)
    trunk(kit)
    spots = apple_spots()
    crown(kit, shuffle, spots)
    apples(kit, shuffle, spots)

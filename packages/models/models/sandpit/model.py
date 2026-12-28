"""A round sandpit edged with logs, with a castle, a bucket, a spade and a rake."""

import math

from mathutils import Matrix, Vector

from kit import material, paint, plain, wood


@material
def sand(n):
    at = n.attribute("local", vector=True)
    drift = n.noise(at, 1.6, 3.0)
    grains = n.noise(at, 60.0, 2.0)
    shade = n.mix(n.smooth(drift, 0.35, 0.7), "#f0d08a", "#dcb266")
    shade = n.mix(n.smooth(grains, 0.6, 0.72, 0.0, 0.35), shade, "#c39850")
    height = n.math("ADD", n.math("MULTIPLY", drift, 0.7), n.math("MULTIPLY", grains, 0.3))
    return n.finish(shade, 0.95, height=height, bump=0.012, creases=0.4)


def build(kit):
    # The edge: upright logs of slightly different heights.
    count, middle = 30, 1.49
    kinds = []
    for i in range(count):
        a = 2 * math.pi * i / count
        high = 0.36 + 0.045 * math.sin(i * 2.4) + 0.02 * math.cos(i * 5.1)
        spot = Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((middle, 0, 0))
        if i < kit.pick(6, 4, 2):
            part = kit.add(kit.rod(0.158, 0.36, 20, 0.03), wood(("oak", "straw", "#a8703f")[i % 3]), matrix=spot @ Matrix.Translation((0, 0, high - 0.14)), tint=(i * 0.31) % 1, grain=2)
            kinds.append((part, (spot @ Matrix.Translation((0, 0, high - 0.14))).inverted()))
        else:
            part, back = kinds[(i * 7) % len(kinds)]
            kit.repeat(part, [spot @ Matrix.Translation((0, 0, high - 0.14)) @ Matrix.Rotation(i * 1.7, 4, "Z") @ back])
    # The sand rises in soft heaps.
    heaps = [(-0.35, 0.3, 0.7, 0.13), (0.75, -0.35, 0.5, 0.09), (0.2, 0.85, 0.45, 0.07), (-0.8, -0.6, 0.45, 0.06)]
    lift = lambda x, y: 0.2 + sum(h * math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r)) for a, b, r, h in heaps) + 0.012 * math.sin(x * 7 + y * 4)
    rings, around = kit.pick(16, 9, 4), kit.steps(64, 14)
    vertices, faces = [(0, 0, lift(0, 0))], []
    for ring in range(1, rings + 1):
        r = 1.44 * ring / rings
        vertices += [(r * math.cos(2 * math.pi * j / around), r * math.sin(2 * math.pi * j / around), lift(r * math.cos(2 * math.pi * j / around), r * math.sin(2 * math.pi * j / around))) for j in range(around)]
    faces += [(0, 1 + j, 1 + (j + 1) % around) for j in range(around)]
    for ring in range(rings - 1):
        a, b = 1 + ring * around, 1 + (ring + 1) * around
        faces += [(a + j, b + j, b + (j + 1) % around, a + (j + 1) % around) for j in range(around)]
    data = kit.mesh(vertices, faces)
    if data.polygons[0].normal.z < 0:
        data.flip_normals()
    kit.add(data, sand(), tint=0.55)
    # The castle: four towers and a taller one in the middle, all with battlements.
    def tower(x, y, r, high):
        z = lift(x, y) - 0.04
        kit.add(kit.lathe([(r * 1.12, 0.0), (r, high), (0.0, high)], 28, sharp=50), sand(), at=(x, y, z), tint=0.6)
        for i in range(kit.pick(6, 6, 4)):
            a = 2 * math.pi * i / kit.pick(6, 6, 4)
            kit.add(kit.box((r * 0.42, r * 0.36, 0.05), 0.012, 2), sand(), at=(x + r * 0.78 * math.cos(a), y + r * 0.78 * math.sin(a), z + high + 0.018), turn=(0, 0, math.degrees(a)), tint=0.6, density=0.8)
    for dx in (-0.25, 0.25):
        for dy in (-0.25, 0.25):
            tower(-0.35 + dx, 0.3 + dy, 0.105, 0.22)
    tower(-0.35, 0.3, 0.17, 0.3)
    kit.add(kit.tube([(-0.35, 0.3, 0.55), (-0.35, 0.3, 0.76)], [0.01, 0.01], segments=8, along=1), wood("straw"), tint=0.5)
    kit.add(kit.plate([(0, 0.66), (0.14, 0.7), (0, 0.745)], 0.012, 0.004, 1), paint("barn red", 0.4), at=(-0.35, 0.3, 0), tint=0.6)
    # A bucket with a handle, a spade stuck in the sand and a rake lying on it.
    spot = Vector((0.62, 0.35, lift(0.62, 0.35) - 0.02))
    kit.add(kit.lathe([(0.0, 0.04), (0.13, 0.04), (0.165, 0.29), (0.185, 0.3), (0.185, 0.27), (0.17, 0.26), (0.135, 0.0), (0.0, 0.0)], 32, sharp=50), paint("barn red", 0.3), at=spot, turn=(0, 8, 0), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.27), (0.08, 0.255), (0.155, 0.22)], 24), sand(), at=spot, turn=(0, 8, 0), tint=0.6)
    kit.add(kit.tube([(-0.17, 0, 0.28), (-0.12, 0.1, 0.36), (0, 0.15, 0.4), (0.12, 0.1, 0.36), (0.17, 0, 0.28)], [0.012, 0.012], segments=8, along=16), paint("cream", 0.35), matrix=Matrix.Translation(spot) @ Matrix.Rotation(math.radians(8), 4, "Y"), tint=0.6)
    lean = Matrix.Translation((0.35, -0.6, lift(0.35, -0.6))) @ Matrix.Rotation(math.radians(16), 4, "Y") @ Matrix.Rotation(math.radians(-10), 4, "X")
    kit.add(kit.box((0.2, 0.03, 0.22), 0.014, 3), paint("sky", 0.3), matrix=lean @ Matrix.Translation((0, 0, 0.03)), tint=0.6)
    kit.add(kit.tube([(0, 0, 0.12), (0, 0, 0.42)], [0.02, 0.02], segments=12, along=1), wood("straw"), matrix=lean, tint=0.5)
    kit.add(kit.box((0.14, 0.035, 0.035), 0.015, 3), paint("sky", 0.3), matrix=lean @ Matrix.Translation((0, 0, 0.43)), tint=0.6)
    rake = Matrix.Translation((-0.6, -0.72, lift(-0.6, -0.72) + 0.03)) @ Matrix.Rotation(math.radians(35), 4, "Z")
    kit.add(kit.tube([(-0.26, 0, 0.0), (0.2, 0, 0.03)], [0.02, 0.02], segments=12, along=1), wood("straw"), matrix=rake, tint=0.5)
    kit.add(kit.box((0.05, 0.26, 0.03), 0.012, 2), paint("leaf", 0.3), matrix=rake @ Matrix.Translation((0.21, 0, 0.03)), tint=0.6)
    for y in (-0.1, -0.035, 0.035, 0.1):
        kit.add(kit.box((0.025, 0.028, 0.08), 0.01, 1), paint("leaf", 0.3), matrix=rake @ Matrix.Translation((0.215, y, -0.02)), tint=0.6, density=0.7)

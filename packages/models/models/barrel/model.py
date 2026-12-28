"""An oak barrel with dark iron hoops and a bung in its lid."""

import math

from harbour import counted, planks
from kit import metal, wood


def build(kit):
    staves = 14
    bulge = lambda z: 0.4 + 0.085 * (1 - ((z - 0.6) / 0.6) ** 2)
    rows = kit.pick(12, 7, 5)
    around = kit.pick(4, 2, 1) * staves
    vertices, mask, faces = [], [], []
    # The staves. Each is a little flatter than the curve, and the mask counts them so that the seams line up.
    for i in range(rows + 1):
        z = 1.2 * i / rows
        for j in range(around + 1):
            share = (j / around * staves) % 1
            r = bulge(z) - (0.0 if kit.detail == "low" else 0.007 * (1 if min(share, 1 - share) < 0.01 else 0))
            a = 2 * math.pi * j / around
            vertices.append((r * math.cos(a), r * math.sin(a), z))
            mask.append(staves * j / around)
    for i in range(rows):
        for j in range(around):
            a = i * (around + 1) + j
            faces.append((a, a + 1, a + around + 2, a + around + 1))
    import bpy

    data = bpy.data.meshes.new("staves")
    data.from_pydata(vertices, [], faces)
    data.shade_smooth()
    data.normals_split_custom_set_from_vertices([(math.cos(2 * math.pi * (k % (around + 1)) / around), math.sin(2 * math.pi * (k % (around + 1)) / around), 0.28 * (vertices[k][2] - 0.6) / 0.6) for k in range(len(vertices))])
    kit.add(data, planks("#b8743c", seam=0.07), mask=mask, tint=0.5, grain=2)
    # The rims and the lids, which are set in.
    for z, way in ((1.2, 1), (0.0, -1)):
        ring = [(bulge(z), z), (bulge(z) - 0.006, z + way * 0.004), (0.35, z + way * 0.004), (0.345, z - way * 0.05)]
        kit.add(kit.lathe(ring, 48, sharp=50), wood("#b8743c"), tint=0.6, density=0.6)
        lid = kit.lathe([(0.0, z - way * 0.045), (0.36, z - way * 0.045)], 40)
        if lid.polygons[0].normal.z * way < 0:
            lid.flip_normals()
        kit.add(lid, planks("oak"), mask=counted(lid, lambda p: p.x / 0.115), tint=0.55, grain=1)
    iron = metal("#6d6670", 0.4, 0.5)
    for z in (0.09, 0.32, 0.88, 1.11):
        slope = lambda h: bulge(h) + 0.013
        band = [(bulge(z - 0.045) - 0.01, z - 0.045), (slope(z - 0.045), z - 0.04), (slope(z), z), (slope(z + 0.045), z + 0.04), (bulge(z + 0.045) - 0.01, z + 0.045)]
        kit.add(kit.lathe(band, 56, sharp=60), iron, tint=0.5)
    if kit.detail != "low":
        for i, z in enumerate((0.09, 0.32, 0.88, 1.11)):
            for x in (-0.03, 0.03):
                a = -math.pi / 2 + x / 0.45 + i * 0.5
                kit.add(kit.ball((0.034, 0.034, 0.034), 10), iron, at=((bulge(z) + 0.01) * math.cos(a), (bulge(z) + 0.01) * math.sin(a), z), tint=0.7)
        kit.add(kit.lathe([(0.0, 0.05), (0.045, 0.05), (0.055, 0.04), (0.06, 0.0), (0.0, 0.0)], 24, sharp=60), wood("dark oak"), at=(0.12, -0.1, 1.15), tint=0.6)

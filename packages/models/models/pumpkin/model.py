"""A round pumpkin with a woody stem, one leaf and a curling tendril."""

import math
import random

from mathutils import Vector

from kit import material

RIBS = 11
WIDTH = 0.585


@material
def rind(n):
    at = n.attribute("local", vector=True)
    crease = n.attribute("mask")
    streaks = n.noise(n.stretch(at, (1.1, 9.0, 9.0)), 2.0, 3.0, 0.3)
    skin = n.mix(n.smooth(streaks, 0.35, 0.72), "#ec7012", "#f98f27")
    skin = n.mix(n.smooth(crease, 0.35, 1.0, 0.0, 0.8), skin, "#c04a0c")
    dots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 26.0})
    skin = n.mix(n.smooth(dots, 0.2, 0.05, 0.0, 0.4), skin, "#ffbf66")
    height = n.math("ADD", n.math("MULTIPLY", streaks, 0.7), n.math("MULTIPLY", n.noise(at, 55.0, 2.0), 0.3))
    return n.finish(skin, n.smooth(streaks, 0.3, 0.7, 0.36, 0.5), height=height, bump=0.006, creases=0.5)


@material
def stalk(n):
    at = n.attribute("local", vector=True)
    fibres = n.noise(n.stretch(at, (1.0, 14.0, 14.0)), 3.0, 3.0)
    shade = n.mix(n.smooth(fibres, 0.3, 0.7), "#6d7a35", "#a3a052")
    shade = n.mix(n.smooth(n.attribute("mask"), 0.1, 0.95), shade, "#c9ad73")
    return n.finish(shade, 0.72, height=fibres, bump=0.006, edges=0.4, creases=0.5)


@material
def leaf_skin(n):
    at = n.attribute("local", vector=True)
    vein = n.attribute("mask")
    shade = n.mix(n.smooth(n.noise(at, 7.0, 3.0), 0.3, 0.7), "deep leaf", "leaf")
    shade = n.mix(n.smooth(vein, 0.72, 0.98, 0.0, 0.7), shade, "#b9d27a")
    return n.finish(shade, 0.55, height=vein, bump=0.004, creases=0.3)


def body(kit):
    shuffle = random.Random(4)
    widths = [shuffle.uniform(0.82, 1.18) for _ in range(RIBS)]
    turn = 2 * math.pi / sum(widths)
    starts = [sum(widths[:i]) * turn for i in range(RIBS)]
    bulge = [shuffle.uniform(0.985, 1.02) for _ in range(RIBS)]
    across, down = kit.pick(8, 5, 3), kit.pick(42, 22, 10)
    vertices, faces, creases = [], [], []
    around = RIBS * across
    for row in range(down + 1):
        angle = math.pi * row / down
        ring = math.sin(angle)
        for i in range(around):
            rib, share = i // across, (i % across) / across
            theta = starts[rib] + widths[rib] * turn * share
            crease = abs(2 * share - 1) ** 3.2
            neighbour = rib if share >= 0.5 else rib - 1
            meet = (bulge[neighbour] + bulge[(neighbour + 1) % RIBS]) / 2
            size = bulge[rib] + (meet - bulge[rib]) * abs(2 * share - 1)
            r = WIDTH * ring**0.86 * size * (1 - 0.115 * crease * min(1, ring * 1.6))
            z = 0.505 + 0.5 * math.cos(angle)
            z -= math.copysign(0.13 * math.exp(-((r / 0.2) ** 2)), math.cos(angle)) if row not in (0, down) else math.copysign(0.13, math.cos(angle))
            vertices.append((r * math.cos(theta), r * math.sin(theta), z))
            creases.append(crease)
    for row in range(down):
        for i in range(around):
            j = (i + 1) % around
            faces.append((row * around + i, (row + 1) * around + i, (row + 1) * around + j, row * around + j))
    # Closing each end onto one point keeps the shading there smooth.
    data = kit.mesh(vertices, faces)
    places = {tuple(round(c, 4) for c in v): c for v, c in zip(vertices, creases)}
    mask = [places.get(tuple(round(c, 4) for c in v.co), 0.5) for v in data.vertices]
    return data, mask


def leaf(kit):
    """A broad leaf with five soft points that curls down at its edge."""
    rings, around = kit.pick(5, 3, 2), kit.pick(60, 25, 10)
    vertices, faces, veins = [(0, 0, 0)], [], [1.0]
    for ring in range(1, rings + 1):
        share = ring / rings
        for i in range(around):
            theta = 2 * math.pi * i / around
            lobe = 0.5 + 0.5 * math.cos(5 * theta)
            notch = 0.42 * math.exp(-(((math.pi - abs(theta - math.pi)) / 0.32) ** 2))
            reach = 0.19 * (0.8 + 0.26 * lobe**1.5) * (1 - notch)
            r = reach * share
            z = 0.035 * math.sin(share * math.pi) - 0.075 * share**2.5 + 0.02 * share * math.cos(5 * theta) - 0.012 * share * math.cos(10 * theta)
            vertices.append((r * math.cos(theta), r * math.sin(theta), z))
            veins.append(max(0.0, 1 - abs(math.sin(2.5 * theta)) * share * 2.4) if lobe > 0.2 else 0.0)
    for i in range(around):
        faces.append((0, 1 + i, 1 + (i + 1) % around))
    for ring in range(rings - 1):
        for i in range(around):
            j = (i + 1) % around
            a, b = 1 + ring * around, 1 + (ring + 1) * around
            faces.append((a + i, b + i, b + j, a + j))
    data = kit.mesh(vertices, faces)
    solid = kit.modified(data, ("SOLIDIFY", {"thickness": 0.012, "offset": 0.0, "use_even_offset": False}))
    solid.shade_smooth()
    places = {}
    for v, vein in zip(vertices, veins):
        places[(round(v[0], 2), round(v[1], 2))] = max(vein, places.get((round(v[0], 2), round(v[1], 2)), 0))
    mask = [min(zip(vertices, veins), key=lambda pair: (Vector(pair[0]) - v.co).length_squared)[1] for v in solid.vertices]
    return solid, mask


def build(kit):
    data, mask = body(kit)
    kit.add(data, rind(), mask=mask, grain=2, tint=0.5)

    ridges = lambda angle, share: 1 + 0.16 * math.cos(6 * angle) * (1 - 0.3 * share)
    path = [(0, 0, 0.84), (0.0, 0.005, 0.95), (0.03, 0.01, 1.06), (0.115, 0.02, 1.165)]
    stem = kit.tube(path, [0.135, 0.078, 0.064, 0.062, 0.071], segments=36, along=14, ridges=ridges)
    cut = [1.0 if v.co.x > 0.092 and v.co.z > 1.11 else 0.0 for v in stem.vertices]
    kit.add(stem, stalk(), mask=cut, tint=0.5, grain=2)

    data, mask = leaf(kit)
    kit.add(data, leaf_skin(), mask=mask, at=(-0.19, -0.17, 1.035), turn=(16, -20, 222), density=1.6)
    kit.add(kit.tube([(0, 0, 0.93), (-0.05, -0.05, 1.0), (-0.12, -0.11, 1.04), (-0.19, -0.17, 1.035)], [0.017, 0.012, 0.011], segments=8, along=6), stalk())

    if kit.detail == "low":
        return
    curl = [(0.0, 0.04, 0.95)]
    for i in range(27):
        share = i / 26
        angle = -0.6 + share * 4.6 * math.pi
        r = 0.052 * (1 - 0.45 * share)
        curl.append((0.12 + 0.2 * share + r * math.cos(angle) * 0.5, 0.13 + 0.12 * share + r * math.sin(angle), 1.015 - 0.1 * share**2 + r * math.cos(angle)))
    kit.add(kit.tube(curl, [0.012, 0.01, 0.009, 0.005], segments=6, along=100), stalk(), density=0.6)

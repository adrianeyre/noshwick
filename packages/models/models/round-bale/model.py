"""A round bale, standing on its flat end. Levels lay it on its side to show its rolled layers."""

import math
import random

from mathutils import Vector

from kit import material, plain
from plants import straw, wisps

R, H = 1.17, 1.46


@material
def layers_of_straw(n):
    """The rolled layers at each end."""
    at = n.attribute("local", vector=True)
    turns = n.attribute("mask")
    warp = n.math("MULTIPLY", n.noise(at, 3.5, 2.0), 0.9)
    layers = n.math("PINGPONG", n.math("ADD", n.math("MULTIPLY", turns, 13.0), warp), 1.0)
    fine = n.noise(at, 24.0, 3.0, 1.2)
    height = n.math("ADD", n.math("MULTIPLY", layers, 0.7), n.math("MULTIPLY", fine, 0.3))
    shade = n.mix(n.smooth(height, 0.2, 0.65), n.darker("straw", 0.6), "straw")
    shade = n.mix(n.smooth(height, 0.6, 0.85, 0.0, 0.6), shade, "#f6dc94")
    return n.finish(shade, 0.86, height=height, bump=0.035, creases=0.4)


def end(kit, up):
    """A slightly domed end whose mask is the distance from the middle."""
    rings, around = kit.pick(20, 10, 4), kit.pick(64, 36, 20)
    vertices, faces = [(0, 0, 0.05)], []
    for i in range(1, rings + 1):
        share = i / rings
        for j in range(around):
            angle = 2 * math.pi * j / around
            vertices.append((share * (R - 0.055) * math.cos(angle), share * (R - 0.055) * math.sin(angle), 0.05 * (1 - share**2)))
    faces += [(0, 1 + j, 1 + (j + 1) % around) for j in range(around)]
    for i in range(rings - 1):
        a, b = 1 + i * around, 1 + (i + 1) * around
        faces += [(a + j, b + j, b + (j + 1) % around, a + (j + 1) % around) for j in range(around)]
    data = kit.mesh(vertices, faces)
    if data.vertices[0].normal.z < 0:
        data.flip_normals()
    values = [math.hypot(v.co.x, v.co.y) / R for v in data.vertices]
    kit.add(data, layers_of_straw(), mask=values, at=(0, 0, H - 0.02 if up else 0.03), turn=(0 if up else 180, 0, 0), tint=0.5, grain=0)


def build(kit):
    shuffle = random.Random(4)
    # The rolled outside, grooved where the net wrap is tight.
    outline = [(R - 0.075, H - 0.012), (R - 0.03, H - 0.022), (R - 0.006, H - 0.06)]
    for i in range(1, 12):
        z = H - 0.06 - (H - 0.12) * i / 12
        outline.append((R - (0.028 if i % 3 == 0 else -0.012), z))
    outline += [(r, H - z) for r, z in reversed(outline[:3])]
    around = kit.steps(72, 24)
    vertices, faces = [], []
    for r, z in outline:
        for j in range(around):
            angle = 2 * math.pi * j / around
            rough = 1 + 0.007 * math.sin(7 * angle + 9 * z) + 0.005 * math.sin(13 * angle - 5 * z)
            vertices.append((r * rough * math.cos(angle), r * rough * math.sin(angle), z))
    for i in range(len(outline) - 1):
        faces += [(i * around + j, i * around + (j + 1) % around, (i + 1) * around + (j + 1) % around, (i + 1) * around + j) for j in range(around)]
    kit.add(kit.mesh(vertices, faces), straw(along=(0.55, 0.55, 9.0)), tint=0.5, grain=0)
    end(kit, True)
    end(kit, False)
    for i in (3, 6, 9):
        z = H - 0.06 - (H - 0.12) * i / 12
        kit.add(kit.lathe([(R - 0.03, z - 0.024), (R - 0.006, z - 0.012), (R - 0.003, z), (R - 0.006, z + 0.012), (R - 0.03, z + 0.024)], 72, sharp=180), plain("cream", 0.7), density=0.4, tint=0.5)
    spots = []
    for _ in range(kit.pick(80, 30, 8)):
        angle, z = shuffle.uniform(0, 2 * math.pi), shuffle.uniform(0.1, H - 0.1)
        spots.append((Vector((R * math.cos(angle), R * math.sin(angle), z)), Vector((math.cos(angle), math.sin(angle), 0))))
    wisps(kit, shuffle, spots, 0.11, 0.007)

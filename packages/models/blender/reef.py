"""Coral, fish skin and swimming shapes that the Coral reef's models share."""

import math
import random

from mathutils import Vector

from kit import material, paint, plain
from shop import HERE, put, spot
from snow import nub
from stoneage import outline

PINK, ORANGE, SUN, VIOLET, TEAL, CREAM = "#ef7f93", "#f0803c", "#f4c23f", "#8f6fc0", "#3fa9a2", "#fdf1dc"


@material
def coral(n, colour, tip="#fff0dc", bump=0.03, scale=11.0):
    """Knobbly coral that is paler on its bumps."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="SMOOTH_F1", inputs={"Vector": at, "Scale": scale})
    clouds = n.noise(at, 1.8, 3.0)
    shade = n.mix(n.smooth(clouds, 0.36, 0.7, 0.0, 0.6), colour, n.darker(colour, 0.78))
    shade = n.mix(n.smooth(cells, 0.4, 0.08, 0.0, 0.55), shade, tip)
    return n.finish(shade, 0.75, height=n.math("SUBTRACT", 1.0, cells), bump=bump, edges=0.3, creases=0.5)


@material
def maze(n, colour, dark, scale=5.0):
    """The winding ridges of a brain coral."""
    at = n.attribute("local", vector=True)
    wave = n.noise(at, scale, 1.0, 1.1)
    ridge = n.math("PINGPONG", n.math("MULTIPLY", wave, 9.0), 1.0)
    shade = n.mix(n.smooth(ridge, 0.3, 0.65), dark, colour)
    return n.finish(shade, 0.7, height=n.smooth(ridge, 0.2, 0.7), bump=0.05, creases=0.5)


@material
def skin(n, back, belly, middle=0.5, soft=0.12, spots=None, scale=5.0, roughness=0.35):
    """Coloured above and pale below a height above the ground, with spots if there are any."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    at = n.attribute("local", vector=True)
    top = back
    if spots:
        cells = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": scale})
        top = n.mix(n.smooth(cells, 0.34, 0.26), back, spots)
    high = n.math("ADD", split.outputs[2], n.math("MULTIPLY", n.noise(at, 2.0, 2.0), 0.08))
    return n.finish(n.mix(n.smooth(high, middle - soft, middle + soft), belly, top), roughness, creases=0.3)


@material
def barred(n, colours, edges, axis=1, roughness=0.35):
    """Bands across a fish. `edges` are where each next colour starts, in metres along an axis of the model."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    shade = colours[0]
    for colour, edge in zip(colours[1:], edges):
        shade = n.mix(n.smooth(split.outputs[axis], edge - 0.008, edge + 0.008), shade, colour)
    return n.finish(shade, roughness, creases=0.3)


def fin(kit, base, points, look, thick=0.04, tint=0.55):
    """A soft fin, flat in x and z of its base."""
    return put(kit, base, kit.plate(outline(points, kit.pick(4, 2, 1)), thick, thick * 0.42, 2), look, tint=tint)


def big_eyes(kit, x, y, z, size=0.16, out=20):
    """Large, friendly eyes on both sides of a fish that looks along -y."""
    for s in (-1, 1):
        b = spot((s * x, y, z), (0, 0, s * (90 - out)))
        put(kit, b, nub(kit, (size, size * 0.6, size * 1.08), 20), plain("#fffaf0", 0.12), tint=0.6)
        put(kit, b, nub(kit, (size * 0.64, size * 0.36, size * 0.74), 18), plain("#2a1c1e", 0.08), (0, -size * 0.17, 0), tint=0.4)
        if kit.detail != "low":
            put(kit, b, nub(kit, (size * 0.2, size * 0.1, size * 0.22), 10), plain("#ffffff", 0.1), (-size * 0.1, -size * 0.335, size * 0.15), density=0.6)


def arm(kit, line, radii, segments, along):
    """A round arm. The lightest version is one straight stretch, with far fewer sides than `kit.tube` allows."""
    if kit.detail != "low":
        return kit.tube(line, radii, segments, along)
    start, end = Vector(line[0]), Vector(line[-1])
    way = (end - start).normalized()
    side = way.orthogonal().normalized()
    other = way.cross(side)
    vertices = [tuple(at + side * (r * math.cos(a)) + other * (r * math.sin(a))) for at, r in ((start, radii[0]), (end, radii[-1])) for a in (0, math.pi / 2, math.pi, 3 * math.pi / 2)]
    return kit.mesh(vertices, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(3, 2, 1, 0), (4, 5, 6, 7)])


def branches(kit, base, look, tall=1.6, spread=0.7, seed=1, radius=0.12, trunks=4, depth=2, tips=None):
    """Branching coral: thick arms that fork as they climb."""
    shuffle = random.Random(seed)
    if depth > 1 and kit.detail == "low":
        # Fewer forks, but as tall.
        depth, tall = depth - 1, tall * 1.3

    def grow(at, way, long, r, level):
        end = [a + w * long for a, w in zip(at, way)]
        middle = [(a + b) / 2 + shuffle.uniform(-0.06, 0.06) * long for a, b in zip(at, end)]
        put(kit, base, arm(kit, [at, middle, end], [r, r * 0.86, r * 0.72], kit.pick(12, 8, 4), kit.pick(5, 3, 1)), look, tint=0.5, density=0.8)
        if kit.detail != "low" or not level:
            put(kit, base, nub(kit, (r * 1.6, r * 1.6, r * 1.7), kit.pick(12, 9, 4)), tips or look, tuple(end), tint=0.75, density=0.7)
        if not level:
            return
        for s in (-1, 1):
            turn = shuffle.uniform(0.35, 0.7) * s
            up = way[2]
            x = way[0] * math.cos(turn * 1.5) - way[1] * math.sin(turn * 1.5) + shuffle.uniform(-0.25, 0.25)
            y = way[0] * math.sin(turn * 1.5) + way[1] * math.cos(turn * 1.5) + shuffle.uniform(-0.25, 0.25)
            size = math.sqrt(x * x + y * y + up * up) or 1
            grow(end, (x / size, y / size, up / size), long * shuffle.uniform(0.62, 0.84), r * 0.74, level - 1)

    for i in range(trunks):
        a = 2 * math.pi * i / trunks + shuffle.uniform(-0.3, 0.3)
        lean = spread * shuffle.uniform(0.7, 1.1)
        way = (math.cos(a) * lean, math.sin(a) * lean, 1.0)
        size = math.sqrt(sum(w * w for w in way))
        grow((math.cos(a) * radius, math.sin(a) * radius, 0.0), tuple(w / size for w in way), tall * 0.42, radius, depth)

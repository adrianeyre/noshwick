"""Sand, shells, cloth and rock that the Beach's models share, and shapes that the Coral reef uses as well."""

import math

from kit import material, paint, plain
from shop import HERE, put, spot
from snow import nub

SEA, CORAL, SUN, CREAM = "#3f8fc4", "#e8705a", "#f2bd3f", "#fdf4e2"


@material
def sand(n, colour="#ecce94", dark="#d6b073", grain=0.013):
    """Damp sand, patted by hand."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 2.2, 3.0, 0.4)
    grit = n.noise(at, 26.0, 1.0)
    shade = n.mix(n.smooth(clouds, 0.34, 0.68), colour, dark)
    shade = n.mix(n.smooth(grit, 0.58, 0.76, 0.0, 0.3), shade, "#f8e6bd")
    return n.finish(shade, 0.92, height=grit, bump=grain * 0.3, edges=0.35, creases=0.5)


@material
def chalk(n, colour="#f1ead9", dark="#d3c8b0", green="#8fae5c"):
    """Pale cliff rock in level beds, with grass where it is flat."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    warp = n.noise(at, 1.4, 3.0)
    beds = n.noise(n.add("ShaderNodeCombineXYZ", inputs={0: 0.0, 1: 0.0, 2: n.math("ADD", split.outputs[2], n.math("MULTIPLY", warp, 0.3))}), 3.4, 3.0)
    shade = n.mix(n.smooth(beds, 0.4, 0.62), colour, dark)
    up = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(up.inputs[0], n.add("ShaderNodeNewGeometry", output="Normal"))
    shade = n.mix(n.smooth(up.outputs[2], 0.62, 0.78), shade, green)
    return n.finish(shade, 0.9, height=beds, bump=0.03, edges=0.3, creases=0.5)


def slices(kit, base, profile, colours, count=8, segments=48, roughness=0.5, tint=0.55, sharp=60):
    """A turned shape, made of slices in turn, each with one colour. The colours meet cleanly at any detail."""
    each = max(1, round(segments / count))
    for i in range(count):
        vertices, faces = [], []
        for r, z in profile:
            for k in range(each + 1):
                a = 2 * math.pi * (i + k / each) / count
                vertices.append((r * math.cos(a), r * math.sin(a), z))
        for j in range(len(profile) - 1):
            for k in range(each):
                q = j * (each + 1) + k
                faces.append((q, q + 1, q + each + 2, q + each + 1))
        data = kit.mesh(vertices, faces)
        kit.clean(data)
        put(kit, base, data, paint(colours[i % len(colours)], roughness, edges=0), tint=tint)


def starfish(kit, base, size=0.5, colour=CORAL, dots=True):
    """A starfish that lies on its base, `size` from its middle to the tip of an arm."""
    points = kit.pick(12, 7, 3)
    vertices, faces = [(0, 0, 0.24 * size)], []
    n = points * 10
    ring = []
    for i in range(n):
        a = 2 * math.pi * i / n
        near = abs(((a * 5 / (2 * math.pi)) % 1) - 0.5) * 2
        r = size * (0.34 + 0.66 * near ** 2.2)
        ring.append((a, r))
    rows = kit.pick(5, 3, 2)
    for j in range(1, rows + 1):
        t = j / rows
        for a, r in ring:
            vertices.append((r * t * math.cos(a), r * t * math.sin(a), 0.24 * size * (1 - t ** 2.4) * (1 - 0.45 * t)))
    for i in range(n):
        faces.append((0, 1 + i, 1 + (i + 1) % n))
    for j in range(rows - 1):
        for i in range(n):
            q, w = 1 + j * n, 1 + (j + 1) * n
            faces.append((q + i, w + i, w + (i + 1) % n, q + (i + 1) % n))
    faces.append(tuple(1 + (rows - 1) * n + i for i in reversed(range(n))))
    put(kit, base, kit.mesh(vertices, faces), plain(colour, 0.75, 34.0, 0.012), tint=0.55)
    if dots and kit.detail != "low":
        for arm in range(5):
            for t in (0.22, 0.42, 0.62, 0.8):
                a = 2 * math.pi * arm / 5
                put(kit, base, nub(kit, (0.075 * size, 0.075 * size, 0.05 * size), 8), plain("#ffe3c2", 0.7), (t * size * math.cos(a), t * size * math.sin(a), 0.24 * size * (1 - t ** 2.4) * (1 - 0.45 * t) + 0.005), density=0.6)


def scallop(kit, base, size=0.5, colour="#f3a99a", second="#fbe3d3", thick=0.16):
    """A fan shell that lies on its base with its hinge at +y."""
    ribs, rows = kit.pick(9, 9, 7), kit.pick(9, 6, 3)
    per = kit.pick(4, 3, 2)
    n = ribs * per
    vertices, faces = [], []
    for j in range(rows + 1):
        t = j / rows
        for i in range(n + 1):
            a = math.radians(-64 + 128 * i / n)
            wave = 0.5 - 0.5 * math.cos(2 * math.pi * i / per)
            r = size * (0.04 + t * (1.24 + 0.05 * wave))
            dome = math.sin(math.pi * min(1, 0.1 + 0.78 * t)) * thick * 2 * size
            vertices.append((r * math.sin(a), 0.62 * size - r * math.cos(a), 0.012 + dome * math.cos(a * 0.75) * (0.82 + 0.18 * wave)))
    faces = [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(rows) for i in range(n)]
    shell = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.05 * size, "offset": 0}))
    put(kit, base, shell, paint(colour, 0.3, edges=0.9), tint=0.6)
    for s in (-1, 1):
        put(kit, base, kit.box((0.3 * size, 0.18 * size, 0.07 * size), 0.02 * size, 2), paint(second, 0.35), (s * 0.13 * size, 0.62 * size, 0.05 * size), (0, 0, s * -14), tint=0.6)

"""A crusty loaf, with four slashes across its top."""

import math

from kit import material


@material
def crust(n, dark="#a55e27", light="#dd9f52", flour="#f3dcae"):
    """Deep brown on top, paler towards the bottom, with a dusting of flour."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    baked = n.math("ADD", split.outputs[2], n.math("MULTIPLY", n.math("SUBTRACT", n.noise(at, 5.0, 3.0), 0.5), 0.3))
    shade = n.mix(n.smooth(baked, 0.08, 0.42), light, dark)
    dust = n.math("MULTIPLY", n.smooth(n.noise(at, 9.0, 4.0), 0.52, 0.72, 0.0, 0.55), n.smooth(split.outputs[2], 0.28, 0.46))
    return n.finish(n.mix(dust, shade, flour), 0.7, height=n.noise(at, 16.0, 4.0), bump=0.006, creases=0.4)


@material
def crumb(n):
    at = n.attribute("local", vector=True)
    holes = n.noise(at, 26.0, 2.0)
    return n.finish(n.mix(n.smooth(holes, 0.55, 0.72, 0.0, 0.5), "#f6dfae", "#dda65c"), 0.8, height=holes, bump=0.006, creases=0.3)


def build(kit):
    # Rings along the loaf: a tin-shaped foot under a crown that swells over it.
    along, around = kit.pick(26, 16, 9), kit.pick(40, 26, 14)
    vertices, faces = [], []
    for i in range(along + 1):
        share = 2 * i / along - 1
        x = 0.42 * math.copysign(1 - (1 - abs(share)) ** 1.5, share)
        full = max(0.0, 1 - abs(x / 0.425) ** 4) ** 0.5
        for j in range(around):
            angle = 2 * math.pi * j / around
            c, s = math.cos(angle), math.sin(angle)
            wide = 0.235 if s > -0.1 else 0.2
            y = wide * math.copysign(abs(c) ** (0.75 if s > 0 else 0.42), c)
            z = 0.245 + (0.25 * abs(s) ** 0.85 if s > 0 else -0.243 * abs(s) ** 0.42)
            vertices.append((x, y * (0.3 + 0.7 * full), 0.24 + (z - 0.24) * (0.25 + 0.75 * full)))
    for i in range(along):
        faces += [(i * around + j, i * around + (j + 1) % around, (i + 1) * around + (j + 1) % around, (i + 1) * around + j) for j in range(around)]
    faces += [tuple(range(around)), tuple(range(len(vertices) - 1, len(vertices) - around - 1, -1))]
    kit.add(kit.triangulated(kit.mesh(vertices, faces)), crust(), tint=0.5, grain=0)
    # Where the crust has split open, with a raised edge of darker crust.
    for x in (-0.255, -0.085, 0.085, 0.255):
        low = 0.02 if abs(x) > 0.2 else 0.0
        kit.add(kit.ball((0.1, 0.31, 0.09), 26), crumb(), at=(x, 0, 0.452 - low), turn=(0, 0, 24), tint=0.6)
        kit.add(kit.tube([(x - 0.115, -0.125, 0.425 - low), (x - 0.06, 0.0, 0.482 - low), (x + 0.015, 0.14, 0.425 - low)], [0.008, 0.02, 0.008], segments=10, along=12), crust(), tint=0.3)

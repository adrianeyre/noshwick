"""A round, striped watermelon."""

import math

from kit import material, plain


@material
def rind(n):
    """Dark stripes with ragged edges that run from the stalk to the foot."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    at = n.add("ShaderNodeNewGeometry", output="Position")
    n.set(split.inputs[0], at)
    x, y, z = split.outputs
    ragged = n.math("MULTIPLY", n.math("SUBTRACT", n.noise(at, 9.0, 3.0), 0.5), 0.9)
    angle = n.math("ADD", n.math("MULTIPLY", n.math("ARCTAN2", y, x), 11 / math.pi / 2 * 2), ragged)
    band = n.math("PINGPONG", n.math("ADD", angle, 40.0), 1.0)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.3, 0.7), "#8cbf4d", "#a6d062")
    shade = n.mix(n.smooth(band, 0.42, 0.6), shade, "#2f6b34")
    # The pale patch on which it lay in the field.
    shade = n.mix(n.smooth(z, 0.09, 0.0, 0.0, 0.8), shade, "#e9d98c")
    return n.finish(shade, 0.26, height=n.noise(at, 14.0, 2.0), bump=0.0012, creases=0.3)


def build(kit):
    count, rings = kit.pick(80, 48, 28), kit.pick(40, 24, 14)
    vertices, faces = [], []
    for ring in range(rings + 1):
        up = math.pi * ring / rings
        for i in range(count):
            angle = 2 * math.pi * i / count
            # Very faint ribs, and a dent at the stalk.
            radius = 0.398 * (1 + 0.007 * math.cos(11 * angle) * math.sin(up))
            dent = 0.03 * math.exp(-((up / 0.2) ** 2))
            vertices.append((radius * math.sin(up) * math.cos(angle), radius * math.sin(up) * math.sin(angle), 0.4 + radius * math.cos(up) - dent))
    for ring in range(rings):
        faces += [(ring * count + i, ring * count + (i + 1) % count, (ring + 1) * count + (i + 1) % count, (ring + 1) * count + i) for i in range(count)]
    kit.add(kit.clean(kit.mesh(vertices, faces)), rind(), tint=0.5)
    kit.add(kit.tube([(0, 0, 0.75), (0.005, 0, 0.79), (0.035, 0.01, 0.825), (0.08, 0.02, 0.825)], [0.034, 0.021, 0.018, 0.022], segments=14, along=12), plain("#8a7a3f", 0.8, 40.0, 0.003), tint=0.5)

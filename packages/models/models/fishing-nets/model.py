"""A heap of green fishing net, with orange floats strung along its rope."""

import math

from harbour import float_ball, rope
from kit import material
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree


@material
def netting(n, colour="#3f9a86"):
    """Diamond mesh over soft folds."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    x, y, z = split.outputs
    # The threads cross as they run down from the top.
    around = n.math("MULTIPLY", n.math("ARCTAN2", y, x), 26 / (2 * math.pi))
    out = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", n.math("MULTIPLY", y, y), 1.6)))
    down = n.math("MULTIPLY", n.math("ADD", n.math("SUBTRACT", out, z), n.math("MULTIPLY", n.noise(at, 1.6, 1.0), 0.25)), 5.5)
    a = n.math("PINGPONG", n.math("ADD", n.math("ADD", around, down), 100.0), 0.5)
    b = n.math("PINGPONG", n.math("ADD", n.math("SUBTRACT", around, down), 100.0), 0.5)
    thread = n.smooth(n.math("MINIMUM", a, b), 0.07, 0.13, 1.0, 0.0)
    shade = n.mix(thread, n.darker(colour, 0.6), colour)
    return n.finish(shade, 0.8, height=thread, bump=0.014, creases=0.5)


def build(kit):
    balls = [((0, 0, 0.3), (1.9, 1.5, 0.72)), ((-0.32, 0.08, 0.5), (1.1, 1.0, 0.74)), ((0.42, -0.1, 0.42), (0.95, 0.95, 0.66)), ((-0.68, -0.32, 0.2), (0.7, 0.66, 0.42)), ((0.66, 0.36, 0.22), (0.7, 0.6, 0.46)), ((0.0, 0.5, 0.22), (0.9, 0.6, 0.5)), ((-0.1, -0.5, 0.2), (0.9, 0.55, 0.42))]
    # Folds that run down the heap.
    for i in range(22):
        a = 2 * math.pi * i / 22 + 0.2 * math.sin(i * 3.1)
        r = 0.62 + 0.05 * math.sin(i * 2.3)
        balls.append(((r * math.cos(a) * 1.18, r * math.sin(a) * 0.92, 0.27), (0.26, 0.24, 0.66)))
    heap = kit.blob([((x, y, z), size) for (x, y, z), size in balls], 0.034, 4, kit.pick(9000, 3200, 800))
    for v in heap.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(heap, netting(), tint=0.5)
    tree = BVHTree.FromPolygons([v.co for v in heap.vertices], [tuple(p.vertices) for p in heap.polygons])
    top = lambda x, y, lift: tree.ray_cast(Vector((x, y, 5)), Vector((0, 0, -1)))[0] + Vector((0, 0, lift))
    # The head rope winds over the heap, with a float at every bend.
    line = [(-0.86, -0.18), (-0.6, -0.42), (-0.28, -0.36), (0.02, -0.5), (0.36, -0.42), (0.62, -0.2), (0.52, 0.08), (0.22, 0.12), (-0.08, -0.02), (-0.38, 0.0), (-0.56, 0.24), (-0.3, 0.46), (0.06, 0.42), (0.4, 0.44), (0.72, 0.36)]
    rope(kit, [top(x, y, 0.02) for x, y in line], 0.032, along=70, around=9, tint=0.6)
    for i, (x, y) in enumerate(line):
        if i % 2 == 1 or i in (0, 14):
            float_ball(kit, Matrix.Translation(top(x, y, 0.075)) @ Matrix.Rotation(i * 1.3, 4, "Z") @ Matrix.Rotation(0.5, 4, "X"), 0.225, "pumpkin" if i % 4 else "sunshine")

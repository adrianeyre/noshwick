"""Parts that creatures share, so that they look like one family."""

import math

from mathutils import Vector

from kit import material, paint


def eyes(kit, spots, size=1.0):
    """Large, bright eyes like the sheep's. spots are (centre, the way it looks)."""
    for centre, way in spots:
        at, out = Vector(centre), Vector(way).normalized()
        turn = (0, 0, math.degrees(math.atan2(out.x, -out.y)))
        side = Vector((math.cos(math.radians(turn[2])), math.sin(math.radians(turn[2])), 0))
        parts = [
            ((0.088, 0.062, 0.102), 22, "#fffaf0", 0.12, Vector()),
            ((0.06, 0.03, 0.074), 20, "#2a1c1e", 0.08, out * 0.0185),
            ((0.019, 0.007, 0.022), 12, "#ffffff", 0.1, out * 0.0305 - side * 0.012 + Vector((0, 0, 0.016))),
        ]
        # The glint is too small to see from far away.
        for ball, segments, colour, roughness, offset in parts[: kit.pick(3, 3, 2)]:
            shape = kit.ball([side * size for side in ball], segments if size > 0.8 else round(segments * 0.75))
            kit.add(shape, paint(colour, roughness=roughness, edges=0), at=at + offset * size, turn=turn, density=2.5, shelter=0.2, tint=0.5)


@material
def coat(n, colour, patches=None, seed=0.0, roughness=0.72):
    """Short hair, with large patches of a second colour if there is one."""
    at = n.attribute("local", vector=True)
    hair = n.noise(n.stretch(at, (6.0, 40.0, 40.0)), 3.0, 2.0)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.35, 0.7, 0.0, 0.2), colour, n.darker(colour, 0.78))
    if patches:
        moved = n.add("ShaderNodeVectorMath", operation="ADD", inputs={0: at, 1: (seed, seed * 0.7, seed * 1.3)})
        shade = n.mix(n.smooth(n.noise(moved, 1.55, 1.5, 0.5), 0.535, 0.555), shade, patches)
    return n.finish(shade, roughness, height=hair, bump=0.0015, creases=0.5)


@material
def plumage(n, colour, tip, scale=17.0):
    """Rows of small, soft feathers, a little lighter at their tips."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="SMOOTH_F1", inputs={"Vector": n.stretch(at, (0.55, 1.0, 1.0)), "Scale": scale})
    shade = n.mix(n.smooth(n.noise(at, 3.5, 2.0), 0.35, 0.7, 0.0, 0.4), colour, n.darker(colour, 0.78))
    shade = n.mix(n.smooth(cells, 0.28, 0.6, 0.0, 0.45), shade, tip)
    return n.finish(shade, 0.8, height=n.math("SUBTRACT", 1.0, cells), bump=0.008, creases=0.5)


def feather(kit, length, width, thick=0.022):
    """A rounded feather that lies along +x from the origin, to fan out in tails and wings."""
    shape = kit.ball((length, width, thick), 18)
    for vertex in shape.vertices:
        share = vertex.co.x / length + 0.5
        vertex.co.x += length / 2
        vertex.co.y *= 0.55 + 0.6 * share
    return shape


def leg(kit, points, radii, skin, hoof, size, split=False):
    """A sturdy leg that ends in a hoof. size is the hoof's radius."""
    kit.add(kit.tube(points, radii, segments=18, along=8), skin, tint=0.5, grain=2)
    x, y, _ = points[-1]
    outline = [(0.0, 0.0), (0.95, 0.0), (1.03, 0.12), (0.98, 0.6), (0.82, 1.15), (0.6, 1.25), (0.0, 1.25)]
    kit.add(kit.lathe([(r * size, z * size) for r, z in outline], 20, sharp=60), hoof, at=(x, y, 0), scale=(1, 1.12, 1), tint=0.4)
    if split and kit.detail != "low":
        kit.add(kit.box((size * 0.14, size * 0.5, size * 0.95), size * 0.05, 1), paint("#241a1c", 0.8, edges=0), at=(x, y - size * 0.93, size * 0.46), density=0.6)

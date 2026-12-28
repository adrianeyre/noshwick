"""Rock, hide, bone and cave paint that the Stone Age camp's models share.

The animals in the paintings are drawn from the side with simple curves, as those in real caves are, and with the colours
that people had: red and yellow ochre, white chalk and charcoal."""

import math

import bmesh
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

from kit import material, paint, plain
from shop import HERE, put, spot
from snow import nub

RED, YELLOW, CHALK, CHARCOAL = "#b2502f", "#dba244", "#f0e4cf", "#493a3a"


@material
def rock(n, colour="#a9a39d", dark="#827d7e", moss="#93a659", mossy=0.35):
    """Weathered stone with patches of lichen."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 1.5, 4.0, 0.5)
    grit = n.noise(at, 24.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.34, 0.66), colour, dark)
    shade = n.mix(n.smooth(grit, 0.58, 0.74, 0.0, 0.3), shade, "#d3ccc1")
    shade = n.mix(n.smooth(n.noise(at, 2.3, 4.0), 0.55, 0.64, 0.0, mossy), shade, moss)
    height = n.math("ADD", n.math("MULTIPLY", clouds, 0.7), n.math("MULTIPLY", grit, 0.25))
    return n.finish(shade, 0.88, height=height, bump=0.02, edges=0.5, creases=0.5)


@material
def hide(n, colour="#c08a57", dark="#8f5f3c"):
    """Soft leather with darker patches towards its edges."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 1.8, 3.0, 0.6)
    fine = n.noise(at, 14.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.36, 0.66), colour, dark)
    return n.finish(shade, 0.85, height=fine, bump=0.006, edges=0.5, creases=0.5)


@material
def shaggy(n, colour="#8a5a3c", light="#b07c52", long=5.0):
    """Long hair that hangs down."""
    at = n.attribute("local", vector=True)
    locks = n.noise(n.stretch(at, (7.0, 7.0, 1.1)), long * 0.6, 2.0, 0.5)
    fine = n.noise(n.stretch(at, (30.0, 30.0, 3.0)), 2.2, 2.0)
    shade = n.mix(n.smooth(locks, 0.36, 0.64), colour, light)
    shade = n.mix(n.smooth(fine, 0.5, 0.7, 0.0, 0.14), shade, n.darker(colour, 0.7))
    return n.finish(shade, 0.85, height=locks, bump=0.022, creases=0.6)


def bone():
    return paint("#efe3c8", 0.55, edges=0.4)


def pole(kit, start, end, radius=0.045, look=None):
    """A stripped branch, a little thinner at its end."""
    mid = tuple((a + b) / 2 + d for a, b, d in zip(start, end, (radius * 0.5, radius * 0.4, 0)))
    put(kit, HERE, kit.tube([start, mid, end], [radius, radius * 0.92, radius * 0.75], kit.pick(12, 9, 6), kit.pick(6, 4, 2)), look or plain("#9a6b43", 0.8, 30.0, 0.004), tint=0.5)


def lashing(kit, at, radius=0.075, turn=(0, 0, 0)):
    """Cord wound round a joint."""
    b = spot(at, turn)
    if kit.detail == "low":
        put(kit, b, nub(kit, (radius * 2.2, radius * 2.2, radius * 1.8), 8), plain("#d9b983", 0.9), density=0.6)
        return
    for z in (-0.35, 0, 0.35):
        put(kit, b @ spot((0, 0, z * radius * 1.6)), kit.lathe([(radius * 0.7, -radius * 0.3), (radius, -radius * 0.18), (radius, radius * 0.18), (radius * 0.7, radius * 0.3)], 16), plain("#d9b983", 0.9), density=0.6)


def outline(points, per=4):
    """A closed smooth curve through a few points."""
    n, out = len(points), []
    for i in range(n):
        p0, p1, p2, p3 = (points[(i + k) % n] for k in (-1, 0, 1, 2))
        for s in range(per):
            t = s / per
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    return out


# Drawn 1 wide and facing left, from the feet up.
BULL = [(-0.5, 0.47), (-0.44, 0.36), (-0.33, 0.36), (-0.27, 0.27), (-0.26, 0.02), (-0.2, 0.02), (-0.17, 0.24), (0.14, 0.25), (0.24, 0.2), (0.25, 0.02), (0.31, 0.02), (0.36, 0.3), (0.38, 0.46), (0.22, 0.52), (-0.02, 0.52), (-0.18, 0.62), (-0.3, 0.6), (-0.37, 0.54)]
DEER = [(-0.42, 0.62), (-0.35, 0.53), (-0.27, 0.54), (-0.21, 0.38), (-0.19, 0.24), (-0.18, 0.0), (-0.14, 0.0), (-0.1, 0.25), (0.12, 0.27), (0.17, 0.2), (0.17, 0.0), (0.21, 0.0), (0.25, 0.24), (0.27, 0.42), (0.1, 0.45), (-0.1, 0.46), (-0.2, 0.58), (-0.28, 0.69), (-0.35, 0.7)]

# A right hand, from its wrist round its thumb and fingers.
HAND = [(-0.16, 0.0), (0.16, 0.0), (0.26, 0.17), (0.47, 0.34), (0.43, 0.44), (0.24, 0.36), (0.23, 0.5), (0.33, 0.8), (0.23, 0.85), (0.12, 0.54), (0.09, 0.94), (-0.02, 0.95), (-0.03, 0.55), (-0.11, 0.9), (-0.21, 0.87), (-0.14, 0.5), (-0.28, 0.74), (-0.36, 0.68), (-0.24, 0.38), (-0.25, 0.18)]


def painting(kit, base, kind, wide=0.8, colour=RED, flip=False):
    """An animal or a hand painted on a wall that faces -y. The base is at its feet."""
    look, way = paint(colour, 0.85, edges=0), -1 if flip else 1

    def cut(points, per=3, thick=0.02):
        points = outline(points, kit.pick(per, max(1, per - 1), 1))
        if way < 0:
            points = [(-x, z) for x, z in reversed(points)]
        put(kit, base, kit.plate(points, thick, 0.004, 1), look, tint=0.5, density=0.8)

    s = wide
    if kind == "hand":
        cut([(x * s, z * s) for x, z in HAND])
        return
    if kind == "sun":
        put(kit, base @ spot((0, 0, 0.5 * s), (90, 0, 0)), kit.rod(0.22 * s, 0.02, 20, 0), look, density=0.8)
        for i in range(kit.pick(9, 9, 6)):
            a = 360 / kit.pick(9, 9, 6) * i
            put(kit, base @ spot((0, 0, 0.5 * s), (0, a, 0)), kit.box((0.05 * s, 0.02, 0.16 * s), 0.006, 1), look, (0, 0, 0.36 * s), density=0.8)
        return
    cut([(x * s, z * s) for x, z in (BULL if kind == "bull" else DEER)])
    if kind == "bull":
        cut([(-0.36 * s, 0.56 * s), (-0.42 * s, 0.7 * s), (-0.4 * s, 0.82 * s), (-0.46 * s, 0.7 * s)], 2)
        cut([(-0.31 * s, 0.6 * s), (-0.33 * s, 0.74 * s), (-0.27 * s, 0.84 * s), (-0.37 * s, 0.74 * s)], 2)
    else:
        for x, z, lean, high in ((-0.26, 0.8, 26, 0.3), (-0.38, 0.82, -12, 0.28), (-0.15, 0.82, 64, 0.14), (-0.44, 0.88, -56, 0.12), (-0.28, 0.9, -20, 0.14)):
            put(kit, base @ spot((way * x * s, 0, z * s), (0, way * lean, 0)), kit.box((0.035 * s, 0.02, high * s), 0.006, 1), look, density=0.8)


def on_stone(kit, stone, first, step=0.12, lift=0.01):
    """Lays flat paintings, which are the parts from `first` on, onto a stone that has been drawn in place."""
    tree = BVHTree.FromPolygons([v.co.copy() for v in stone.vertices], [tuple(p.vertices) for p in stone.polygons])
    for part in kit.masters[first:]:
        bm = bmesh.new()
        bm.from_mesh(part.data)
        middle = sum(v.co.y for v in bm.verts) / len(bm.verts)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > middle], context="VERTS")
        for _ in range(4):
            long = [e for e in bm.edges if e.calc_length() > step]
            if not long:
                break
            bmesh.ops.subdivide_edges(bm, edges=long, cuts=1)
            bmesh.ops.triangulate(bm, faces=bm.faces)
        beside = []
        for v in bm.verts:
            hit = tree.ray_cast(Vector((v.co.x, -9, v.co.z)), Vector((0, 1, 0)))[0]
            if hit:
                v.co.y = hit.y - lift
            else:
                beside.append(v)
        # What reaches past the edge would hang in the air.
        bmesh.ops.delete(bm, geom=beside, context="VERTS")
        bm.to_mesh(part.data)
        bm.free()


def paint_on(kit, shape, base, foot, kind, wide, colour, step, lift=0.01):
    """Lays one painting onto a shape that has been drawn in place, from where `base` faces it. The painting's feet are `foot` above the base."""
    first = len(kit.masters)
    painting(kit, spot((0, 0, foot)), kind, wide, colour)
    still = shape.copy()
    still.transform(base.inverted())
    on_stone(kit, still, first, step, lift)
    for part in kit.masters[first:]:
        part.data.transform(base)


def stone_shape(kit, size, seed, segments=(72, 44, 20), front=0.75, bulge=0.17, painted=(0,)):
    """A worn boulder that stands on z = 0 and fills `size`. It is smoother on the sides that are `painted`, in degrees from its front."""
    w, d, h = size
    shape = kit.ball(size, kit.pick(*segments))
    for v in shape.vertices:
        way = Vector((v.co.x / w, v.co.y / d, v.co.z / h)) * 2
        bump = noise.noise(way * 1.15 + Vector((seed, 2, 7))) * bulge + noise.noise(way * 2.6 + Vector((seed, 9, 1))) * bulge * 0.35
        facing = max(way.x * math.sin(math.radians(a)) - way.y * math.cos(math.radians(a)) for a in painted)
        v.co *= 0.95 + bump * (1 - front * max(0, facing))
        v.co.z = max(v.co.z, -h * 0.41)
    low = [min(v.co[i] for v in shape.vertices) for i in range(3)]
    high = [max(v.co[i] for v in shape.vertices) for i in range(3)]
    for v in shape.vertices:
        v.co = Vector([(v.co[i] - (low[i] + high[i]) / 2) * size[i] / (high[i] - low[i]) for i in range(3)]) + Vector((0, 0, h / 2))
    return shape


def boulder(kit, size, seed, look, kind, wide, foot, colour):
    """A boulder with the same painting on three sides. They look up a little, so that one can always be seen from the game's camera."""
    sides = (0, 120, 240)
    shape = stone_shape(kit, size, seed, painted=sides)
    put(kit, HERE, shape, look, tint=0.5)
    middle = size[2] / 2
    for side in sides:
        base = spot((0, 0, middle), (0, 0, side)) @ spot((0, 0, 0), (-32, 0, 0)) @ spot((0, 0, -middle))
        paint_on(kit, shape, base, foot, kind, wide, colour, kit.pick(0.08, 0.1, 0.12), kit.pick(0.01, 0.014, 0.03))

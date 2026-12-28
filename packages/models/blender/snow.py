"""Snow, ice, fur and faces that the Arctic's models share."""

import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from creatures import eyes
from kit import material, paint, plain
from shop import put


@material
def snow(n, shade="#cfe2ef"):
    """Packed snow: soft hollows with a blue shade, and a fine grain."""
    at = n.attribute("local", vector=True)
    drifts = n.noise(at, 1.8, 3.0, 0.3)
    grain = n.noise(at, 52.0, 2.0)
    colour = n.mix(n.smooth(drifts, 0.34, 0.62, 0.0, 0.75), "#fbfdfd", shade)
    height = n.math("ADD", drifts, n.math("MULTIPLY", grain, 0.12))
    return n.finish(colour, 0.78, height=height, bump=0.02, creases=0.45)


@material
def ice(n, colour="#8fd0e6", light="#e4f6fa", deep="#5aa9cc", roughness=0.16):
    """Clear blue ice, paler where it is thin, with a few white cracks inside."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 1.3, 3.0, 0.8)
    # A few long cracks, bent and broken off, so that they never look like tiles.
    warp = n.add("ShaderNodeTexNoise", output="Color", inputs={"Vector": at, "Scale": 1.1, "Detail": 3.0})
    moved = n.add("ShaderNodeVectorMath", operation="MULTIPLY_ADD", inputs={0: warp, 1: (0.9, 0.9, 0.9), 2: n.stretch(at, (0.45, 1.0, 1.0))})
    veins = n.add("ShaderNodeTexVoronoi", output="Distance", feature="DISTANCE_TO_EDGE", inputs={"Vector": moved, "Scale": 1.0, "Randomness": 1.0})
    kept = n.smooth(n.noise(at, 0.9, 2.0), 0.46, 0.6)
    shade = n.mix(n.smooth(clouds, 0.3, 0.52), deep, colour)
    shade = n.mix(n.smooth(clouds, 0.52, 0.72, 0.0, 0.8), shade, light)
    shade = n.mix(n.math("MULTIPLY", n.smooth(veins, 0.028, 0.0, 0.0, 0.6), kept), shade, "#ffffff")
    return n.finish(shade, roughness, height=clouds, bump=0.02, edges=0.6, creases=0.3, edge_width=0.03)


@material
def pelt(n, colour, under=None, split=0.0, soft=0.12, roughness=0.8):
    """Fur that may turn paler below a height, in metres above the ground."""
    at = n.attribute("local", vector=True)
    hair = n.noise(n.stretch(at, (5.0, 34.0, 34.0)), 2.6, 2.0)
    shade = n.mix(n.smooth(n.noise(at, 2.6, 2.0), 0.35, 0.7, 0.0, 0.22), colour, n.darker(colour, 0.76))
    if under:
        parts = n.tree.nodes.new("ShaderNodeSeparateXYZ")
        n.set(parts.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
        height = n.math("ADD", parts.outputs[2], n.math("MULTIPLY", n.math("SUBTRACT", hair, 0.5), 0.12))
        shade = n.mix(n.smooth(height, split + soft, split - soft), shade, under)
    return n.finish(shade, roughness, height=hair, bump=0.004, creases=0.5)


@material
def spotted(n, colour, under, split=0.3, spots="#7f808f"):
    """A seal's short sleek coat: dark spots above, plain and pale below."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", inputs={"Vector": at, "Scale": 6.5})
    shade = n.mix(n.smooth(cells, 0.3, 0.2, 0.0, 0.75), colour, spots)
    parts = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(parts.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    shade = n.mix(n.smooth(parts.outputs[2], split + 0.1, split - 0.1), shade, under)
    return n.finish(shade, 0.5, height=n.noise(at, 40.0, 2.0), bump=0.0012, creases=0.45)


def nub(kit, size, segments=16):
    """A ball for a small part. The lightest version has fewer sides than `kit.ball` allows."""
    if kit.detail != "low":
        return kit.ball(size, segments)
    around, rows = 6, 4
    line = [(0.5 * math.sin(math.pi * j / rows), -0.5 * math.cos(math.pi * j / rows)) for j in range(1, rows)]
    vertices = [(r * math.cos(2 * math.pi * i / around) * size[0], r * math.sin(2 * math.pi * i / around) * size[1], z * size[2]) for r, z in line for i in range(around)]
    vertices += [(0, 0, -size[2] / 2), (0, 0, size[2] / 2)]
    faces = [(j * around + i, j * around + (i + 1) % around, (j + 1) * around + (i + 1) % around, (j + 1) * around + i) for j in range(rows - 2) for i in range(around)]
    last = (rows - 2) * around
    faces += [((i + 1) % around, i, len(vertices) - 2) for i in range(around)] + [(last + i, last + (i + 1) % around, len(vertices) - 1) for i in range(around)]
    return kit.mesh(vertices, faces)


def chunk(kit, size, seed=1, points=16, taper=0.25, soften=0.03, flat=True):
    """A block of ice or rock with flat faces and worn edges. It stands on z = 0."""
    shuffle = random.Random(seed)
    w, d, h = size
    bm = bmesh.new()
    corners = []
    for i in range(points):
        a = 2 * math.pi * (i * 0.618034 % 1) + shuffle.uniform(-0.2, 0.2)
        level = (i + 0.5) / points
        level = 0.0 if flat and level < 0.34 else 1.0 if level > 0.78 else level
        reach = (1 - taper * level) * shuffle.uniform(0.86, 1.0)
        corners.append((math.cos(a) * reach, math.sin(a) * reach, level * shuffle.uniform(0.86, 1.0) if level < 1 else shuffle.uniform(0.86, 1.0)))
    # Reach the asked size exactly, whatever the corners came to.
    low = [min(c[i] for c in corners) for i in range(3)]
    high = [max(c[i] for c in corners) for i in range(3)]
    for c in corners:
        bm.verts.new([(c[0] - low[0]) / (high[0] - low[0]) * w - w / 2, (c[1] - low[1]) / (high[1] - low[1]) * d - d / 2, (c[2] - low[2]) / (high[2] - low[2]) * h])
    hull = bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.delete(bm, geom=[v for v in hull["geom_interior"] if isinstance(v, bmesh.types.BMVert)], context="VERTS")
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(7), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    data = bpy.data.meshes.new("chunk")
    bm.to_mesh(data)
    bm.free()
    return kit.soften(data, soften, kit.pick(3, 2, 1), 12)


def drift(kit, base, lumps, triangles=(1400, 500, 120), voxel=0.03, look=None, smooth=6, floor=0.0):
    """Snow that has settled. `lumps` are (centre, size); nothing goes below `floor`."""
    shape = kit.blob(lumps, voxel, smooth, kit.pick(*triangles))
    for vertex in shape.vertices:
        vertex.co.z = max(floor, vertex.co.z)
    return put(kit, base, shape, look or snow(), tint=0.6)


def settle(kit, spread, step=0.27, size=0.5, thick=0.32, steep=0.74, above=0.55, triangles=(9000, 3400, 1000), voxel=0.05, smooth=8, skip=lambda x, y, z: False):
    """Snow on every flat top and ledge of what has been drawn so far, found by looking straight down.
    `spread` is half the width and depth to look over. Returns a function that gives the height at a place."""
    vertices, faces = [], []
    for part in kit.masters:
        if part["template"]:
            continue
        base = len(vertices)
        vertices += [v.co.copy() for v in part.data.vertices]
        faces += [tuple(base + i for i in p.vertices) for p in part.data.polygons]
    tree = BVHTree.FromPolygons(vertices, faces)

    def look(x, y):
        return tree.ray_cast(Vector((x, y, 50)), Vector((0, 0, -1)))

    lumps = []
    across, along = round(spread[0] / step), round(spread[1] / step)
    for i in range(-across, across + 1):
        for j in range(-along, along + 1):
            x, y = i * step + (j % 2) * step / 2, j * step
            place, normal, _, _ = look(x, y)
            if not place or normal.z < steep or place.z < above or skip(x, y, place.z):
                continue
            # Only where the ground beside it is about as high, so that nothing hangs far out.
            beside = [look(x + dx, y + dy)[0] for dx, dy in ((size * 0.3, 0), (-size * 0.3, 0), (0, size * 0.3), (0, -size * 0.3))]
            if sum(1 for p in beside if p and abs(p.z - place.z) < size * 0.55) < 3:
                continue
            wide = size * (1 + 0.2 * math.sin(i * 1.7 + j * 2.3))
            lumps.append(((x, y, place.z + thick * 0.05), (wide, wide, thick)))
    drift(kit, Matrix.Identity(4), lumps, triangles, voxel, smooth=smooth)
    return lambda x, y: look(x, y)[0]


def muzzle(kit, at, size=0.07, look=None):
    """A soft nose."""
    kit.add(nub(kit, (size * 1.35, size, size * 0.95), 18), look or paint("#2f2830", 0.25, edges=0), at=at, tint=0.4, density=1.6)


def ear(kit, at, size, look, inner="blossom", turn=(0, 0, 0), point=False):
    """A round or pointed ear that faces forwards. size is (width, thickness, height)."""
    w, t, h = size
    def pointed(ball):
        if point:
            for v in ball.vertices:
                v.co.x *= 1 - 0.8 * max(0, v.co.z / h + 0.1)
        return ball

    shape = pointed(nub(kit, (w, t, h), 18))
    kit.add(shape, look, at=at, turn=turn, tint=0.55, density=1.2)
    if kit.detail != "low" and inner:
        kit.add(pointed(nub(kit, (w * 0.58, t * 0.5, h * 0.62), 14)), plain(inner, 0.7), at=Vector(at) + Vector((0, -t * 0.36, -h * 0.05)), turn=turn, tint=0.4)


def paw_leg(kit, points, radii, look, paw, toes=3, claw=None, tucked=False):
    """A leg that ends in a soft paw. paw is (width, length, height). Claws that are tucked sit in
    the round front of the paw. Where a leg shows outside the body, add a ball for its muscle to the body's own blob."""
    kit.add(kit.tube(points, radii, segments=16, along=8), look, tint=0.5, grain=2)
    x, y, _ = points[-1]
    w, l, h = paw
    foot = nub(kit, (w, l, h * 1.4), 20)
    for vertex in foot.vertices:
        vertex.co.z = max(-h * 0.5, vertex.co.z)
    kit.add(foot, look, at=(x, y - l * 0.16, h * 0.5), tint=0.6)
    if kit.detail == "low" or not toes:
        return
    for i in range(toes - 1):
        place = (i - (toes - 2) / 2) * w * 0.3
        kit.add(kit.box((w * 0.045, l * 0.2, h * 0.5), w * 0.02, 1), plain("#8d8088", 0.8), at=(x + place, y - l * 0.6, h * 0.52), turn=(-18, 0, 0), density=0.5)
    if claw:
        for i in range(toes):
            place = (i - (toes - 1) / 2) * w * (0.2 if tucked else 0.29)
            front, up = y - l * 0.66, h * 0.22
            if tucked:
                # The paw is an ellipsoid, so its front is further back towards its sides.
                front, up = y - l * (0.16 + 0.5 * math.sqrt(0.92 - (2 * place / w) ** 2)), h * 0.32
            kit.add(nub(kit, (w * 0.12, w * 0.24, w * 0.12), 8), plain(claw, 0.4), at=(x + place, front, up), density=0.5)


def face(kit, places, size=1.0):
    """Eyes at (x, y, z), mirrored, that look forwards and a little out."""
    x, y, z = places
    eyes(kit, [((side * x, y, z), (side * 0.45, -1, 0.08)) for side in (-1, 1)], size)


def smile(kit, skin_mesh, points, radius=0.006, colour="#3a2f36"):
    """A thin mouth that lies on the face."""
    if kit.detail == "low":
        return
    line = kit.drape(skin_mesh, points, 0.001)
    kit.add(kit.tube(line, [radius * 0.7, radius, radius, radius * 0.7], segments=8, along=16), plain(colour, 0.6), tint=0.5)


def along(balls, between=3):
    """More balls between each two, so that a blob of them is smooth and not a row of bumps."""
    out = []
    for (a, p), (b, q) in zip(balls, balls[1:]):
        for i in range(between):
            t = i / between
            out.append((tuple(u + (v - u) * t for u, v in zip(a, b)), tuple(u + (v - u) * t for u, v in zip(p, q))))
    return [*out, balls[-1]]

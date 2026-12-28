"""Materials and parts that the City's models share: glass, brick, wheels, windows and awnings."""

import math
import random

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from kit import material, metal, paint, plain, rubber


def place(at=(0, 0, 0), turn=0, axis="Z"):
    return Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, axis)


@material
def glass(n, colour="#4d7a94", light="#a9d3df"):
    """A window that shows a soft band of sky across it, so that it reads as glass from above."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    x, y, z = split.outputs
    slant = n.math("ADD", n.math("MULTIPLY", n.math("ADD", x, y), 0.9), z)
    band = n.math("PINGPONG", n.math("MULTIPLY", slant, 1.15), 1.0)
    shade = n.mix(n.smooth(band, 0.62, 0.7, 0.0, 0.75), colour, light)
    return n.finish(shade, 0.12, creases=0.25)


@material
def brick(n, colour="#c4644a", mortar="#e6d3b8", long=0.46, high=0.17, painted=0.0):
    """Large toy bricks. It follows the walls of a building, which must face along x or y."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    x, y, z = split.outputs
    along = n.add("ShaderNodeCombineXYZ", inputs={0: n.math("ADD", x, y), 1: z, 2: 0.0})
    bricks = n.tree.nodes.new("ShaderNodeTexBrick")
    n.set(bricks.inputs["Vector"], along)
    for name, value in {"Scale": 1.0, "Mortar Size": 0.011, "Mortar Smooth": 0.3, "Brick Width": long, "Row Height": high}.items():
        n.set(bricks.inputs[name], value)
    n.set(bricks.inputs["Color1"], colour)
    n.set(bricks.inputs["Color2"], n.darker(colour, 0.8))
    n.set(bricks.inputs["Mortar"], mortar)
    gaps = bricks.outputs["Fac"]
    stains = n.noise(at, 3.0, 3.0)
    shade = n.mix(n.smooth(stains, 0.4, 0.7, 0.0, 0.22), bricks.outputs["Color"], n.darker(colour, 0.72))
    if painted:
        shade = n.mix(painted, shade, colour)
    height = n.math("ADD", n.math("SUBTRACT", 1.0, gaps), n.math("MULTIPLY", n.noise(at, 22.0, 3.0), 0.25))
    return n.finish(shade, 0.82, height=height, bump=0.012, edges=0.35)


@material
def stone(n, colour="#dccfb8", roughness=0.8):
    """Cast stone and concrete, with broad cloudy shading."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 1.7, 3.0)
    grit = n.noise(at, 28.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.35, 0.7, 0.0, 0.35), colour, n.darker(colour, 0.78))
    shade = n.mix(n.smooth(grit, 0.6, 0.75, 0.0, 0.25), shade, n.darker(colour, 0.62))
    return n.finish(shade, roughness, height=grit, bump=0.004, edges=0.4)


@material
def stripes(n, first, second, width=0.2, roughness=0.6, axis=0):
    """Cloth or paint in even bands along one of the model's axes."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    band = n.math("PINGPONG", n.math("ADD", n.math("DIVIDE", split.outputs[axis], width), 100.5), 1.0)
    shade = n.mix(n.smooth(band, 0.48, 0.52), first, second)
    weave = n.noise(n.attribute("local", vector=True), 45.0, 2.0)
    return n.finish(shade, roughness, height=weave, bump=0.0008, creases=0.3)


@material
def leaves(n, dark, light):
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 6.0, 2.0), 0.3, 0.7), dark, light)
    return n.finish(shade, 0.55, creases=0.3)


@material
def water(n, colour="#5bb4d8", light="#c9eef2"):
    """Clear blue with soft pale ripples."""
    at = n.attribute("local", vector=True)
    ripples = n.math("PINGPONG", n.math("MULTIPLY", n.noise(at, 1.6, 2.0, 1.2), 7.0), 1.0)
    shade = n.mix(n.smooth(ripples, 0.72, 0.95, 0.0, 0.7), colour, light)
    return n.finish(shade, 0.1, height=ripples, bump=0.004, creases=0.2)


def dome(wide, low, narrow, high, steps=10):
    """Points for a lathe that curve like a quarter of an ellipse, from the widest point to the top."""
    return [(narrow + (wide - narrow) * math.cos(math.pi / 2 * i / steps), low + (high - low) * math.sin(math.pi / 2 * i / steps)) for i in range(steps + 1)]


def bowl(narrow, low, wide, high, steps=8):
    """The same curve below the widest point, from the bottom upwards."""
    return [(r, low + high - z) for r, z in reversed(dome(wide, low, narrow, high, steps))]


def tiles(kit, centre, reach, colours, count, size, seed=3, low=-1.0, material=None):
    """Leaves that lie over a mound like tiles, lightest at its top. colours are (dark, light) pairs from the bottom up."""
    shuffle = random.Random(seed)
    centre, masters = Vector(centre), []
    rows = kit.pick(4, 3, 2)
    for i, pair in enumerate(colours):
        vertices, faces = [], []
        for row in range(rows + 1):
            share = row / rows
            half = 0.36 * math.sin(math.pi * min(1, share**0.8 * 0.95 + 0.05)) if row < rows else 0.0
            for side in (-1, 0, 1):
                vertices.append((share, side * half, 0.12 * math.sin(math.pi * share) - 0.18 * share**2 + abs(side) * half * 0.4))
        for row in range(rows):
            for side in (0, 1):
                a = row * 3 + side
                faces.append((a, a + 3, a + 4, a + 1))
        data = kit.mesh(vertices, faces)
        if data.vertices[0].normal.z < 0:
            data.flip_normals()
        spot = Vector((5 * i, 0, -50 - 5 * (seed % 7)))
        masters.append((spot, kit.add(data, (material or leaves)(*pair), at=spot, tint=0.5, density=0.5, shelter=0.3, template=True)))
    for way in kit.on_surface(count, seed):
        if way.z < low:
            continue
        point = centre + Vector((way.x * reach[0], way.y * reach[1], way.z * reach[2])) * shuffle.uniform(0.9, 1.0)
        down = Vector((shuffle.uniform(-0.6, 0.6), shuffle.uniform(-0.6, 0.6), -1))
        heading = (down - way * down.dot(way)).normalized()
        heading = (heading + way * shuffle.uniform(0.15, 0.6)).normalized()
        across = way.cross(heading).normalized()
        turned = Matrix((heading, across, heading.cross(across))).transposed().to_4x4()
        pick = min(len(colours) - 1, max(0, int((way.z + 1) / 2 * len(colours) + shuffle.uniform(-0.6, 0.6))))
        spot, master = masters[pick]
        kit.repeat(master, [Matrix.Translation(point) @ turned @ Matrix.Scale(size * shuffle.uniform(0.8, 1.2), 4) @ Matrix.Translation(-spot)])


def spread(kit, parts, matrices):
    """Puts finished parts at the first matrix and copies of them at the others."""
    own = [(part, part.matrix_world.copy()) for part in parts]
    for index, matrix in enumerate(matrices):
        for part, before in own:
            if index == 0:
                part.matrix_world = matrix @ before
            else:
                kit.repeat(part, [matrix @ before])


def wheels(kit, radius, width, places, hub="steel", cap="cream"):
    """A road wheel that faces +x, copied to each place. Each is (x, y); those with x < 0 face the other way."""
    half, rim, lie = width / 2, radius * 0.62, (0, 90, 0)
    tyre = [(rim * 0.98, -half * 0.8), (rim * 1.08, -half * 0.98), (radius * 0.9, -half), (radius * 0.98, -half * 0.8), (radius, -half * 0.45), (radius, 0)]
    if kit.detail == "low":
        tyre = [tyre[0], tyre[2], tyre[4]]
        tyre += [(r, -z) for r, z in reversed(tyre)]
    else:
        tyre += [(r, -z) for r, z in reversed(tyre[:-1])]
    parts = [kit.add(kit.lathe(tyre, kit.pick(44, 40, 48), sharp=60), rubber(), turn=lie, tint=0.5, density=0.8)]
    if kit.detail == "high":
        groove = kit.add(kit.box((width * 0.7, radius * 0.05, radius * 0.03), 0.004, 1), rubber(), matrix=Matrix.Translation((0, 0, radius)), tint=0.75, density=0.5)
        parts += [groove, *kit.repeat(groove, [Matrix.Rotation(2 * math.pi * i / 20, 4, "X") for i in range(1, 20)])]
    dish = [(0.0, half * 0.75), (rim * 0.34, half * 0.72), (rim * 0.42, half * 0.5), (rim * 0.8, half * 0.42), (rim * 0.9, half * 0.88), (rim * 1.04, half * 0.9), (rim * 1.04, half * 0.6)]
    parts.append(kit.add(kit.lathe(dish if kit.detail != "low" else dish[::2], 32, sharp=50), paint(hub, metallic=0.6 if hub == "steel" else 0.0), turn=lie, tint=0.6))
    parts.append(kit.add(kit.rod(rim * 0.3, half * 0.2, 20), paint(cap), at=(half * 0.78, 0, 0), turn=lie, tint=0.6))
    if kit.detail == "high":
        slot = kit.add(kit.rod(rim * 0.09, half * 0.06, 10), plain("charcoal", 0.6), at=(half * 0.44, 0, rim * 0.6), turn=lie, density=0.6)
        parts += [slot, *kit.repeat(slot, [Matrix.Rotation(2 * math.pi * i / 8, 4, "X") for i in range(1, 8)])]
    back = [(0.0, -half * 0.5), (rim * 1.04, -half * 0.5)]
    parts.append(kit.add(kit.lathe(back, 24), plain("charcoal", 0.8), turn=lie, density=0.2))
    spread(kit, parts, [place((x, y, radius), 0 if x > 0 else 180) for x, y in places])


def on_skin(part, x, z, front=True, lift=0.0):
    """A place on a finished part's front or back, turned so that z points straight out of the surface."""
    data, way = part.data, 1 if front else -1
    tree = BVHTree.FromPolygons([v.co for v in data.vertices], [tuple(p.vertices) for p in data.polygons])
    spot, normal, _, _ = tree.ray_cast(Vector((x, -20 * way, z)), Vector((0, way, 0)))
    if normal.y * way > 0:
        normal = -normal
    return Matrix.Translation(spot + normal * lift) @ normal.to_track_quat("Z", "Y").to_matrix().to_4x4()


def drape(kit, part, x, y, material, tint=0.6):
    """A thin panel that follows the top of a finished part, between two distances across and two along."""
    data = part.data
    tree = BVHTree.FromPolygons([v.co for v in data.vertices], [tuple(p.vertices) for p in data.polygons])
    across, long = kit.pick(6, 3, 2), kit.pick(12, 6, 3)
    vertices, faces = [], []
    for lift in (0.008, -0.02):
        for i in range(across + 1):
            for j in range(long + 1):
                spot = tree.ray_cast(Vector((x[0] + (x[1] - x[0]) * i / across, y[0] + (y[1] - y[0]) * j / long, 20)), Vector((0, 0, -1)))[0]
                vertices.append(spot + Vector((0, 0, lift)))
    under, row = (across + 1) * (long + 1), long + 1
    for i in range(across):
        for j in range(long):
            a = i * row + j
            faces += [(a, a + row, a + row + 1, a + 1), (under + a, under + a + 1, under + a + row + 1, under + a + row)]
    rim = [i * row for i in range(across)] + [across * row + j for j in range(long)] + [i * row + long for i in range(across, 0, -1)] + list(range(long, 0, -1))
    faces += [(a, under + a, under + b, b) for a, b in zip(rim, rim[1:] + rim[:1])]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(50))
    return kit.add(data, material, tint=tint)


def lamp(kit, at=(0, 0, 0), radius=0.1, colour="#fff3c4", turn=(90, 0, 0), rim="steel", matrix=None):
    """A round lamp that faces -y unless it is turned, or along z of a matrix."""
    kit.add(kit.lathe([*dome(radius * 0.93, 0.0, 0.0, radius * 0.4, kit.pick(6, 3, 2)), (0.0, -radius * 0.3)], 28), paint(colour, roughness=0.1, edges=0), at=at, turn=turn, matrix=matrix, tint=0.9, density=1.6)
    # A deep rim, so that no gap shows where the skin curves away behind the lamp.
    kit.add(kit.lathe([(radius * 0.86, radius * 0.1), (radius * 0.96, radius * 0.17), (radius * 1.08, radius * 0.1), (radius * 1.12, -radius * 0.1), (radius * 1.12, -radius * 0.6)], 32, sharp=80), metal(rim, 0.25), at=at, turn=turn, matrix=matrix, tint=0.6)


def body(kit, profile, half, material, tint=0.5, radius=0.07, taper=1.0, waist=None, steps=3, cutters=()):
    """A vehicle's shell: a side view, as (y, z) points, given a width. Points above the waist lean inwards by taper."""
    count = len(profile)
    vertices = []
    for side in (-1, 1):
        for y, z in profile:
            lean = 1.0 if waist is None or z <= waist else 1 - (1 - taper) * (z - waist) / (max(p[1] for p in profile) - waist)
            vertices.append((side * half * lean, y, z))
    faces = [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))]
    faces += [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
    data = kit.mesh(vertices, faces, smooth=False)
    data = kit.triangulated(kit.soften(data, radius, steps, 25))
    if cutters:
        data = kit.modified(cut(kit, data, cutters), ("WEIGHTED_NORMAL", {"keep_sharp": True}))
    return kit.add(data, material, tint=tint, grain=1)


def shell_mesh(kit, sections, around=28, closed=True, cutters=()):
    """The mesh of a `shell`."""
    count = kit.steps(around, 8)
    path = []
    steps = kit.steps(26, 7)
    middles = kit.curve([(s[0], s[1], 0) for s in sections], steps)
    sizes = kit.curve([(s[2], s[3], s[4]) for s in sections], steps)
    for m, s in zip(middles, sizes):
        path.append((m.x, m.y, max(0.004, s.x), max(0.004, s.y), s.z))
    vertices, faces = [], []
    for y, z, w, h, square in path:
        for i in range(count):
            angle = 2 * math.pi * i / count
            c, s = math.cos(angle), math.sin(angle)
            vertices.append((w * math.copysign(abs(c) ** square, c), y, z + h * math.copysign(abs(s) ** square, s)))
    for ring in range(len(path) - 1):
        for i in range(count):
            j = (i + 1) % count
            faces.append((ring * count + i, ring * count + j, (ring + 1) * count + j, (ring + 1) * count + i))
    if closed:
        faces += [tuple(range(count)), tuple(range(len(vertices) - 1, len(vertices) - count - 1, -1))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(60))
    return cut(kit, data, cutters) if cutters else data


def shell(kit, sections, material, tint=0.5, around=28, closed=True, cutters=()):
    """A smooth skin through rings: each is (y, z middle, half width, half height, squareness)."""
    return kit.add(shell_mesh(kit, sections, around, closed, cutters), material, tint=tint, grain=1)


def cut(kit, data, cutters):
    """The mesh with holes where other meshes are, such as wheel arches."""
    import bpy

    for cutter in cutters:
        tool = bpy.data.objects.new("cutter", cutter)
        bpy.context.scene.collection.objects.link(tool)
        data = kit.modified(data, ("BOOLEAN", {"object": tool, "operation": "DIFFERENCE", "solver": "EXACT"}))
        bpy.data.objects.remove(tool)
    data = kit.triangulated(data)
    data.set_sharp_from_angle(angle=math.radians(38))
    return data


def wells(kit, radius, places, deep=0.3):
    """Cutters for the wheels at some (x, y) places."""
    made = []
    for x, y in places:
        data = kit.rod(radius, deep * 2, 36, 0.0001)
        data.transform(Matrix.Translation((x + math.copysign(deep * 0.62, x), y, radius * 0.88)) @ Matrix.Rotation(math.pi / 2, 4, "Y"))
        made.append(data)
    return made


def arch(kit, x, y, radius, thickness=0.05, width=0.09, colour="charcoal"):
    """The trim around a wheel, which also hides where the wheel meets the body."""
    count = kit.steps(18, 7)
    vertices, faces = [], []
    for i in range(count + 1):
        angle = math.pi * (-0.06 + 1.12 * i / count)
        for r in (radius, radius + thickness):
            for side in (-width / 2, width / 2):
                vertices.append((x + side, y + r * math.cos(angle), radius * 0.86 + r * math.sin(angle)))
    for i in range(count):
        a, b = i * 4, i * 4 + 4
        faces += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
    faces += [(0, 2, 3, 1), (count * 4, count * 4 + 1, count * 4 + 3, count * 4 + 2)]
    kit.add(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.012, 2, 50), plain(colour, 0.55), tint=0.5)


def window(kit, wide, high, frame="cream", pane=None, bars=(1, 1), sill=True, depth=0.09, frame_width=0.07, lintel=None, trim=paint):
    """A window that faces -y with its middle at the origin, standing out from a wall at y = 0. Returns its parts."""
    look = trim(frame) if trim is paint else trim(frame, painted=True)
    parts = [kit.add(kit.box((wide - 0.02, 0.03, high - 0.02), 0.006, 1), pane or glass(), at=(0, -0.012, 0))]
    for x in (-1, 1):
        parts.append(kit.add(kit.box((frame_width, depth, high + frame_width), 0.014, 2), look, at=(x * wide / 2, -depth / 2 + 0.02, 0), density=0.7))
    for z in (-1, 1):
        parts.append(kit.add(kit.box((wide + frame_width, depth, frame_width), 0.014, 2), look, at=(0, -depth / 2 + 0.02, z * high / 2), density=0.7))
    if kit.detail != "low" or max(wide, high) > 1.2:
        for i in range(1, bars[0]):
            parts.append(kit.add(kit.box((0.035, 0.045, high), 0.008, 1), look, at=(-wide / 2 + wide * i / bars[0], -0.03, 0), density=0.6))
        for i in range(1, bars[1]):
            parts.append(kit.add(kit.box((wide, 0.045, 0.035), 0.008, 1), look, at=(0, -0.03, -high / 2 + high * i / bars[1]), density=0.6))
    if sill:
        parts.append(kit.add(kit.box((wide + 0.24, depth + 0.1, 0.07), 0.018, 2), stone("#eadfc8"), at=(0, -depth / 2 - 0.02, -high / 2 - 0.05), density=0.7))
    if lintel:
        parts.append(kit.add(kit.box((wide + 0.24, depth + 0.02, 0.13), 0.018, 2), stone(lintel), at=(0, -depth / 2 + 0.01, high / 2 + 0.09), density=0.7))
    return parts


def awning(kit, wide, reach, drop, at, first="barn red", second="cream", band=0.26, scallops=True, turn=0):
    """A striped shop blind that slopes down and out, towards -y, from its back edge."""
    count = max(3, 2 * round(wide / band / 2) + 1)
    each = wide / count
    base = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "Z")
    slope = math.atan2(drop, reach)
    long = math.hypot(reach, drop)
    for index in range(count):
        look = plain(first if index % 2 == 0 else second, 0.7, 45.0, 0.0008)
        x = -wide / 2 + (index + 0.5) * each
        kit.add(kit.box((each + 0.002, long, 0.035), 0.008, 1), look, matrix=base @ Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(slope, 4, "X") @ Matrix.Translation((0, -long / 2, 0)), tint=0.5, density=0.8)
        steps = kit.steps(10, 4) if scallops else 1
        outline = [(-each / 2, 0.02), *[(-each / 2 * math.cos(math.pi * i / steps), -0.08 - 0.08 * math.sin(math.pi * i / steps)) for i in range(steps + 1)], (each / 2, 0.02)]
        kit.add(kit.plate(outline, 0.028, 0.008, 1), look, matrix=base @ Matrix.Translation((x, -reach + 0.004, -drop)), tint=0.45, density=0.8)


def along(points, count):
    """Spots spread evenly along a line of points, each with its direction."""
    points = [Vector(p) for p in points]
    lengths = [(b - a).length for a, b in zip(points, points[1:])]
    result = []
    for i in range(count):
        left = sum(lengths) * i / max(1, count - 1)
        for (a, b), long in zip(zip(points, points[1:]), lengths):
            if left <= long + 1e-6:
                result.append((a + (b - a) * (left / long), (b - a).normalized()))
                break
            left -= long
    return result


def car(kit, colour, trim="cream", door=None, hub="steel"):
    """A small, rounded car about 2.9 m long, 1.8 m wide and 1.55 m high. Its roof is free for signs and lights. Returns its skin."""
    skin, dark, chrome = paint(colour, 0.24, edges=0.4), plain("charcoal", 0.55), metal("steel", 0.2)
    spots = [(0.74, -0.87), (-0.74, -0.87), (0.74, 0.87), (-0.74, 0.87)]
    lower = [(-1.41, 0.56, 0.52, 0.13, 0.55), (-1.36, 0.57, 0.7, 0.22, 0.5), (-1.15, 0.6, 0.82, 0.29, 0.44), (-0.6, 0.62, 0.86, 0.33, 0.4), (0.0, 0.62, 0.865, 0.335, 0.4), (0.6, 0.63, 0.86, 0.34, 0.4), (1.15, 0.62, 0.82, 0.31, 0.44), (1.36, 0.6, 0.71, 0.24, 0.5), (1.41, 0.6, 0.54, 0.15, 0.55)]
    skin_part = shell(kit, lower, skin, around=44, cutters=wells(kit, 0.36, spots))
    kit.add(kit.box((1.2, 2.3, 0.2), 0.05, 2), dark, at=(0, 0, 0.36), density=0.3)
    wheels(kit, 0.3, 0.24, spots, hub=hub, cap=trim)
    for x, y in spots:
        arch(kit, math.copysign(0.845, x), y, 0.345, 0.045, 0.07)

    # The cabin is glass, with painted pillars and a roof.
    cabin = [(-0.74, 0.9), (-0.32, 1.44), (0.62, 1.46), (1.02, 0.92)]
    body(kit, cabin, 0.73, glass(), radius=0.09, taper=0.83, waist=0.9)
    roof = [(-0.4, 1.4), (-0.33, 1.475), (-0.1, 1.53), (0.35, 1.54), (0.62, 1.5), (0.7, 1.42)]
    body(kit, roof, 0.635, skin, tint=0.55, radius=0.05)
    for side in (-1, 1):
        for low, high, thick in (((0.735, -0.72, 0.9), (0.615, -0.33, 1.44), 0.045), ((0.745, 0.18, 0.9), (0.625, 0.17, 1.46), 0.042), ((0.735, 0.97, 0.92), (0.615, 0.62, 1.45), 0.075)):
            # Each pillar runs on into the body, so that its foot never shows.
            foot = [a + (a - b) * 0.3 for a, b in zip(low, high)]
            kit.add(kit.tube([(side * foot[0], foot[1], foot[2]), (side * high[0], high[1], high[2])], [thick, thick * 0.85], segments=12, along=2), skin, tint=0.5)
        # The door: its seams, a handle and a strip of trim.
        for y in (-0.5, 0.2):
            kit.add(kit.box((0.012, 0.016, 0.5), 0.004, 1), dark, at=(side * 0.866, y, 0.66), density=0.5)
        kit.add(kit.box((0.035, 0.13, 0.03), 0.011, 2), chrome, at=(side * 0.878, 0.08, 0.8), tint=0.7)
        if door:
            kit.add(kit.box((0.018, 0.66, 0.36), 0.008, 1), paint(door, 0.28), at=(side * 0.863, -0.15, 0.66), tint=0.6)
        else:
            kit.add(kit.box((0.022, 1.02, 0.035), 0.009, 1), chrome, at=(side * 0.868, 0.0, 0.52), tint=0.5)
        # Mirrors.
        kit.add(kit.tube([(side * 0.74, -0.56, 0.95), (side * 0.85, -0.6, 0.99)], [0.02, 0.018], segments=8, along=2), dark)
        kit.add(kit.ball((0.06, 0.09, 0.12), 18), skin, at=(side * 0.862, -0.6, 1.02), tint=0.6)
        # Lamps at the front and back.
        lamp(kit, radius=0.125, matrix=on_skin(skin_part, side * 0.52, 0.7, lift=0.02))
        kit.add(kit.ball((0.12, 0.05, 0.05), 14), paint("pumpkin", 0.15, edges=0), matrix=on_skin(skin_part, side * 0.6, 0.52) @ Matrix.Rotation(-math.pi / 2, 4, "X"), tint=0.7)
        lamp(kit, radius=0.09, colour="#e2402f", matrix=on_skin(skin_part, side * 0.55, 0.68, front=False, lift=0.02))
    # Bumpers, grille, number plates and wipers.
    for y, sign in ((-1.37, -1), (1.38, 1)):
        kit.add(kit.tube([(-0.76, y - sign * 0.16, 0.4), (-0.6, y - sign * 0.015, 0.4), (0, y + sign * 0.04, 0.4), (0.6, y - sign * 0.015, 0.4), (0.76, y - sign * 0.16, 0.4)], [0.055, 0.06, 0.06, 0.06, 0.055], segments=14, along=20), chrome, tint=0.5)
        kit.add(kit.box((0.42, 0.02, 0.12), 0.012, 2), paint("cream" if sign < 0 else "sunshine", 0.4), at=(0, y + sign * 0.095, 0.42), tint=0.7)
        for i, x in enumerate((-0.13, -0.05, 0.03, 0.11)):
            kit.add(kit.box((0.045, 0.012, 0.06), 0.003, 1), dark, at=(x, y + sign * 0.104, 0.42), density=0.6)
    kit.add(kit.box((0.62, 0.05, 0.14), 0.05, 3), dark, at=(0, -1.405, 0.62), tint=0.4)
    for z in (0.585, 0.62, 0.655):
        kit.add(kit.box((0.56, 0.03, 0.014), 0.005, 1), chrome, at=(0, -1.428, z), tint=0.6, density=0.7)
    for x in (-0.3, 0.12):
        kit.add(kit.tube([(x, -0.75, 0.94), (x + 0.12, -0.63, 1.08), (x + 0.26, -0.55, 1.19)], [0.011, 0.009], segments=6, along=4), dark, density=0.5)
    # The edges of the bonnet and the boot.
    for y, half in ((-0.76, 0.6), (1.06, 0.58)):
        kit.add(kit.box((half * 2, 0.014, 0.012), 0.004, 1), dark, at=(0, y, 0.947), density=0.5)
    return skin_part

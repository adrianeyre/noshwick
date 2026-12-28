"""Parts that the Airport's models share: cases, bags, aeroplane signs, screens, hazard stripes and the airline's paint."""

import math

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from city import shell_mesh
from kit import material, metal, paint, plain, rubber
from school import canvas
from shop import put, spot


@material
def livery(n, top="#fbf1dc", belly="barn red", line="sunshine", low=1.55, high=1.75, roughness=0.24):
    """An aircraft's paint: one colour below, another above, and a thin line between them that rises towards the tail."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    rise = n.math("MULTIPLY", n.smooth(split.outputs[1], 0.2, 3.0), 1.5)
    z = n.math("SUBTRACT", split.outputs[2], rise)
    shade = n.mix(n.smooth(z, low - 0.008, low + 0.008), belly, line)
    shade = n.mix(n.smooth(z, high - 0.008, high + 0.008), shade, top)
    broad = n.noise(n.attribute("local", vector=True), 1.6, 2.0)
    return n.finish(n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.1), shade, n.darker(shade, 0.8)), roughness, edges=0.3)


def side_skin(part, y, z, way, lift=0.0):
    """A place on a finished part's side, turned so that a sign facing -y lies flat on it. way is 1 for +x and -1 for -x."""
    data = part.data
    tree = BVHTree.FromPolygons([v.co for v in data.vertices], [tuple(p.vertices) for p in data.polygons])
    place, normal, _, _ = tree.ray_cast(Vector((20 * way, y, z)), Vector((-way, 0, 0)))
    if normal.x * way < 0:
        normal = -normal
    back = -normal
    across = back.cross(Vector((0, 0, 1))).normalized()
    turned = Matrix((across, back, across.cross(back))).transposed().to_4x4()
    return Matrix.Translation(place + normal * lift) @ turned


def panel(kit, sections, cutter, look, lift=0.012, around=48, tint=0.5, density=1.0):
    """A window, door or band that follows a `shell` exactly: the part of a slightly larger one that lies inside a cutter."""
    import bpy

    skin = shell_mesh(kit, [(y, z, w + lift, h + lift, square) for y, z, w, h, square in sections], around)
    tool = bpy.data.objects.new("cutter", cutter)
    bpy.context.scene.collection.objects.link(tool)
    data = kit.modified(skin, ("BOOLEAN", {"object": tool, "operation": "INTERSECT", "solver": "EXACT"}))
    bpy.data.objects.remove(tool)
    data = kit.triangulated(data)
    data.set_sharp_from_angle(angle=math.radians(38))
    return kit.add(data, look, tint=tint, density=density)


def moved(data, at, turn=(0, 0, 0)):
    """A mesh somewhere else, for cutters."""
    data.transform(spot(at, turn))
    return data


def aeroplane(size):
    """The outline of an aeroplane seen from above, nose up, `size` long, for `kit.plate`."""
    half = [(0.0, 0.5), (0.05, 0.44), (0.065, 0.33), (0.065, 0.16), (0.47, -0.1), (0.47, -0.19), (0.065, -0.07), (0.045, -0.3), (0.19, -0.42), (0.19, -0.49), (0.0, -0.44)]
    return [(x * size, z * size) for x, z in half] + [(-x * size, z * size) for x, z in reversed(half[1:-1])]


def plane_sign(kit, base, size, look, thick=0.03, turn=0, tint=0.6):
    put(kit, base, kit.plate(aeroplane(size), thick, thick * 0.3, 2), look, turn=(0, turn, 0), tint=tint)


def seam(kit, base, size, radius, thick, look, tint=0.4):
    """A thin band around a `kit.box` that lies flat, following its round corners. base is the middle of the band."""
    w, d = size[0] / 2, size[1] / 2
    steps = kit.pick(5, 1, 0)
    outline = []
    for x, y, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        if steps == 0:
            outline.append((x * w, y * d))
            continue
        for i in range(steps + 1):
            angle = math.radians(start + 90 * i / steps)
            outline.append((x * (w - radius) + radius * math.cos(angle), y * (d - radius) + radius * math.sin(angle)))
    put(kit, base, kit.plate(outline, thick, thick * 0.3, 1), look, turn=(90, 0, 0), tint=tint, density=0.6)


def case(kit, base, colour, size=(1.5, 1.05, 0.62), trim="cream", tint=0.5, detailed=True, straps=None, stickers=True):
    """A hard suitcase that lies flat, with its handle at the front. base is the middle of its foot."""
    w, d, h = size
    skin, dark, chrome = paint(colour, 0.34, edges=0.5), plain("charcoal", 0.6), metal("steel", 0.28)
    r = min(w, d, h) * 0.24
    put(kit, base, kit.box((w, d * 0.94, h), r, kit.pick(5, 3, 1)), skin, (0, d * 0.03, h / 2), tint=tint)
    # The seam where it opens, and ribs that stiffen both halves.
    seam(kit, base @ Matrix.Translation((0, d * 0.03, h / 2)), (w + 0.016, d * 0.94 + 0.016), r + 0.008, h * 0.07, dark)
    count = 5 if detailed else 3
    for i in range(count):
        x = (i - (count - 1) / 2) * w * 0.8 / count
        for z in (h - 0.002, 0.002) if detailed and kit.detail == "high" else (h - 0.002,):
            put(kit, base, kit.box((w * 0.055, d * 0.72, h * 0.05), h * 0.022, 2), skin, (x, d * 0.03, z), tint=tint + 0.12)
    # Handle and locks.
    y = -d * 0.44
    put(kit, base, kit.tube([(-w * 0.14, y + 0.02, h / 2), (-w * 0.11, y - d * 0.055, h / 2), (w * 0.11, y - d * 0.055, h / 2), (w * 0.14, y + 0.02, h / 2)], [h * 0.05] * 2, segments=12, along=14), dark, tint=0.5)
    if detailed:
        for x in (-w * 0.27, w * 0.27):
            put(kit, base, kit.box((w * 0.09, 0.03, h * 0.17), 0.012, 2), chrome, (x, y - 0.002, h / 2), tint=0.6)
        for x in (-1, 1):
            for z in (-1, 1):
                put(kit, base, kit.rod(h * 0.11, 0.09, 20, 0.02), rubber(), (x * w * 0.38, d * 0.505, h / 2 + z * h * 0.3), (0, 90, 0), tint=0.5)
    if straps:
        for x in (-w * 0.24, w * 0.24):
            put(kit, base, kit.box((w * 0.075, d * 0.94 + 0.04, h + 0.035), r, 4), canvas(straps), (x, d * 0.03, h / 2), tint=0.6)
            if detailed:
                put(kit, base, kit.box((w * 0.11, 0.05, h * 0.16), 0.014, 2), chrome, (x, y - 0.015, h * 0.72), tint=0.6)
    if stickers and detailed and not straps:
        flat = base @ Matrix.Translation((0, 0, h + 0.02)) @ Matrix.Rotation(math.radians(-90), 4, "X")
        put(kit, flat, kit.rod(d * 0.17, 0.016, 32, 0.005), paint(trim, 0.4), (w * 0.2, 0, -d * 0.12), (90, 0, 0), tint=0.6)
        plane_sign(kit, flat @ Matrix.Translation((w * 0.2, -0.012, -d * 0.12)), d * 0.27, paint("sky", 0.4), 0.014, 40)
        put(kit, flat, kit.box((w * 0.2, 0.016, d * 0.17), 0.006, 1), paint("sunshine", 0.4), (-w * 0.22, 0, d * 0.16), (0, 12, 0), tint=0.6)
        put(kit, flat, kit.rod(d * 0.05, 0.022, 20, 0.004), paint("barn red" if colour != "barn red" else "leaf", 0.4), (-w * 0.22, -0.002, d * 0.16), (90, 0, 0), tint=0.6)


def bag(kit, base, colour, size=(1.5, 0.78, 0.7), trim="cream", tint=0.5, detailed=True):
    """A soft, round holdall that lies along x. base is the middle of its foot."""
    w, d, h = size
    skin, band, dark = canvas(colour), plain(trim, 0.7, 50.0), plain("charcoal", 0.6)
    flat = base @ Matrix.Translation((0, 0, h * 0.47)) @ Matrix.Diagonal((1, d / h, 1, 1))
    put(kit, flat, kit.rod(h * 0.47, w * 0.97, 44, h * 0.15), skin, turn=(0, 90, 0), tint=tint)
    for x in (-w * 0.2, w * 0.2):
        put(kit, flat, kit.ring(h * 0.468, 0.022, 44, 8), band, (x, 0, 0), (0, 90, 0), tint=0.6)
        if detailed:
            put(kit, flat, kit.box((0.1, 0.12, 0.07), 0.02, 2), dark, (x, -h * 0.4, h * 0.26), (45, 0, 0), tint=0.5)
    put(kit, base, kit.box((w * 0.8, 0.05, 0.03), 0.012, 2), dark, (0, 0, h * 0.945), tint=0.4)
    for side in (-1, 1) if detailed else (-1,):
        points = [(-w * 0.2, side * d * 0.33, h * 0.78), (-w * 0.14, side * d * 0.2, h * 1.04), (0, side * d * 0.12, h * 1.09), (w * 0.14, side * d * 0.2, h * 1.04), (w * 0.2, side * d * 0.33, h * 0.78)]
        put(kit, base, kit.tube(points, [0.028, 0.028], segments=10, along=20), band, tint=0.6)


def tag(kit, base, colour="cream"):
    """A luggage label that hangs from a loop at its top, facing -y."""
    put(kit, base, kit.box((0.16, 0.018, 0.27), 0.03, 2), paint(colour, 0.5), (0, 0, -0.17), tint=0.6)
    put(kit, base, kit.box((0.11, 0.024, 0.05), 0.006, 1), paint("sky", 0.4), (0, 0, -0.12), tint=0.5)
    if kit.detail != "low":
        for i in range(5):
            put(kit, base, kit.box((0.008 + 0.006 * (i % 2), 0.024, 0.09), 0.002, 1), plain("charcoal", 0.6), (-0.044 + 0.022 * i, 0, -0.22), density=0.5)
        put(kit, base, kit.ring(0.035, 0.009, 16, 6), plain("charcoal", 0.6), (0, 0, -0.01), (90, 0, 0))


def screen(kit, base, wide, high, rows=5, frame="charcoal", lit="sunshine", seed=0):
    """A flat screen that faces -y, with lines of bright text."""
    put(kit, base, kit.box((wide, 0.1, high), 0.035, 3), plain(frame, 0.5), tint=0.5)
    put(kit, base, kit.box((wide - 0.1, 0.02, high - 0.1), 0.012, 2), paint("#243446", 0.16, edges=0), (0, -0.048, 0), tint=0.5)
    step = (high - 0.16) / rows
    for row in range(rows):
        z = high / 2 - 0.08 - step * (row + 0.5)
        left = -wide / 2 + 0.11
        words = ((0.12, lit), (0.34 + 0.05 * ((row * 3 + seed) % 4), "cream"), (0.14, "leaf" if (row + seed) % 3 else "barn red"))
        spots = (left, left + (wide - 0.22) * 0.22, left + (wide - 0.22) * 0.84)
        for (share, colour), x in zip(words, spots):
            long = (wide - 0.22) * share
            put(kit, base, kit.box((long, 0.012, step * 0.42), 0.004, 1), paint(colour, 0.3, edges=0), (x + long / 2, -0.06, z), tint=0.7)


def hazard(kit, base, long, high, first="sunshine", second="charcoal", thick=0.03):
    """A strip of slanted stripes that faces -y."""
    count = max(4, round(long / high / 0.9))
    each, lean = long / count, high * 0.5
    put(kit, base, kit.box((long, thick, high), 0.008, 1), paint(first, 0.4), tint=0.6)
    for i in range(count):
        x = -long / 2 + each * (i + 0.5)
        half = min(each * 0.26, max(0.01, (each - lean) / 2 + each * 0.2))
        put(kit, base, kit.plate([(x - half - lean / 2, -high / 2), (x + half - lean / 2, -high / 2), (x + half + lean / 2, high / 2), (x - half + lean / 2, high / 2)], thick + 0.012, 0.004, 1), plain(second, 0.6), tint=0.5)


def beacon(kit, at, radius=0.12, colour="pumpkin"):
    """A flashing light on a dark foot."""
    x, y, z = at
    kit.add(kit.rod(radius * 1.15, radius * 0.5, 24, 0.012), plain("charcoal", 0.5), at=(x, y, z + radius * 0.25), tint=0.4)
    kit.add(kit.lathe([(radius, radius * 0.4), (radius, radius * 1.2), (radius * 0.85, radius * 1.65), (radius * 0.45, radius * 1.9), (0.0, radius * 1.95)], 28), paint(colour, 0.12, edges=0), at=at, tint=0.7)


def nacelle(kit, base, radius, long, skin, lip="steel", blades=14):
    """A jet engine in its cover. It lies along y with its mouth towards -y, and base is its middle."""
    r, half = radius, long / 2
    lie = base @ Matrix.Rotation(math.radians(90), 4, "X")
    cover = [(r * 0.8, half * 0.9), (r * 0.9, half * 0.995), (r * 0.985, half * 0.88), (r, half * 0.6), (r * 0.99, 0.0), (r * 0.9, -half * 0.5), (r * 0.74, -half * 0.82), (r * 0.66, -half * 0.8)]
    put(kit, lie, kit.lathe(cover, 64, 60), skin, tint=0.5)
    put(kit, lie, kit.lathe([(r * 0.78, half * 0.82), (r * 0.82, half * 0.98), (r * 0.9, half * 1.02), (r * 0.985, half * 0.93), (r * 1.0, half * 0.78)], 64, 80), metal(lip, 0.18, 0.7), tint=0.7)
    # The inside of the cover is seen from the front, so its faces must point that way.
    inside = kit.lathe([(r * 0.8, half * 0.86), (r * 0.79, half * 0.5), (0.0, half * 0.46)], 64, 50)
    if min(inside.polygons, key=lambda f: f.center.z).normal.z < 0:
        inside.flip_normals()
    put(kit, lie, inside, plain("charcoal", 0.6), tint=0.4)
    if kit.detail != "low":
        blade = [(0.0, r * 0.2), (r * 0.12, r * 0.22), (r * 0.2, r * 0.77), (-r * 0.05, r * 0.77)]
        first = put(kit, lie, kit.plate(blade, 0.018, 0.006, 1), metal("steel", 0.3, 0.6), (0, 0, 0), (0, 0, 0), tint=0.6)
        face = lie @ Matrix.Translation((0, 0, half * 0.6)) @ Matrix.Rotation(math.radians(-90), 4, "X")
        first.matrix_world = face @ lie.inverted() @ first.matrix_world
        middle = lie @ Matrix.Translation((0, 0, half * 0.6))
        back = middle.inverted()
        kit.repeat(first, [middle @ Matrix.Rotation(2 * math.pi * i / blades, 4, "Z") @ back @ first.matrix_world for i in range(1, blades)])
    else:
        put(kit, lie, kit.rod(r * 0.76, 0.03, 24, 0.004), metal("steel", 0.4, 0.5), (0, 0, half * 0.6), tint=0.4)
    put(kit, lie, kit.lathe([(0.0, half * 0.86), (r * 0.08, half * 0.83), (r * 0.17, half * 0.72), (r * 0.24, half * 0.5)], 28), paint("cream", 0.3), tint=0.6)
    put(kit, lie, kit.lathe([(r * 0.68, -half * 0.74), (r * 0.42, -half * 0.86), (r * 0.36, -half * 0.8), (0.0, -half * 0.8)], 40, 50), metal("#6d6a78", 0.4, 0.7), tint=0.4)
    put(kit, lie, kit.lathe([(r * 0.3, -half * 0.7), (r * 0.26, -half * 0.86), (0.0, -half * 1.0)], 32, 60), metal("steel", 0.35, 0.7), tint=0.5)


def prop(kit, base, radius, look, count=3, spinner="barn red"):
    """A propeller whose middle is at base and which faces -y."""
    outline = [(-0.05, 0.0), (0.05, 0.0), (0.11, 0.35), (0.12, 0.7), (0.07, 0.95), (0.0, 1.0), (-0.06, 0.95), (-0.08, 0.6)]
    curve = kit.curve([(x, z, 0) for x, z in outline], kit.pick(28, 16, 8))
    shape = [(p.x * radius, p.y * radius) for p in curve]
    tip = [(-0.085 * radius, 0.8 * radius), (0.12 * radius, 0.8 * radius), (0.095 * radius, 0.9 * radius), (-0.075 * radius, 0.9 * radius)]
    for i in range(count):
        turn = base @ Matrix.Rotation(2 * math.pi * i / count, 4, "Y") @ Matrix.Rotation(math.radians(14), 4, "Z")
        put(kit, turn, kit.plate(shape, radius * 0.055, radius * 0.022, 3), look, tint=0.5)
        put(kit, turn, kit.plate(tip, radius * 0.062, radius * 0.02, 1), paint("sunshine", 0.35), tint=0.6)
    lie = base @ Matrix.Rotation(math.radians(90), 4, "X")
    put(kit, lie, kit.lathe([(0.0, radius * 0.27), (radius * 0.07, radius * 0.24), (radius * 0.13, radius * 0.13), (radius * 0.15, 0.0), (radius * 0.15, -radius * 0.08), (0.0, -radius * 0.08)], 36, 60), paint(spinner, 0.25), tint=0.6)


def ground(at=(0, 0, 0), turn=0):
    """Somewhere on the ground, turned about the vertical."""
    return spot(at, (0, 0, turn))


def resized(kit, share):
    """Makes everything that has been added so far larger or smaller about the middle of its foot."""
    grow = Matrix.Scale(share, 4)
    for mesh in {part.data for part in kit.masters}:
        mesh.transform(grow)
    for part in [*kit.masters, *kit.copies]:
        part.matrix_world = grow @ part.matrix_world @ grow.inverted()

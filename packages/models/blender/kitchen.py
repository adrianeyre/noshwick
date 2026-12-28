"""Parts that the Kitchen's models share: gas rings, pan handles, cupboard doors, knobs, hobs and baked goods."""

import math

from mathutils import Matrix, Vector

from kit import material, metal, paint, plain, wood
from school import bar


def enamel(colour, roughness=0.2):
    """Thick glossy enamel, with edges worn pale."""
    return paint(colour, roughness, edges=0.5)


def ceramic(colour="cream", roughness=0.14):
    return paint(colour, roughness, edges=0.15)


def chrome(roughness=0.16):
    return metal("steel", roughness, 0.9)


@material
def crumb(n, colour="#f0cf92", crust="#c98a45", pits=16.0):
    """Baked dough: soft and full of small holes. mask turns it into crust."""
    at = n.attribute("local", vector=True)
    holes = n.noise(at, pits, 2.0)
    broad = n.noise(at, 3.0, 3.0)
    baked = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.5), crust, n.darker(crust, 0.62))
    inside = n.mix(n.smooth(holes, 0.56, 0.72, 0.0, 0.45), colour, n.darker(colour, 0.68))
    shade = n.mix(n.attribute("mask"), inside, baked)
    return n.finish(shade, 0.85, height=holes, bump=0.004, creases=0.3)


@material
def cast_iron(n, colour="charcoal"):
    at = n.attribute("local", vector=True)
    grain = n.noise(at, 70.0, 3.0)
    shade = n.mix(n.smooth(n.noise(at, 4.0, 3.0), 0.4, 0.75, 0.0, 0.35), colour, "#5d5964")
    return n.finish(shade, 0.55, 0.35, height=grain, bump=0.0012, edges=0.55)


@material
def checked(n, first="#fbf1dc", second="#d2473a", width=0.3):
    """Gingham cloth, seen from above: two sets of stripes that cross."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    bands = [n.smooth(n.math("PINGPONG", n.math("ADD", n.math("DIVIDE", split.outputs[axis], width), 100.5), 1.0), 0.47, 0.53) for axis in (0, 1)]
    share = n.math("MULTIPLY", n.math("ADD", *bands), 0.5)
    weave = n.noise(n.attribute("local", vector=True), 60.0, 2.0)
    return n.finish(n.mix(share, first, second), 0.8, height=weave, bump=0.0012, creases=0.35)


def turned(at=(0, 0, 0), degrees=0, axis="Z"):
    return Matrix.Translation(at) @ Matrix.Rotation(math.radians(degrees), 4, axis)


def gas_ring(kit, x, y, radius, high=0.2):
    """A low camping ring that a pan stands on: a round tray, a burner, a trivet with four arms and a knob in front."""
    iron, steel = cast_iron(), chrome(0.3)
    tray = [(0.0, 0.075), (radius * 0.8, 0.075), (radius * 0.86, 0.1), (radius * 0.94, 0.1), (radius * 0.96, 0.05), (radius * 0.86, 0.03), (0.0, 0.03)]
    kit.add(kit.lathe(tray, 48, sharp=50), enamel("barn red"), at=(x, y, 0), tint=0.5, density=0.7)
    kit.add(kit.lathe([(0.0, high * 0.72), (radius * 0.36, high * 0.72), (radius * 0.42, high * 0.62), (radius * 0.4, 0.07)], 32, sharp=45), steel, at=(x, y, 0), tint=0.4, density=0.6)
    for i in range(4):
        a = math.radians(45 + 90 * i)
        way = turned((x, y, 0), 45 + 90 * i)
        kit.add(kit.box((radius * 0.72, 0.05, 0.05), 0.015, 2), iron, matrix=way @ Matrix.Translation((radius * 0.56, 0, high - 0.026)), tint=0.5, density=0.7)
        kit.add(kit.box((0.055, 0.05, high - 0.06), 0.015, 2), iron, matrix=way @ Matrix.Translation((radius * 0.88, 0, high / 2 + 0.02)), tint=0.45, density=0.6)
        kit.add(kit.rod(0.045, 0.045, 14, 0.012), plain("charcoal", 0.8), at=(x + radius * 0.76 * math.cos(a), y + radius * 0.76 * math.sin(a), 0.0225), density=0.4)
    kit.add(kit.rod(0.055, 0.05, 20, 0.014), ceramic(), at=(x, y - radius * 0.95, 0.075), turn=(90, 0, 0), tint=0.7, density=0.8)


def pan_handle(kit, points, look, end, wide=0.075):
    """A flat, softly curved handle with a hole near its end, on a steel neck with two rivets."""
    kit.add(kit.tube(points, [wide * 0.5, wide * 0.62, wide * 0.72, wide * 0.6], segments=18, along=20), look, tint=0.5)
    kit.add(kit.ring(wide * 0.42, 0.014, 22, 8), chrome(0.25), at=end, tint=0.6, density=0.8)


def knob(kit, matrix, radius=0.08, look=None, mark="barn red"):
    """A cooker's knob that points along z of a matrix, with a grip and a mark at the top."""
    kit.add(kit.lathe([(0.0, radius * 0.5), (radius * 0.86, radius * 0.5), (radius, radius * 0.34), (radius, 0.0)], 30, sharp=50), look or ceramic("charcoal", 0.3), matrix=matrix, tint=0.5, density=0.8)
    if kit.detail != "low":
        kit.add(kit.box((radius * 0.34, radius * 1.7, radius * 0.62), radius * 0.12, 2), look or ceramic("charcoal", 0.3), matrix=matrix @ Matrix.Translation((0, 0, radius * 0.7)), tint=0.6, density=0.8)
        kit.add(kit.box((radius * 0.12, radius * 0.7, 0.012), 0.003, 1), paint(mark, 0.3), matrix=matrix @ Matrix.Translation((0, radius * 0.45, radius * 1.02)), tint=0.6, density=0.6)


def upright(at, turn=0):
    """A matrix whose z axis points out of a front that faces -y, or that is turned about the vertical, and whose y axis points up."""
    return turned(at, turn) @ Matrix.Rotation(math.pi / 2, 4, "X")


def handle(kit, matrix, long=0.5, look=None, out=0.09, thick=0.026, sideways=True):
    """A bowed bar handle on a front that faces -y of the matrix. It lies along x, or else stands."""
    look = look or chrome()
    turn = Matrix.Identity(4) if sideways else Matrix.Rotation(math.pi / 2, 4, "Y")
    points = [(-long / 2, 0.01, 0), (-long / 2 + 0.03, -out * 0.8, 0), (-long / 4, -out, 0), (long / 4, -out, 0), (long / 2 - 0.03, -out * 0.8, 0), (long / 2, 0.01, 0)]
    kit.add(kit.tube(points, [thick, thick], segments=14, along=24), look, matrix=matrix @ turn, tint=0.6)
    if kit.detail != "low":
        for x in (-long / 2, long / 2):
            kit.add(kit.rod(thick * 1.7, 0.02, 18, 0.006), look, matrix=matrix @ turn @ Matrix.Translation((x, -0.006, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6, density=0.6)


def panel_door(kit, matrix, wide, high, look, frame=0.13, grip=None, grip_long=0.4, thick=0.07, inset=None):
    """A cupboard door with a raised frame around a sunken panel. It faces -y of the matrix, whose origin is its middle."""
    kit.add(kit.box((wide - frame, thick * 0.5, high - frame), 0.01, 1), inset or look, matrix=matrix @ Matrix.Translation((0, 0.012, 0)), tint=0.42, density=0.8)
    for x in (-1, 1):
        kit.add(kit.box((frame, thick, high), 0.018, 2), look, matrix=matrix @ Matrix.Translation((x * (wide - frame) / 2, 0, 0)), tint=0.55)
    for z in (-1, 1):
        kit.add(kit.box((wide - 2 * frame + 0.01, thick * 0.96, frame), 0.018, 2), look, matrix=matrix @ Matrix.Translation((0, 0, z * (high - frame) / 2)), tint=0.6)
    if grip == "knob":
        kit.add(kit.lathe([(0.0, 0.12), (0.05, 0.112), (0.066, 0.08), (0.05, 0.052), (0.026, 0.04), (0.03, 0.0)], 22, sharp=70), chrome(), matrix=matrix @ Matrix.Translation((wide / 2 - frame / 2, -thick / 2, high * 0.12)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
    elif grip in ("left", "right"):
        x = (wide - frame) / 2 * (-1 if grip == "left" else 1)
        handle(kit, matrix @ Matrix.Translation((x, -thick / 2, high * 0.1)), grip_long, sideways=False)
    elif grip == "top":
        handle(kit, matrix @ Matrix.Translation((0, -thick / 2, (high - frame) / 2)), grip_long)


def drawer(kit, matrix, wide, high, look, grip=0.4, thick=0.07):
    kit.add(kit.box((wide, thick, high), 0.022, 3), look, matrix=matrix, tint=0.55)
    if kit.detail != "low":
        kit.add(kit.box((wide - 0.16, thick * 0.5, high - 0.16), 0.01, 1), look, matrix=matrix @ Matrix.Translation((0, -thick * 0.33, 0)), tint=0.45, density=0.8)
    handle(kit, matrix @ Matrix.Translation((0, -thick / 2 - 0.008, 0)), grip)


def burner(kit, at, radius):
    """One burner of a hob: a ring, a cap and an iron grid with four arms."""
    x, y, z = at
    kit.add(kit.lathe([(0.0, 0.07), (radius * 0.4, 0.07), (radius * 0.46, 0.05), (radius * 0.52, 0.04), (radius * 0.52, 0.0)], 28, sharp=50), cast_iron(), at=at, tint=0.4, density=0.7)
    kit.add(kit.lathe([(radius * 0.54, 0.0), (radius * 0.56, 0.022), (radius * 0.8, 0.022), (radius * 0.82, 0.0)], 32, sharp=50), chrome(0.3), at=at, tint=0.5, density=0.6)
    for i in range(4):
        way = turned((x, y, z), 45 + 90 * i)
        kit.add(kit.box((radius * 0.78, 0.045, 0.045), 0.014, 2), cast_iron(), matrix=way @ Matrix.Translation((radius * 0.72, 0, 0.115)), tint=0.55, density=0.7)
        if kit.detail != "low":
            kit.add(kit.box((0.045, 0.045, 0.11), 0.012, 1), cast_iron(), matrix=way @ Matrix.Translation((radius * 1.06, 0, 0.06)), tint=0.5, density=0.6)


def oven_door(kit, matrix, wide, high, look, glass_look):
    """A door with a wide dark window and a long bar to open it. It faces -y of the matrix."""
    kit.add(kit.box((wide, 0.1, high), 0.04, 4), look, matrix=matrix, tint=0.55)
    kit.add(kit.box((wide * 0.76, 0.05, high * 0.5), 0.05, 4), cast_iron(), matrix=matrix @ Matrix.Translation((0, -0.036, -high * 0.06)), tint=0.35)
    kit.add(kit.box((wide * 0.68, 0.05, high * 0.41), 0.04, 4), glass_look, matrix=matrix @ Matrix.Translation((0, -0.046, -high * 0.06)), tint=0.5)
    handle(kit, matrix @ Matrix.Translation((0, -0.05, high * 0.36)), wide * 0.8, out=0.13, thick=0.035)


def fruit(kit, at, size, colour, stalk=True, turn=0):
    """An apple, or another round fruit."""
    r = size / 2
    profile = [(0.0, r * 0.68), (r * 0.16, r * 0.74), (r * 0.42, r * 0.92), (r * 0.76, r * 0.74), (r * 0.98, r * 0.2), (r * 0.94, -r * 0.3), (r * 0.66, -r * 0.78), (r * 0.3, -r * 0.94), (0.0, -r * 0.84)]
    if kit.detail == "low":
        profile = [profile[0], profile[3], profile[5], profile[-1]]
    kit.add(kit.lathe(profile, 24, sharp=180), paint(colour, 0.26, edges=0), at=at, turn=(8, 0, turn), tint=0.4 + (turn % 90) / 250)
    if stalk and kit.detail != "low":
        kit.add(kit.tube([(at[0], at[1], at[2] + r * 0.6), (at[0] + r * 0.12, at[1], at[2] + r * 1.2)], [r * 0.07, r * 0.09], segments=7, along=3), plain("dark oak", 0.8), density=0.5)


def legs(kit, spots, high, look, top=0.1, foot=0.065, z=0.0):
    """Turned wooden legs, each from its foot at (x, y) up to a height."""
    profile = [(0.0, high), (top, high), (top, high * 0.84), (top * 0.8, high * 0.82), (top * 1.05, high * 0.77), (top * 0.78, high * 0.72), (top * 0.98, high * 0.5), (foot * 1.05, high * 0.16), (foot * 1.4, high * 0.1), (foot, high * 0.04), (foot * 0.9, 0.0), (0.0, 0.0)]
    if kit.detail == "low":
        profile = [profile[0], profile[1], profile[6], profile[-2], profile[-1]]
    first = kit.add(kit.lathe(profile, 24, sharp=60), look, at=(*spots[0], z), tint=0.5, grain=2)
    # The copies share the first one's texture, which is dark where the frame hides it, so that side faces the middle on each.
    middle = [sum(spot[axis] for spot in spots) / len(spots) for axis in (0, 1)]
    quarter = lambda x, y: round((math.atan2(y - middle[1], x - middle[0]) - math.pi / 4) / (math.pi / 2))
    home = Matrix.Translation((*spots[0], 0)).inverted()
    kit.repeat(first, [Matrix.Translation((x, y, 0)) @ Matrix.Rotation((quarter(x, y) - quarter(*spots[0])) * math.pi / 2, 4, "Z") @ home for x, y in spots[1:]])


def splashback(kit, x, y, z, wide, high, first="cream", second="duck egg", size=0.42):
    """Glazed tiles on a wall that faces -y, in a pattern of two colours. x, y and z are the middle of its face."""
    columns, rows = max(1, round(wide / size)), max(1, round(high / size))
    if kit.detail == "low":
        kit.add(kit.box((wide, 0.05, high), 0.01, 1), ceramic(first), at=(x, y, z), tint=0.5, density=0.8)
        return
    w, h = wide / columns, high / rows
    kit.add(kit.box((wide, 0.03, high), 0.004, 1), plain("#cbbba2", 0.9), at=(x, y + 0.02, z), tint=0.5, density=0.3)
    masters = {}
    for i in range(columns):
        for j in range(rows):
            spot = Vector((x - wide / 2 + (i + 0.5) * w, y, z - high / 2 + (j + 0.5) * h))
            # Four of each colour, each with its own shade, so that no two neighbours match.
            key = (second if (i * 2 + j * 3) % 5 == 0 else first, (i * 7 + j * 3) % 4)
            if key in masters:
                place, part = masters[key]
                kit.repeat(part, [Matrix.Translation(spot - place)])
            else:
                part = kit.add(kit.box((w - 0.022, 0.045, h - 0.022), 0.012, 1), ceramic(key[0]), at=spot, tint=0.35 + 0.1 * key[1], density=0.8)
                masters[key] = (spot, part)


def towel(kit, matrix, wide, high, first="cream", second="barn red"):
    """A tea towel folded over a rail, with two stripes. It hangs from the matrix's origin and faces -y."""
    steps = kit.pick(12, 7, 4)
    outline = [(-wide / 2 + wide * i / steps, 0.02 * math.sin(i * 1.9)) for i in range(steps + 1)]
    for drop, front, share in ((high, -0.045, 1.0), (high * 0.8, 0.045, 1.0)):
        vertices, faces = [], []
        for lift in (0.0, 0.018):
            for level in (0.03, -drop):
                vertices += [(x * share, front + (y if level < 0 else y * 0.3) + lift, level) for x, y in outline]
        row = steps + 1
        for i in range(steps):
            faces += [(i, i + 1, row + i + 1, row + i), (2 * row + i, 3 * row + i, 3 * row + i + 1, 2 * row + i + 1), (row + i, row + i + 1, 3 * row + i + 1, 3 * row + i), (i, 2 * row + i, 2 * row + i + 1, i + 1)]
        faces += [(0, row, 3 * row, 2 * row), (row - 1, 3 * row - 1, 4 * row - 1, 2 * row - 1)]
        kit.add(kit.mesh(vertices, faces), plain(first, 0.85, 50.0, 0.001), matrix=matrix, tint=0.6)
    kit.add(kit.tube([(-wide / 2, 0, 0.03), (wide / 2, 0, 0.03)], [0.055, 0.055], segments=14, along=2), plain(first, 0.85, 50.0, 0.001), matrix=matrix, tint=0.6)
    for z, thick in ((-high * 0.74, 0.05), (-high * 0.84, 0.025)):
        # The stripes follow the folds.
        band = [(x, -0.045 + y * (0.3 + 0.7 * (0.03 - z - level) / (0.03 + high)) + lift, z + level) for lift in (-0.006, 0.024) for level in (-thick / 2, thick / 2) for x, y in outline]
        faces = [(a + i, a + i + 1, b + i + 1, b + i) for a, b in ((0, row), (2 * row, 3 * row), (0, 2 * row), (row, 3 * row)) for i in range(steps)]
        faces += [(i, row + i, 3 * row + i, 2 * row + i) for i in (0, steps)]
        kit.add(kit.mesh(band, faces), plain(second, 0.85, 50.0, 0.001), matrix=matrix, tint=0.5, density=0.8)


def cloth(kit, wide, deep, drop, top, look, corner=0.1, waves=0.035):
    """A tablecloth: flat on top, with sides that hang in soft folds. top is the height of its upper face."""
    count = kit.pick(120, 64, 32)
    rings = kit.pick([0.0, 0.04, 0.25, 0.6, 1.0], [0.0, 0.05, 0.5, 1.0], [0.0, 1.0])
    vertices, faces = [(0, 0, top)], []
    for level, share in enumerate(rings):
        for i in range(count):
            a = 2 * math.pi * i / count
            c, s = math.cos(a), math.sin(a)
            power = 0.35 if corner < 1 else 1.0
            x, y = wide / 2 * math.copysign(abs(c) ** power, c), deep / 2 * math.copysign(abs(s) ** power, s)
            fold = waves * share * (1 + math.sin(a * 22)) if share > 0.03 else 0.0
            flare = 1 + (fold + 0.012 * min(1, level)) / max(wide, deep) * 2
            vertices.append((x * flare, y * flare, top - drop * share))
    for i in range(count):
        faces.append((0, 1 + i, 1 + (i + 1) % count))
        for ring in range(len(rings) - 1):
            a, b = 1 + ring * count, 1 + (ring + 1) * count
            faces.append((a + i, b + i, b + (i + 1) % count, a + (i + 1) % count))
    data = kit.mesh(vertices, faces)
    if data.polygons[0].normal.z < 0:
        data.flip_normals()
    data.set_sharp_from_angle(angle=math.radians(75))
    kit.double_sided = True
    kit.add(data, look, tint=0.5, shelter=0.5)


def jar(kit, at, radius, high, colour, lid="barn red"):
    """A glass jar full of something, with a label and a round lid. at is the middle of its foot."""
    x, y, z = at
    top = high * 0.84
    kit.add(kit.lathe([(0.0, 0.0), (radius * 0.9, 0.0), (radius, radius * 0.14), (radius, top * 0.86), (radius * 0.78, top), (0.0, top)], 28, sharp=60), paint(colour, 0.12, edges=0.2), at=at, tint=0.5)
    kit.add(kit.lathe([(0.0, high), (radius * 0.8, high), (radius * 0.88, high * 0.98), (radius * 0.88, top * 0.98), (0.0, top * 0.98)], 28, sharp=60), enamel(lid), at=at, tint=0.55, density=0.8)
    if kit.detail != "low":
        kit.add(kit.box((radius * 1.1, 0.03, top * 0.36), 0.01, 1), plain("cream", 0.8), at=(x, y - radius * 0.98, z + top * 0.44), tint=0.7, density=0.8)


def standing_plate(kit, at, size, colour="cream", rim="sky", lean=12):
    """A plate that stands on its edge against a wall behind it. at is where its lowest edge rests."""
    r = size / 2
    way = Matrix.Translation(at) @ Matrix.Rotation(math.radians(-lean), 4, "X") @ Matrix.Translation((0, 0, r)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    kit.add(kit.lathe([(0.0, 0.03), (r * 0.6, 0.03), (r * 0.68, 0.05), (r * 0.8, 0.066), (r * 0.78, 0.04), (0.0, 0.01)], 40, sharp=50), ceramic(colour), matrix=way, tint=0.6)
    kit.add(kit.lathe([(r * 0.8, 0.066), (r * 0.98, 0.09), (r, 0.075), (r * 0.62, 0.0), (0.0, 0.0)], 40, sharp=50), ceramic(rim), matrix=way, tint=0.5)


def small_cup(kit, at, radius, high, colour, turn=0):
    """A mug seen from a distance, such as on a shelf or a hook."""
    x, y, z = at
    kit.add(kit.lathe([(0.0, 0.0), (radius * 0.86, 0.0), (radius, radius * 0.2), (radius, high), (radius * 0.84, high), (radius * 0.8, high * 0.3), (0.0, high * 0.3)], 28, sharp=50), ceramic(colour), at=at, tint=0.55)
    a = math.radians(turn)
    loop = [(radius * 0.92, high * 0.82), (radius * 1.6, high * 0.78), (radius * 1.6, high * 0.3), (radius * 0.92, high * 0.24)]
    kit.add(kit.tube([(x + r * math.cos(a), y + r * math.sin(a), z + h) for r, h in loop], [radius * 0.16, radius * 0.16], segments=12, along=16), ceramic(colour), tint=0.55, density=0.8)


def fruit_bowl(kit, at, radius, look):
    """A broad bowl heaped with fruit."""
    x, y, z = at
    kit.add(kit.lathe([(0.0, 0.02), (radius * 0.4, 0.0), (radius * 0.44, radius * 0.08), (radius * 0.8, radius * 0.26), (radius, radius * 0.56), (radius * 0.96, radius * 0.6), (radius * 0.9, radius * 0.54), (radius * 0.6, radius * 0.26), (0.0, radius * 0.2)], 48, sharp=50), look, at=at, tint=0.55)
    size = radius * 0.62
    for i, colour in enumerate(("#d8362b", "#f39b26", "#8fbe3c", "#e8b52e", "#d8362b", "#8fbe3c")):
        a = 2 * math.pi * i / 6
        fruit(kit, (x + radius * 0.54 * math.cos(a), y + radius * 0.54 * math.sin(a), z + radius * 0.6), size, colour, turn=61 * i)
    fruit(kit, (x, y, z + radius * 0.92), size * 1.04, "#f39b26", turn=20)


def pot(kit, at, radius, high, colour, lid=True):
    """A saucepan with two short handles and a lid, for a hob."""
    x, y, z = at
    look = enamel(colour)
    kit.add(kit.lathe([(0.0, 0.0), (radius * 0.94, 0.0), (radius, radius * 0.1), (radius, high), (radius * 1.05, high + 0.02), (radius * 0.94, high + 0.03), (radius * 0.9, high * 0.7), (0.0, high * 0.7)], 44, sharp=50), look, at=at, tint=0.5)
    for way in (-1, 1):
        loop = [(way * radius * 0.96, -radius * 0.28, high * 0.76), (way * radius * 1.28, -radius * 0.2, high * 0.8), (way * radius * 1.28, radius * 0.2, high * 0.8), (way * radius * 0.96, radius * 0.28, high * 0.76)]
        kit.add(kit.tube([(x + a, y + b, z + c) for a, b, c in loop], [radius * 0.08, radius * 0.08], segments=12, along=16), look, tint=0.6, density=0.8)
    if lid:
        kit.add(kit.lathe([(radius * 0.9, high), (radius * 1.02, high + 0.03), (radius * 0.96, high + 0.07), (radius * 0.55, high + radius * 0.26), (0.0, high + radius * 0.32)], 44, sharp=50), look, at=at, tint=0.6)
        kit.add(kit.lathe([(radius * 0.1, 0.0), (radius * 0.1, radius * 0.1), (radius * 0.2, radius * 0.16), (radius * 0.18, radius * 0.27), (0.0, radius * 0.3)], 22, sharp=60), ceramic("charcoal", 0.3), at=(x, y, z + high + radius * 0.3), tint=0.6, density=0.8)


def feet(kit, wide, deep, look=None, high=0.12, y=0.0):
    """A dark plinth, set back from the front, that a cupboard or an appliance stands on."""
    kit.add(kit.box((wide, deep, high), 0.015, 1), look or plain("charcoal", 0.75), at=(0, y, high / 2), tint=0.4, density=0.3)

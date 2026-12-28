"""Parts that the Bedroom's models share: printed cloth, cushions, folded sheets, drawers, knobs, legs and stars."""

import math

from mathutils import Vector

from kit import material, paint, wood
from shop import put


# Cloth. Prints are laid on a model from above, the front or the side, whichever a surface faces.


def _flat(n):
    """Where a point is on the plane that its surface faces, as two numbers."""
    split, facing = (n.tree.nodes.new("ShaderNodeSeparateXYZ") for _ in range(2))
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    n.set(facing.inputs[0], n.add("ShaderNodeNewGeometry", output="Normal"))
    x, y, z = (n.math("ABSOLUTE", facing.outputs[i]) for i in range(3))
    side = n.math("MULTIPLY", n.math("GREATER_THAN", x, y), n.math("GREATER_THAN", x, z))
    top = n.math("MULTIPLY", n.math("GREATER_THAN", z, x), n.math("GREATER_THAN", z, y))

    def choose(share, a, b):
        return n.math("ADD", n.math("MULTIPLY", share, b), n.math("MULTIPLY", n.math("SUBTRACT", 1.0, share), a))

    px, py, pz = split.outputs
    return choose(side, px, py), choose(top, pz, py)


def _cell(n, value, size):
    """Which cell of a grid a number is in, and how far it is from that cell's middle, from -0.5 to 0.5."""
    place = n.math("ADD", n.math("DIVIDE", value, size), 100.5)
    index = n.math("FLOOR", place)
    return index, n.math("SUBTRACT", n.math("SUBTRACT", place, index), 0.5)


def _cloth(n, shade, height=None, bump=0.0009, roughness=0.86):
    weave = n.noise(n.attribute("local", vector=True), 26.0, 2.0)
    broad = n.smooth(n.noise(n.attribute("local", vector=True), 3.0, 2.0), 0.35, 0.7, 0.0, 0.16)
    shade = n.mix(broad, shade, n.darker(shade, 0.78))
    if height is not None:
        weave = n.math("ADD", n.math("MULTIPLY", weave, 0.12), height)
    return n.finish(shade, roughness, height=weave, bump=bump, creases=0.45)


@material
def dots(n, colour, second="cream", apart=0.24, radius=0.24, around=0):
    """Cloth with round spots in staggered rows. radius is a share of the space between them.
    `around` is how many go round the z axis, for a lampshade."""
    u, v = _flat(n)
    if around:
        split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
        n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
        u, v = n.math("MULTIPLY", n.math("ARCTAN2", split.outputs[1], split.outputs[0]), around * apart / (2 * math.pi)), split.outputs[2]
    row, y = _cell(n, v, apart)
    _, x = _cell(n, n.math("ADD", u, n.math("MULTIPLY", n.math("MODULO", row, 2.0), apart / 2)), apart)
    away = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", y, y)))
    return _cloth(n, n.mix(n.smooth(away, radius + 0.03, radius - 0.03), colour, second))


@material
def bands(n, colour, second="cream", apart=0.3, share=0.5, axis=0):
    """Striped cloth. share is how much of each repeat has the second colour."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    _, x = _cell(n, split.outputs[axis], apart)
    return _cloth(n, n.mix(n.smooth(n.math("ABSOLUTE", x), share / 2 + 0.02, share / 2 - 0.02), colour, second))


@material
def checks(n, colour, second="cream", apart=0.3):
    """Gingham: two sets of bands that are darkest where they cross."""
    u, v = _flat(n)
    across, up = (n.smooth(n.math("ABSOLUTE", _cell(n, value, apart)[1]), 0.27, 0.23, 0.0, 0.5) for value in (u, v))
    return _cloth(n, n.mix(n.math("ADD", across, up), second, colour))


@material
def patchwork(n, colours, size=0.42, bump=0.012, laid=False):
    """A quilt of four colours of square, padded between its seams. With `laid`, the mesh has an attribute "cloth" with
    where each point is on the quilt when it is spread out flat, so that a heap doesn't stretch it."""
    u, v = _flat(n)
    if laid:
        split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
        n.set(split.inputs[0], n.attribute("cloth", vector=True))
        u, v = split.outputs[0], split.outputs[1]
    (i, x), (j, y) = _cell(n, u, size), _cell(n, v, size)
    turn = n.math("MODULO", n.math("ADD", i, n.math("MULTIPLY", j, 2.0)), 4.0)
    shade = colours[0]
    for k in (1, 2, 3):
        shade = n.mix(n.math("GREATER_THAN", turn, k - 0.5), shade, colours[k])
    edge = n.math("MAXIMUM", n.math("ABSOLUTE", x), n.math("ABSOLUTE", y))
    # A ring in every other square.
    away = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", y, y)))
    ring = n.math("MULTIPLY", n.smooth(away, 0.27, 0.24), n.math("LESS_THAN", n.math("MODULO", n.math("ADD", i, j), 2.0), 0.5))
    shade = n.mix(ring, shade, "cream")
    shade = n.mix(n.smooth(edge, 0.455, 0.49, 0.0, 0.5), shade, n.darker(shade, 0.6))
    return _cloth(n, shade, n.smooth(edge, 0.5, 0.3), bump)


@material
def quilted(n, colour, size=0.4, bump=0.014):
    """Plain cloth padded in diamonds."""
    u, v = _flat(n)
    _, a = _cell(n, n.math("ADD", u, v), size)
    _, b = _cell(n, n.math("SUBTRACT", u, v), size)
    edge = n.math("MAXIMUM", n.math("ABSOLUTE", a), n.math("ABSOLUTE", b))
    shade = n.mix(n.smooth(edge, 0.45, 0.49, 0.0, 0.35), colour, n.darker(colour, 0.7))
    return _cloth(n, shade, n.smooth(edge, 0.5, 0.25), bump)


@material
def fur(n, colour="#b9783f", light="#d9a066"):
    """The short, soft pile of a cuddly toy."""
    at = n.attribute("local", vector=True)
    pile = n.noise(at, 24.0, 2.0, 0.6)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.35, 0.7), colour, light)
    shade = n.mix(n.smooth(pile, 0.55, 0.35, 0.0, 0.25), shade, n.darker(colour, 0.75))
    return n.finish(shade, 0.92, height=pile, bump=0.006, creases=0.6)


@material
def wicker(n, colour="straw", size=0.11):
    """Woven cane: short bars that go over and under each other."""
    u, v = _flat(n)
    row, y = _cell(n, v, size * 0.62)
    _, x = _cell(n, n.math("ADD", u, n.math("MULTIPLY", n.math("MODULO", row, 2.0), size)), size * 2)
    arch = n.math("COSINE", n.math("MULTIPLY", x, 5.6))
    cane = n.math("MULTIPLY", n.smooth(n.math("ABSOLUTE", y), 0.5, 0.18), n.smooth(arch, -1.0, 0.7))
    shade = n.mix(cane, n.darker(colour, 0.5), n.mix(n.smooth(n.noise(n.attribute("local", vector=True), 5.0, 2.0), 0.35, 0.7), colour, "#d9a552"))
    return n.finish(shade, 0.72, height=cane, bump=0.016, creases=0.45)


@material
def wallpaper(n, colour="duck egg", second="cream", apart=0.5):
    """Broad pale stripes with small flowers on them."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    px, _, pz = split.outputs
    _, x = _cell(n, px, apart)
    shade = n.mix(n.smooth(n.math("ABSOLUTE", x), 0.26, 0.24), colour, second)
    _, z = _cell(n, pz, apart)
    away = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", z, z)))
    angle = n.math("ARCTAN2", z, x)
    petals = n.math("ADD", 0.082, n.math("MULTIPLY", n.math("COSINE", n.math("MULTIPLY", angle, 5.0)), 0.026))
    shade = n.mix(n.math("LESS_THAN", away, petals), shade, "#eb8f86")
    shade = n.mix(n.math("LESS_THAN", away, 0.032), shade, "sunshine")
    return n.finish(shade, 0.85, creases=0.3)


@material
def silver(n, low=0.7, high=3.4, streaks=((-1.02, 0.17), (-1.42, 0.07))):
    """A mirror as it is drawn in a picture book: a pale sky with two soft streaks of light.
    `streaks` are where they cross the glass, and half their width."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    x, _, z = split.outputs
    slant = n.math("ADD", n.math("MULTIPLY", x, 0.8), n.math("MULTIPLY", z, -0.6))
    shade = n.mix(n.smooth(z, low, high), "#8fbfd0", "#cfe9ee")
    for middle, half in streaks:
        near = n.math("ABSOLUTE", n.math("SUBTRACT", slant, middle))
        shade = n.mix(n.smooth(near, half + 0.02, half - 0.02, 0.0, 0.75), shade, "#f6fdff")
    return n.finish(shade, 0.12, 0.1, creases=0.2)


# Shapes.


def sparing(kit, share):
    """Makes every curve from here on of fewer segments, for small models with many round parts."""
    share, least = (share * 0.7, 4) if kit.detail == "low" else (share, 5)
    before = kit.steps
    kit.steps = lambda up_close, fewest=3: max(min(fewest, least), before(up_close * share, 1))


def star(radius, inner=0.5, turn=0.0):
    """The outline of a star with five soft points, for `kit.plate`."""
    points = []
    for i in range(10):
        r, angle = radius * (1 if i % 2 == 0 else inner), math.pi / 2 + math.pi * i / 5 + math.radians(turn)
        points.append((r * math.cos(angle), r * math.sin(angle)))
    return points


def heart(size, count=28):
    """The outline of a heart, about `size` wide, for `kit.plate`."""
    points = []
    for i in range(count):
        a = 2 * math.pi * i / count + 0.02
        points.append((size / 32 * 16 * math.sin(a) ** 3, size / 32 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))))
    return points


def cushion(kit, size, segments=22, waist=0.05, full=0.42):
    """A stuffed cushion that lies flat: thin at its edges, with four soft corners and slightly hollow sides."""
    w, d, h = size
    count = kit.steps(segments, 6)
    share = [math.sin(math.pi / 2 * (2 * i / count - 1)) for i in range(count + 1)]
    vertices, faces = [], []
    for way in (1, -1):
        for v in share:
            for u in share:
                x = u * (1 - waist * (1 - v * v) * u * u)
                y = v * (1 - waist * (1 - u * u) * v * v)
                puff = max(0.0, (1 - u**4) * (1 - v**4)) ** full
                vertices.append((x * w / 2, y * d / 2, way * h / 2 * puff))
    row = count + 1
    for sheet in (0, row * row):
        for i in range(count):
            for j in range(count):
                a = sheet + i * row + j
                faces.append((a, a + 1, a + row + 1, a + row))
    data = kit.mesh(vertices, faces)
    # Both halves are flat at the seam, which can leave some faces inside out.
    for face in data.polygons:
        if face.normal.z * face.center.z < 0:
            face.flip()
    return data


def sheet(kit, shape, thick, across=24, along=24, least=5):
    """A piece of cloth of one thickness. shape(u, v), each from 0 to 1, is a point on its upper side."""
    nu, nv = kit.steps(across, least), kit.steps(along, least)
    top = [[Vector(shape(i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
    vertices, below = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            a = top[j][min(i + 1, nu)] - top[j][max(i - 1, 0)]
            b = top[min(j + 1, nv)][i] - top[max(j - 1, 0)][i]
            vertices.append(top[j][i])
            below.append(top[j][i] - a.cross(b).normalized() * thick)
    row, under = nu + 1, len(vertices)
    faces = []
    for j in range(nv):
        for i in range(nu):
            a = j * row + i
            faces += [(a, a + 1, a + row + 1, a + row), (under + a, under + a + row, under + a + row + 1, under + a + 1)]
    rim = list(range(row)) + [j * row + nu for j in range(1, nv + 1)] + [nv * row + i for i in range(nu - 1, -1, -1)] + [j * row for j in range(nv - 1, 0, -1)]
    faces += [(a, under + a, under + b, b) for a, b in zip(rim, rim[1:] + rim[:1])]
    data = kit.mesh([tuple(v) for v in vertices + below], faces)
    data.set_sharp_from_angle(angle=math.radians(65))
    return data


def folded(kit, base, size, look, lining=None, tint=0.55):
    """A folded piece of clothing: soft layers that meet in a round fold at the front (-y)."""
    w, d, h = size
    each = h / 2
    for i in range(2):
        put(kit, base, kit.box((w - 0.03 * i, d - 0.05, each * 1.02), each * 0.46, 4), look, (0.008 * i, 0.02, each * (i + 0.5)), tint=tint + 0.06 * i, grain=0)
    # The fold hides where the layers meet.
    fold = kit.rod(h * 0.5, w * 0.985, 20, h * 0.16)
    put(kit, base, fold, look, (0, -d / 2 + h * 0.5, h * 0.5), (0, 90, 0), tint=tint, grain=2)
    if lining:
        put(kit, base, kit.box((w * 0.9, d * 0.5, 0.02), 0.008, 1), lining, (0, 0.12, h * 0.5), tint=0.5)


# Furniture.


def knob(kit, base, radius=0.06, look=None, detailed=True):
    """A round knob that points along -y from the origin of `base`."""
    look = look or paint("cream", 0.3)
    r = radius
    outline = [(0.0, 0.0), (r * 0.62, 0.0), (r * 0.5, r * 0.55), (r * 0.95, r * 0.95), (r, r * 1.35), (r * 0.72, r * 1.75), (0.0, r * 1.9)]
    put(kit, base, kit.lathe(outline if kit.detail != "low" else [(0.0, 0.0), (r * 0.7, 0.0), (r, r * 1.3), (0.0, r * 1.9)], 24 if detailed else 14, sharp=60), look, turn=(90, 0, 0), tint=0.6, density=0.8)


def panel(kit, base, wide, high, look, inside=None, deep=0.06, border=0.09, radius=0.022):
    """A drawer's or door's front: a board with a raised border around a sunk panel. It faces -y, centred on `base`."""
    inside = inside or look
    put(kit, base, kit.box((wide, deep * 0.6, high), radius * 0.6, 2), inside, (0, -deep * 0.3, 0), tint=0.55, grain=0 if wide > high else 2)
    for side in (-1, 1):
        put(kit, base, kit.box((wide, deep, border), radius, 3), look, (0, -deep / 2, side * (high - border) / 2), tint=0.5, grain=0)
        put(kit, base, kit.box((border, deep * 0.97, high - border), radius, 3), look, (side * (wide - border) / 2, -deep * 0.485, 0), tint=0.6, grain=2)


def foot(kit, at, radius=0.09, high=0.2, look=None):
    """A round bun foot."""
    r, h = radius, high
    kit.add(kit.lathe([(0.0, 0.0), (r * 0.6, 0.0), (r * 0.95, h * 0.22), (r, h * 0.45), (r * 0.8, h * 0.75), (r * 0.62, h * 0.85), (r * 0.75, h), (0.0, h)], 24, sharp=60), look or wood("oak"), at=at, tint=0.5)

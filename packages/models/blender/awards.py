"""Parts that the achievements' models share: the plinth that each one stands on, gold, stars, food and magnifying glasses."""

import math

import bpy
from mathutils import Matrix, Vector

from kit import material, metal, paint, plain, wood

# How high the top of the plinth is, which is where every sculpture starts.
TOP = 0.3
# How wide the enamel on top of it is, from the middle.
STAGE = 0.4


def gold(roughness=0.2):
    return metal("#f4b531", roughness, 0.88)


def place(at=(0, 0, 0), x=0.0, y=0.0, z=0.0, size=1.0):
    """A matrix from a place, turns in degrees and a size. It turns about x first and z last."""
    turn = Matrix.Rotation(math.radians(z), 4, "Z") @ Matrix.Rotation(math.radians(y), 4, "Y") @ Matrix.Rotation(math.radians(x), 4, "X")
    return Matrix.Translation(at) @ turn @ Matrix.Diagonal((size, size, size, 1))


class Group:
    """Adds parts to a kit as if they stood at the origin, and puts them all where the matrix says."""

    def __init__(self, kit, matrix):
        self.kit, self.matrix = kit, matrix

    def add(self, mesh, look, *, at=(0, 0, 0), turn=(0, 0, 0), matrix=None, **options):
        own = matrix if matrix is not None else place(at, *turn)
        return self.kit.add(mesh, look, matrix=self.matrix @ own, **options)

    def copies(self, mesh, look, places, **options):
        """One part in many places, which share its texture."""
        first = self.add(mesh, look, matrix=places[0], **options)
        back = (self.matrix @ places[0]).inverted()
        self.kit.repeat(first, [self.matrix @ each @ back for each in places[1:]])


def everything(kit):
    return Group(kit, Matrix.Identity(4))


def plinth(kit, enamel):
    """A turned walnut foot with gold bands, a ring of beads, a name plate with a star, and coloured enamel on top."""
    group, shine = everything(kit), gold()
    foot = [(0.0, 0.0), (0.49, 0.0), (0.5, 0.012), (0.5, 0.062), (0.488, 0.08), (0.462, 0.088), (0.45, 0.1), (0.44, 0.13), (0.432, 0.17), (0.432, 0.215), (0.44, 0.232), (0.0, 0.232)]
    if kit.detail == "low":
        foot = [foot[i] for i in (0, 2, 3, 5, 9, 11)]
    group.add(kit.lathe(foot, 96, sharp=50, radius=0.004), wood("#6e3f25", roughness=0.34), tint=0.5, grain=0)
    group.add(kit.ring(0.468, 0.0135, 96, 12), shine, at=(0, 0, 0.09), tint=0.6)
    rim = [(0.39, 0.225), (0.446, 0.225), (0.458, 0.236), (0.46, 0.252), (0.452, 0.268), (0.436, 0.278), (0.42, 0.286), (0.408, 0.298), (0.4, 0.302), (0.392, 0.296), (0.39, 0.225)]
    if kit.detail == "low":
        rim = [rim[i] for i in (0, 1, 3, 5, 8, 10)]
    group.add(kit.lathe(rim, 96, sharp=60), shine, tint=0.6)
    group.add(kit.lathe([(0.0, TOP), (0.2, TOP - 0.001), (0.36, TOP - 0.004), (0.396, TOP - 0.01), (0.396, 0.24), (0.0, 0.24)], 80, sharp=60), paint(enamel, 0.2, edges=0.0), tint=0.5)
    if kit.detail != "low":
        count = kit.pick(56, 28, 0)
        beads = [place((0.462 * math.cos(a), 0.462 * math.sin(a), 0.216)) for a in [2 * math.pi * i / count for i in range(count)]]
        group.copies(kit.ball((0.03, 0.03, 0.03), 10), shine, beads, tint=0.7)
    plate = [(0.118 * math.cos(a) * (1 + 0.1 * math.cos(2 * a)), 0.046 * math.sin(a)) for a in [2 * math.pi * i / kit.steps(40, 10) for i in range(kit.steps(40, 10))]]
    group.add(kit.plate(plate, 0.04, 0.008, 3), shine, at=(0, -0.44, 0.152), turn=(-4, 0, 0), tint=0.7)
    group.add(kit.plate(star_line(0.034), 0.02, 0.005, 2), paint(enamel, 0.25), at=(0, -0.462, 0.151), turn=(-4, 0, 0), tint=0.6)


def star_line(radius, inner=0.5, points=5):
    """The outline of a star, for `kit.plate`."""
    return [(r * math.sin(math.pi / points * i), r * math.cos(math.pi / points * i)) for i in range(points * 2) for r in [radius if i % 2 == 0 else radius * inner]]


def star(kit, radius, deep, inner=0.5, points=5, soft=0.012):
    """A solid star that rises to a ridge along each arm. It faces -y."""
    line = star_line(radius, inner, points)
    vertices = [(0, -deep, 0), (0, deep, 0), *[(x, 0, z) for x, z in line]]
    faces = []
    for i in range(len(line)):
        a, b = 2 + i, 2 + (i + 1) % len(line)
        faces += [(0, a, b), (1, b, a)]
    return kit.soften(kit.mesh(vertices, faces, smooth=False), soft, 3, 12)


def bolt_line(high):
    """The outline of a flash of lightning."""
    return [(x * high, z * high) for x, z in [(0.06, 0.5), (-0.27, -0.06), (-0.045, -0.06), (-0.13, -0.5), (0.27, 0.12), (0.05, 0.12), (0.22, 0.5)]]


def disc(radius, high, soft, steps=4):
    """The line of a round, flat thing with a soft edge, standing on z = 0, for `kit.lathe`."""
    top = [(radius - soft + soft * math.sin(a), high - soft + soft * math.cos(a)) for a in [math.pi / 2 * i / steps for i in range(steps + 1)]]
    return [(0.0, high), *top, *[(r, high - z) for r, z in reversed(top)], (0.0, 0.0)]


def leaf(kit, long, wide, curl=0.25):
    """A pointed leaf along +x that is folded along its middle and curls down."""
    along, across = kit.pick(16, 8, 5), kit.pick(4, 2, 1)
    vertices, faces, mask = [], [], []
    for i in range(along + 1):
        share = i / along
        half = wide / 2 * math.sin(math.pi * share**0.75) ** 0.85 + 0.0012
        for j in range(-across, across + 1):
            side = j / across
            vertices.append((long * share, half * side, long * curl * (math.sin(math.pi * share * 0.8) - share * 0.5) + abs(side) * half * 0.35))
            mask.append(max(0.0, 1 - abs(side) * 3.5))
    row = 2 * across + 1
    for i in range(along):
        for j in range(row - 1):
            faces.append((i * row + j, (i + 1) * row + j, (i + 1) * row + j + 1, i * row + j + 1))
    data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.012, "offset": 0.0}))
    data.shade_smooth()
    veins = [min(zip(vertices, mask), key=lambda pair: (Vector(pair[0]) - v.co).length_squared)[1] for v in data.vertices]
    return data, veins


@material
def leaf_skin(n, dark="deep leaf", light="leaf"):
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 7.0, 3.0), 0.3, 0.7), dark, light)
    shade = n.mix(n.smooth(n.attribute("mask"), 0.55, 0.95, 0.0, 0.65), shade, "#cfe08e")
    return n.finish(shade, 0.42, height=n.attribute("mask"), bump=0.003, creases=0.25)


@material
def fruit(n, colour, streak, roughness=0.24):
    """The waxy skin of a fruit, with fine streaks from top to bottom. The mask fades it to its second colour."""
    at = n.attribute("local", vector=True)
    lines = n.noise(n.stretch(at, (1.2, 16.0, 16.0)), 2.4, 3.0)
    shade = n.mix(n.smooth(lines, 0.42, 0.72, 0.0, 0.5), colour, streak)
    shade = n.mix(n.math("MULTIPLY", n.attribute("mask"), 0.85), shade, streak)
    dots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 22.0})
    shade = n.mix(n.smooth(dots, 0.12, 0.05, 0.0, 0.45), shade, "#ffe2a0")
    return n.finish(shade, roughness, height=lines, bump=0.0006, creases=0.4)


@material
def baked(n, pale="#efc27a", brown="#b9682a", roughness=0.55):
    """Dough from the oven. The mask says where it is brownest."""
    at = n.attribute("local", vector=True)
    patches = n.noise(at, 7.0, 4.0)
    amount = n.math("ADD", n.math("MULTIPLY", n.attribute("mask"), 0.8), n.smooth(patches, 0.4, 0.75, 0.0, 0.35), clamp=True)
    shade = n.mix(amount, pale, brown)
    return n.finish(shade, roughness, height=n.noise(at, 34.0, 3.0), bump=0.0016, creases=0.45)


@material
def sauce(n, colour, roughness=0.12):
    """Something wet and shiny, such as syrup, jam or icing."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.35, 0.7, 0.0, 0.25), colour, n.darker(colour, 0.7))
    return n.finish(shade, roughness, creases=0.35)


@material
def crumb(n, colour, second, scale=30.0, roughness=0.85):
    """The open crumb of bread, a grilled patty and other rough food."""
    at = n.attribute("local", vector=True)
    holes = n.noise(at, scale, 4.0)
    shade = n.mix(n.smooth(holes, 0.38, 0.66), second, colour)
    return n.finish(shade, roughness, height=holes, bump=0.005, creases=0.45)


def glaze(colour="cream", roughness=0.16):
    """Glazed china."""
    return paint(colour, roughness, edges=0.0)


def dish(kit, group, radius, look, trim, z=0.0):
    """A round plate with a gold rim."""
    line = [(0.0, 0.0), (radius * 0.55, 0.0), (radius * 0.6, 0.012), (radius * 0.98, 0.05), (radius, 0.058), (radius * 0.98, 0.064), (radius * 0.66, 0.032), (radius * 0.58, 0.022), (0.0, 0.02)]
    group.add(kit.lathe(line, 88, sharp=60), look, at=(0, 0, z), tint=0.6)
    group.add(kit.ring(radius * 0.985, 0.009, 88, 10), trim, at=(0, 0, z + 0.057), tint=0.7)


def cherry(kit, group, at, size=0.1, stem=True, lean=0.4):
    group.add(kit.ball((size, size, size * 0.94), 26), sauce("#c4161f"), at=at, tint=0.6)
    if stem:
        x, y, z = at
        path = [(x, y, z + size * 0.42), (x + size * lean * 0.4, y, z + size * 1.0), (x + size * lean * 1.4, y, z + size * 1.55)]
        group.add(kit.tube(path, [size * 0.05, size * 0.04, size * 0.07], segments=10, along=12), plain("#6c7a34", 0.6), tint=0.5)


def eye(kit, group, at, size, look=(0.0, 0.0), turn=0.0):
    """A round, glossy eye that faces -y. look is how far the pupil is turned to the side and up."""
    own = Group(kit, group.matrix @ place(at, z=turn))
    own.add(kit.ball((size, size * 0.8, size), 30), glaze("#fffaf0"), tint=0.6)
    x, z = look[0] * size * 0.16, look[1] * size * 0.16
    own.add(kit.ball((size * 0.56, size * 0.3, size * 0.56), 26), paint("charcoal", 0.12, edges=0.0), at=(x, -size * 0.3, z), tint=0.4)
    own.add(kit.ball((size * 0.17, size * 0.09, size * 0.17), 12), glaze("#ffffff"), at=(x - size * 0.11, -size * 0.43, z + size * 0.13), tint=0.6)


def magnifier(kit, group, radius, grip, colour="barn red"):
    """A magnifying glass that faces -y, with its glass at the origin and its handle straight down."""
    shine = gold()
    ring = [(radius + r, z) for r, z in [(-0.012, -0.03), (0.012, -0.034), (0.03, -0.02), (0.034, 0.0), (0.03, 0.02), (0.012, 0.034), (-0.012, 0.03), (-0.012, -0.03)]]
    group.add(kit.lathe(ring, 80, sharp=50, radius=0.004), shine, turn=(90, 0, 0), tint=0.6)
    lens = [(0.0, 0.02), (radius * 0.5, 0.016), (radius * 0.98, 0.004), (radius * 0.98, -0.004), (radius * 0.5, -0.016), (0.0, -0.02)]
    group.add(kit.lathe(lens, 64, sharp=80), lens_glass(), turn=(90, 0, 0), tint=0.5)
    low = -radius - 0.03
    group.add(kit.rod(0.026, 0.08, 26, 0.006), shine, at=(0, 0, low - 0.02), tint=0.6)
    handle = [(0.0, 0.0), (0.03, 0.0), (0.036, -0.02), (0.034, -grip * 0.35), (0.042, -grip * 0.75), (0.04, -grip * 0.93), (0.026, -grip), (0.0, -grip)]
    group.add(kit.lathe(handle, 36, sharp=60), paint(colour, 0.22), at=(0, 0, low - 0.055), tint=0.5)
    group.add(kit.ring(0.036, 0.009, 32, 10), shine, at=(0, 0, low - 0.066), tint=0.7)


@material
def lens_glass(n):
    """Glass as it is drawn in a picture book: pale blue, with two streaks of light."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeTexCoord", output="Object"))
    slant = n.math("ADD", n.math("MULTIPLY", split.outputs[0], 0.8), n.math("MULTIPLY", split.outputs[2], -0.6))
    wave = n.math("ABSOLUTE", n.math("SUBTRACT", n.math("FRACT", n.math("ADD", n.math("MULTIPLY", slant, 3.4), 0.2)), 0.5))
    shade = n.mix(n.smooth(wave, 0.1, 0.06, 0.0, 0.7), "#bfe3ee", "#f6fdff")
    return n.finish(shade, 0.06, 0.05, creases=0.0)


def carved(kit, data, cutters):
    """Cuts balls, given as (centre, radius), out of a mesh. Returns what is left of its skin, and the cut faces."""
    for centre, radius in cutters:
        tool = kit.ball((radius * 2,) * 3, 44)
        tool.transform(Matrix.Translation(centre))
        obj = bpy.data.objects.new("cutter", tool)
        bpy.context.scene.collection.objects.link(obj)
        data = kit.modified(data, ("BOOLEAN", {"object": obj, "operation": "DIFFERENCE", "solver": "EXACT"}))
        bpy.data.objects.remove(obj)
    balls = [(Vector(centre), radius) for centre, radius in cutters]
    parts = ([], [])
    for face in data.polygons:
        inside = any((face.center - centre).length < radius * 1.004 for centre, radius in balls)
        parts[inside].append(tuple(face.vertices))
    made = []
    for faces in parts:
        used = sorted({i for face in faces for i in face})
        index = {old: new for new, old in enumerate(used)}
        mesh = bpy.data.meshes.new("part")
        mesh.from_pydata([data.vertices[i].co.copy() for i in used], [], [tuple(index[i] for i in face) for face in faces])
        mesh.update()
        mesh.shade_smooth()
        made.append(kit.triangulated(mesh))
    return made

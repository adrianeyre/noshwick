"""Parts that the Harbour's models share: rope, planks, hulls, corrugated steel, fish, tyres and railings."""

import math

import bpy
from mathutils import Matrix, Vector

from kit import material, metal, paint, plain, rubber
from shop import HERE

ROPE = "#e0bd84"


# Materials. Most follow `mask`, which holds how far along or around a part each point is.


@material
def cordage(n, colour=ROPE):
    """Twisted rope. Its mask counts strands, so the twist follows every bend."""
    at = n.attribute("local", vector=True)
    strand = n.math("PINGPONG", n.math("ADD", n.attribute("mask"), 200.0), 0.5)
    round_ = n.math("SQRT", n.math("MULTIPLY", strand, 2.0))
    fibres = n.noise(at, 60.0, 2.0)
    shade = n.mix(n.smooth(round_, 0.1, 0.85, 0.75, 0.0), colour, n.darker(colour, 0.5))
    shade = n.mix(n.smooth(fibres, 0.5, 0.75, 0.0, 0.25), shade, "#fbe6bd")
    return n.finish(shade, 0.9, height=round_, bump=0.012, creases=0.5)


@material
def planks(n, colour="oak", painted=False, seam=0.05, deep=0.006):
    """Boards side by side. Its mask counts them, so the seams follow a curved hull or a barrel."""
    at = n.attribute("local", vector=True)
    count = n.attribute("mask")
    edge = n.math("PINGPONG", n.math("ADD", count, 50.0), 0.5)
    line = n.smooth(edge, seam * 0.35, seam, 1.0, 0.0)
    each = n.add("ShaderNodeTexWhiteNoise", noise_dimensions="1D", inputs={"W": n.math("FLOOR", n.math("ADD", count, 50.0))})
    bands = n.noise(n.stretch(at, (0.55, 7.0, 7.0)), 1.6, 2.0, 0.6)
    fibres = n.noise(n.stretch(at, (1.2, 26.0, 26.0)), 2.2, 3.0)
    grain = n.math("ADD", n.math("MULTIPLY", n.math("PINGPONG", n.math("MULTIPLY", bands, 9.0), 1.0), 0.6), n.math("MULTIPLY", fibres, 0.4))
    strong = 0.2 if painted else 0.55
    shade = n.mix(n.math("MULTIPLY", each, 0.18 if painted else 0.4), colour, n.darker(colour, 0.72))
    shade = n.mix(n.smooth(grain, 0.2, 0.8, 0.0, strong), shade, n.darker(colour, 0.6))
    shade = n.mix(n.math("MULTIPLY", line, 0.8), shade, n.darker(colour, 0.34))
    height = n.math("SUBTRACT", n.math("MULTIPLY", grain, 0.2), line)
    return n.finish(shade, 0.5 if painted else 0.68, height=height, bump=deep, edges=0.4)


@material
def decking(n, colour="#d9a868", width=0.2, axis=0):
    """Laid boards of one width, square to one of the model's axes."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    count = n.math("ADD", n.math("DIVIDE", split.outputs[axis], width), 400.5)
    line = n.smooth(n.math("PINGPONG", count, 0.5), 0.03, 0.08, 1.0, 0.0)
    each = n.add("ShaderNodeTexWhiteNoise", noise_dimensions="1D", inputs={"W": n.math("FLOOR", count)})
    fibres = n.noise(n.stretch(at, (1.2, 22.0, 22.0)), 2.2, 3.0)
    shade = n.mix(n.math("MULTIPLY", each, 0.45), colour, n.darker(colour, 0.72))
    shade = n.mix(n.smooth(fibres, 0.35, 0.75, 0.0, 0.4), shade, n.darker(colour, 0.6))
    shade = n.mix(n.math("MULTIPLY", line, 0.8), shade, n.darker(colour, 0.32))
    return n.finish(shade, 0.72, height=n.math("SUBTRACT", n.math("MULTIPLY", fibres, 0.25), line), bump=0.008, edges=0.3)


@material
def banded(n, first, second, count=4, share=0.5, roughness=0.4):
    """Bands of a second colour. Its mask runs from 0 to 1 along the part."""
    at = n.attribute("local", vector=True)
    band = n.math("PINGPONG", n.math("MULTIPLY", n.attribute("mask"), float(count)), 0.5)
    shade = n.mix(n.smooth(band, 0.5 - share / 2 - 0.004, 0.5 - share / 2 + 0.004), first, second)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.4, 0.7, 0.0, 0.12), shade, "#a98f7a")
    return n.finish(shade, roughness, height=n.noise(at, 50.0, 2.0), bump=0.0004, edges=0.2)


@material
def steelwork(n, colour, rust=0.35, roughness=0.42):
    """Painted steel that has been to sea: a few soft, rusty marks."""
    at = n.attribute("local", vector=True)
    broad = n.noise(at, 1.1, 2.0)
    marks = n.noise(at, 3.4, 4.0, 0.6)
    shade = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.2), colour, n.darker(colour, 0.74))
    shade = n.mix(n.smooth(marks, 0.64, 0.74, 0.0, rust), shade, "#a8623c")
    return n.finish(shade, n.smooth(marks, 0.4, 0.7, roughness - 0.06, roughness + 0.2), height=n.noise(at, 40.0, 2.0), bump=0.0005, edges=0.5)


# Shapes.


def shift(kit, x=0.0, y=0.0, z=0.0):
    """Moves a finished model, so that it stands in the middle of its collision shape."""
    for part in [*kit.masters, *kit.copies]:
        if not part.get("template"):
            part.matrix_world = Matrix.Translation((x, y, z)) @ part.matrix_world


def outward(data, middle=(0, 0, 0), inside=False):
    """Turns an open surface to face away from a point, or towards it."""
    middle = Vector(middle)
    score = sum(p.normal.dot(p.center - middle) * p.area for p in data.polygons)
    if (score < 0) != inside:
        data.flip_normals()
    return data


def counted(data, count):
    """A mask from a function of each point."""
    return [count(v.co) for v in data.vertices]


def loft(kit, path, radius, material, around=10, closed=False, strands=0, pitch=6.2, matrix=None, tint=0.5, density=1.0, widths=None):
    """A round bar through every point of a path, whose mask is continuous along and around it.
    With strands the mask counts them, for rope. Without, it runs from 0 to 1 along the bar.
    `widths` has the share of the radius at each point."""
    path = [Vector(p) for p in path]
    count = len(path)
    around = max(kit.pick(6, 5, 4), around if kit.detail == "high" else round(around * kit.pick(1, 0.7, 0.45)))
    if closed:
        path.append(path[0])
    vertices, normals, mask, faces = [], [], [], []
    side, long = None, 0.0
    total = sum((b - a).length for a, b in zip(path, path[1:]))
    turns = round(total / (radius * pitch)) if closed else total / (radius * pitch)
    for i, p in enumerate(path):
        before = path[i - 1] if i > 0 else (path[-2] if closed else p)
        after = path[i + 1] if i < len(path) - 1 else (path[1] if closed else p)
        heading = (after - before).normalized()
        if side is None:
            side = first = heading.orthogonal().normalized()
        side = (side - heading * side.dot(heading)).normalized()
        if closed and i == len(path) - 1:
            side = first
        other = heading.cross(side)
        if i > 0:
            long += (p - path[i - 1]).length
        # The first and last point around are the same place with different masks, so the twist has no seam.
        for j in range(around + 1):
            angle = 2 * math.pi * j / around
            way = side * math.cos(angle) + other * math.sin(angle)
            vertices.append(p + way * radius * (widths[i] if widths else 1.0))
            normals.append(way)
            mask.append(strands * (j / around + long / total * turns) if strands else long / total)
    row = around + 1
    for i in range(len(path) - 1):
        for j in range(around):
            a = i * row + j
            faces.append((a, a + 1, a + row + 1, a + row))
    if not closed:
        # A plain cut end, which has points of its own so that the twist stops at its edge.
        for i, near in ((0, 1), (len(path) - 1, len(path) - 2)):
            way = (path[i] - path[near]).normalized()
            start = len(vertices)
            for p in [path[i] + way * radius * 0.12, *[Vector(vertices[i * row + j]) for j in range(around)]]:
                vertices.append(p)
                normals.append(way)
                mask.append(0.3 if strands else mask[i * row])
            for j in range(around):
                a, b = start + 1 + j, start + 1 + (j + 1) % around
                faces.append((b, a, start) if i == 0 else (a, b, start))
    data = bpy.data.meshes.new("loft")
    data.from_pydata([tuple(v) for v in vertices], [], faces)
    data.update()
    data.shade_smooth()
    data.normals_split_custom_set_from_vertices([tuple(v) for v in normals])
    return kit.add(data, material, matrix=matrix or HERE, tint=tint, density=density, mask=mask)


def rope(kit, points, radius=0.05, colour=ROPE, along=40, closed=False, around=10, matrix=None, tint=0.5, density=1.0, smooth=True, widths=None):
    """Twisted rope along a smooth curve."""
    path = kit.curve([*points, points[0]] if closed else points, kit.steps(along, len(points))) if smooth else points
    if closed:
        path = path[:-1]
    return loft(kit, path, radius, cordage(colour), around, closed, strands=3, matrix=matrix, tint=tint, density=density, widths=widths)


def coil(kit, middle, inner, radius, turns, colour=ROPE, layers=1, tint=0.5, segments=30, density=1.0, matrix=None, tuck=False):
    """Rope laid flat in a spiral, in layers that wind in and out by turns. Returns the points at both ends.

    `tuck` hides an end that is on the outside in the round beside it, so that nothing looks cut off."""
    x, y, z = middle
    if kit.detail == "low" and radius < 0.06:
        # From far away a small coil is one ring.
        torus(kit, (matrix or HERE) @ Matrix.Translation((x, y, z + radius * layers * 0.8)), inner + radius * turns, radius * turns * 0.9, cordage(colour), 24, 10, tint=tint, density=density)
        return None
    count = kit.steps(segments, 9)
    path, widths = [], []
    for layer in range(layers):
        for i in range(turns * count + 1):
            share = i / count
            wide = inner + share * radius * 2.02 if layer % 2 else inner + (turns - share) * radius * 2.02
            hidden = 0.0
            if tuck and (layer == 0 or layer == layers - 1 and layer % 2):
                # The outer end comes first in the first layer, and last in one that winds outwards.
                left = max(0.0, 1 - 5 * (turns - share if layer else share))
                hidden = left**2 * (3 - 2 * left)
                wide -= radius * 2.02 * hidden
            angle = 2 * math.pi * (share + layer * turns)
            rise = z + radius + layer * radius * 1.75
            if layer and i < count / 6:
                rise -= radius * 1.75 * (1 - i / (count / 6))
            path.append((x + wide * math.cos(angle), y + wide * math.sin(angle), rise))
            # Thinner where it is hidden, so that it stays inside the round beside it.
            widths.append(1 - 0.3 * hidden)
    kept = [i for i, p in enumerate(path) if i == 0 or (Vector(p) - Vector(path[i - 1])).length > radius * 0.2]
    path, widths = [path[i] for i in kept], [widths[i] for i in kept]
    rope(kit, path, radius, colour, tint=tint, density=density, smooth=False, matrix=matrix, widths=widths)
    return path[0], path[-1]


def torus(kit, base, wide, thick, look, segments=48, around=14, tint=0.5, density=1.0):
    """A ring that lies flat on its base, whose mask runs from 0 to 1 round it."""
    count = kit.steps(segments, 14)
    path = [(wide * math.cos(2 * math.pi * i / count), wide * math.sin(2 * math.pi * i / count), 0) for i in range(count)]
    return loft(kit, path, thick, look, around, closed=True, matrix=base, tint=tint, density=density)


def life_ring(kit, base, wide=0.4, thick=0.13, segments=52, line=True, colour="barn red"):
    """A lifebelt with four coloured bands, lying on its base with its middle at the origin."""
    torus(kit, base, wide, thick, banded("#fdf6e8", colour, 4, 0.34), segments, 16, tint=0.6)
    if not line or kit.detail == "low":
        return
    # The grab line, held by each band.
    count = kit.steps(48, 24)
    path = []
    for i in range(count):
        share = 4 * i / count
        out = wide + thick * (1.06 + 0.42 * abs(math.sin(math.pi * share)))
        angle = 2 * math.pi * i / count
        path.append((out * math.cos(angle), out * math.sin(angle), 0))
    loft(kit, path, thick * 0.14, cordage("#f0d9ac"), 7, closed=True, strands=3, matrix=base, tint=0.6)


def tyre(kit, base, radius=0.35, width=0.2, tint=0.5):
    """An old tyre, hung up to protect a side. It faces +z of its base."""
    half, hole = width / 2, radius * 0.52
    profile = [(hole, -half * 0.6), (radius * 0.7, -half), (radius * 0.93, -half * 0.85), (radius, -half * 0.35), (radius, half * 0.35), (radius * 0.93, half * 0.85), (radius * 0.7, half), (hole, half * 0.6), (hole * 1.12, 0), (hole, -half * 0.6)]
    if kit.detail == "low":
        profile = [profile[0], profile[2], profile[5], profile[7], profile[0]]
    kit.add(kit.lathe(profile, 32, sharp=50), rubber(), matrix=base, tint=tint, density=0.7)


def corrugated(kit, base, wide, high, look, ribs=12, deep=0.05, tint=0.5, density=1.0):
    """A sheet of folded steel that faces -y, with its foot at the origin and its outermost folds at y = 0."""
    step = wide / ribs
    line = []
    for i in range(ribs):
        x = -wide / 2 + i * step
        line += [(x, deep), (x + step * 0.2, deep), (x + step * 0.34, 0.0), (x + step * 0.86, 0.0)]
    line.append((wide / 2, deep))
    vertices = [(x, y, z) for z in (0.0, high) for x, y in line]
    count = len(line)
    data = kit.mesh(vertices, [(i, i + 1, count + i + 1, count + i) for i in range(count - 1)], smooth=False)
    return kit.add(outward(data, (0, 50, high / 2)), look, matrix=base, tint=tint, density=density, grain=2)


def railing(kit, points, look, high=0.5, rails=2, radius=0.025, matrix=None, posts=None):
    """Posts and rails along a line of points."""
    points = [Vector(p) for p in points]
    for level in range(rails):
        lift = Vector((0, 0, high * (level + 1) / rails))
        for a, b in zip(points, points[1:]):
            kit.add(kit.tube([a + lift, b + lift], [radius, radius], segments=10, along=1), look, matrix=matrix, tint=0.6, density=0.6)
        for p in points[1:-1]:
            kit.add(kit.ball((radius * 2.04,) * 3, 10), look, matrix=(matrix or HERE) @ Matrix.Translation(p + lift), tint=0.6, density=0.4)
    for p in posts or points:
        p = Vector(p)
        kit.add(kit.tube([p - Vector((0, 0, 0.02)), p + Vector((0, 0, high + radius * 0.5))], [radius * 1.15, radius * 1.15], segments=10, along=1), look, matrix=matrix, tint=0.5, density=0.6)


def fish(kit, base, long=0.6, back="#5f9fc4", belly="#eaf1f2", fine=1.0):
    """A plump fish on its side: it lies on its base, with its head at -x."""
    skin = scales(back, belly)
    spine = [(-0.5, 0.0, 0.012), (-0.46, 0.0, 0.07), (-0.34, 0.005, 0.135), (-0.12, 0.01, 0.175), (0.12, 0.005, 0.13), (0.3, 0.0, 0.062), (0.4, 0.0, 0.04)]
    around, along = kit.pick(round(18 * fine), round(12 * fine), 6), kit.pick(round(14 * fine), round(9 * fine), 6)
    path = kit.curve(spine, along)
    vertices, faces = [], []
    for x, y, half in path:
        for j in range(around):
            angle = 2 * math.pi * j / around
            vertices.append((x * long, (y + half * math.cos(angle)) * long, (0.115 + half * 0.62 * math.sin(angle)) * long))
    for i in range(along):
        for j in range(around):
            k = (j + 1) % around
            faces.append((i * around + j, i * around + k, (i + 1) * around + k, (i + 1) * around + j))
    faces += [tuple(range(around)), tuple(range(len(vertices) - 1, len(vertices) - around - 1, -1))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    kit.add(data, skin, matrix=base, tint=0.5, mask=counted(data, lambda p: p.y / long + 0.5))
    fin = plain(back, 0.5)
    tail = [(0.34, 0.0), (0.5, 0.17), (0.56, 0.16), (0.49, 0.0), (0.56, -0.16), (0.5, -0.17)]
    lie = base @ Matrix.Translation((0, 0, 0.115 * long)) @ Matrix.Rotation(math.radians(-90), 4, "X")
    kit.add(kit.plate([(x * long, y * long) for x, y in tail], 0.035 * long, 0.012 * long, 1), fin, matrix=lie, tint=0.4)
    if kit.detail == "low":
        return
    for shape in ([(-0.16, 0.13), (-0.06, 0.24), (0.1, 0.2), (0.14, 0.09)], [(-0.08, -0.13), (0.0, -0.225), (0.09, -0.19), (0.08, -0.1)]):
        kit.add(kit.plate([(x * long, -y * long) for x, y in shape], 0.03 * long, 0.01 * long, 1), fin, matrix=lie, tint=0.45)
    kit.add(kit.ball((0.085 * long, 0.085 * long, 0.03 * long), 14), paint("#fffaf0", 0.15, edges=0), matrix=base @ Matrix.Translation((-0.345 * long, 0.02 * long, 0.188 * long)), tint=0.8, shelter=0.2, density=1.5)
    kit.add(kit.ball((0.05 * long, 0.05 * long, 0.02 * long), 12), paint("#2a1c1e", 0.1, edges=0), matrix=base @ Matrix.Translation((-0.35 * long, 0.02 * long, 0.201 * long)), shelter=0.2, density=1.5)


@material
def scales(n, back, belly):
    """Pale below and coloured above, with rows of small scales. Its mask runs from belly to back."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 26.0})
    place = n.math("ADD", n.attribute("mask"), n.math("MULTIPLY", n.noise(at, 7.0, 2.0), 0.06))
    shade = n.mix(n.smooth(place, 0.5, 0.58), belly, back)
    shade = n.mix(n.smooth(cells, 0.3, 0.7, 0.0, 0.25), shade, n.darker(back, 0.7))
    return n.finish(shade, 0.24, height=n.math("SUBTRACT", 1.0, cells), bump=0.002, creases=0.35)


def float_ball(kit, base, size=0.24, colour="pumpkin"):
    """A net float with a waist of rope."""
    kit.add(kit.ball((size, size, size * 0.92), 18), paint(colour, 0.35), matrix=base, tint=0.6)
    if kit.detail != "low":
        kit.add(kit.ring(size * 0.49, size * 0.05, 18, 6), cordage("#f0d9ac"), matrix=base, tint=0.5, density=0.6)


# Hulls. A hull has its bow at -y. `share` runs from 0 at the bow to 1 at the stern, and `level` from 0 at the keel to 1 at the rail.


class Hull:
    """The outside of a boat with a flat bottom, so that it can stand on the ground as well as float."""

    def __init__(self, kit, long, wide, high, *, nose=0.5, blunt=0.5, taper=0.15, belly=0.7, rake=0.12, lift=0.25, stern=0.0, back=0.04, round_=2.2):
        """nose is the share of the length that narrows to the bow and blunt how round that is: 0.5 is an ellipse, 1 is sharp.
        taper narrows the stern, belly is the width of the bottom, and lift raises the bow and stern the stern, as shares of the height."""
        self.kit, self.long, self.wide, self.high = kit, long, wide, high
        self.nose, self.blunt, self.taper, self.belly = nose, blunt, taper, belly
        self.rake, self.lift, self.stern, self.back, self.round = rake, lift, stern, back, round_
        self.base = high / (1 + max(lift, stern))

    def rail(self, share):
        """The height of the rail."""
        ahead = max(0.0, 1 - share / 0.62)
        behind = max(0.0, (share - 0.6) / 0.4)
        return self.base * (1 + self.lift * ahead**2 + self.stern * behind**2)

    def half(self, share, level):
        front = min(1.0, share / self.nose)
        width = (1 - (1 - front) ** 2) ** self.blunt
        if share > self.nose:
            width *= 1 - self.taper * ((share - self.nose) / (1 - self.nose)) ** 2
        bulge = 1 - (1 - min(1.0, max(0.0, level))) ** self.round
        # The bow is finer below than above.
        belly = self.belly * (0.55 + 0.45 * min(1.0, share / 0.4))
        return self.wide / 2 * width * (belly + (1 - belly) * bulge)

    def point(self, side, share, level, inset=0.0):
        level_ = max(0.0, level)
        ahead = -self.long / 2 + self.long * self.rake * (1 - min(1.0, level_)) ** 1.6
        behind = self.long / 2 - self.long * self.back * (1 - min(1.0, level_))
        y = ahead + (behind - ahead) * share
        x = self.half(share, level) * side
        if inset:
            x = math.copysign(max(0.0, abs(x) - inset), x)
            y = min(max(y, ahead + inset * 1.9), behind - inset)
            # Near the bow the inside must follow the outside.
            x = math.copysign(min(abs(x), max(0.0, self.half(max(0.0, (y - ahead) / (behind - ahead) - inset * 0.9 / self.long), level) - inset * 0.6)), x)
        return Vector((x, y, self.rail(share) * level))

    def strakes(self, count):
        """A mask that counts planks from the keel up, so that their seams follow the rail."""
        return lambda p: p.z / self.rail(min(1.0, max(0.0, p.y / self.long + 0.5))) * count

    def shares(self, count):
        return [(i / count) ** 1.55 for i in range(count + 1)]

    def ring(self, level, inset=0.0, count=None, deck=None):
        """Points right round the hull at one level, from the stern along one side to the bow and back, then across the stern."""
        count = count or self.kit.steps(26, 7)
        shares = self.shares(count)
        points = [self.point(-1, s, level, inset) for s in reversed(shares)] + [self.point(1, s, level, inset) for s in shares[1:]]
        a, b = points[-1], points[0]
        across = self.kit.pick(4, 2, 2)
        points += [a + (b - a) * (i / across) for i in range(1, across)]
        if deck is not None:
            points = [Vector((p.x, p.y, deck)) for p in points]
        return points

    def sheet(self, rings, look, inside=False, tint=0.5, mask=None, density=1.0, sharp=42):
        """The surface between rings of points."""
        count = len(rings[0])
        vertices = [tuple(p) for ring in rings for p in ring]
        faces = []
        for i in range(len(rings) - 1):
            for j in range(count):
                k = (j + 1) % count
                faces.append((i * count + j, i * count + k, (i + 1) * count + k, (i + 1) * count + j))
        data = bpy.data.meshes.new("sheet")
        data.from_pydata(vertices, [], faces)
        data.update()
        middle = sum((Vector(v) for v in vertices), Vector()) / len(vertices)
        data = self.kit.clean(data)
        outward(data, middle, inside)
        data.shade_smooth()
        data.set_sharp_from_angle(angle=math.radians(sharp))
        return self.kit.add(data, look, tint=tint, grain=1, density=density, mask=counted(data, mask) if mask else 0.0)

    def skin(self, bands, rows=10, mask=None):
        """Bands of paint from the keel up. Each is (top level, material)."""
        low, total = 0.0, self.kit.steps(rows, 3)
        made = []
        for top, look in bands:
            steps = max(1, round(total * (top - low)))
            rings = [self.ring(low + (top - low) * i / steps) for i in range(steps + 1)]
            made.append(self.sheet(rings, look, mask=mask))
            low = top
        # The flat bottom.
        self.lid(self.ring(0.0), bands[0][1], down=True, density=0.15)
        return made

    def lid(self, ring, look, down=False, tint=0.5, density=1.0):
        """Fills a ring, as a deck or a bottom."""
        # Strips from side to side, which stay flat and need few triangles.
        count = self.kit.steps(26, 7)
        points = ring[: 2 * count + 1]
        vertices, faces = [tuple(p) for p in points], []
        for i in range(count):
            a, b, c, d = i, i + 1, 2 * count - i - 1, 2 * count - i
            faces.append((a, b, c, d) if b != c else (a, b, d))
        data = bpy.data.meshes.new("lid")
        data.from_pydata(vertices, [], faces)
        data.update()
        data = self.kit.clean(data)
        if (sum(p.normal.z * p.area for p in data.polygons) > 0) == down:
            data.flip_normals()
        return self.kit.add(data, look, tint=tint, density=density, grain=1)

    def well(self, deck, look, floor, thick=0.08, top=1.0, rows=2, mask=None):
        """The inside: walls from the rail down to a deck at one height, and the deck."""
        upper = self.ring(top, thick)
        lower = [Vector((p.x, p.y, deck)) for p in self.ring(min(1.0, max(0.05, deck / self.base)), thick * 2.4)]
        rings = [[a + (b - a) * (i / rows) for a, b in zip(upper, lower)] for i in range(rows + 1)]
        self.sheet(rings, look, inside=True, mask=mask, density=0.8)
        return self.lid(lower, floor)

    def rim(self, look, radius=0.05, level=1.0, inset=0.0, tint=0.6, squash=1.0, material=None):
        """A round rail right round the top."""
        ring = [Vector(p) for p in self.ring(level, inset)]
        loft(self.kit, ring, radius, look, 10, closed=True, tint=tint)

    def cap(self, look, thick=0.1, high=0.05, level=1.0, over=0.03, tint=0.6):
        """A flat rail with square edges, which covers the top of the walls."""
        outer, inner = [], self.ring(level, thick)
        middle = Vector((0, 0, 0))
        for p, q in zip(self.ring(level), inner):
            way = Vector((p.x - q.x, p.y - q.y, 0))
            outer.append(p + (way.normalized() * over if way.length > 1e-4 else middle))
        lift = Vector((0, 0, high))
        rings = [inner, [p + lift for p in inner], [p + lift for p in outer], outer, inner]
        count = len(inner)
        vertices = [tuple(p) for ring in rings[:4] for p in ring]
        faces = [(i * count + j, i * count + (j + 1) % count, ((i + 1) % 4) * count + (j + 1) % count, ((i + 1) % 4) * count + j) for i in range(4) for j in range(count)]
        data = self.kit.mesh(vertices, faces, smooth=False)
        if self.kit.detail == "high":
            data = self.kit.soften(data, high * 0.3, 2, 40)
        else:
            data.shade_smooth()
            data.set_sharp_from_angle(angle=math.radians(40))
        return self.kit.add(self.kit.triangulated(data), look, tint=tint, grain=1)

    def on(self, side, share, level, lift=0.0):
        """A place on the outside whose z points straight out, for fenders, windows and letters. Its y points up."""
        spot_ = self.point(side, share, level)
        a = self.point(side, min(1, share + 0.01), level) - self.point(side, max(0, share - 0.01), level)
        b = self.point(side, share, min(1, level + 0.02)) - self.point(side, share, max(0, level - 0.02))
        out = a.cross(b).normalized()
        if out.x * side < 0:
            out = -out
        up = (Vector((0, 0, 1)) - out * out.z).normalized()
        return Matrix.Translation(spot_ + out * lift) @ Matrix((up.cross(out), up, out)).transposed().to_4x4()


def container(kit, colour, mark="cream", sign="stripe"):
    """A shipping container, 2.1 m wide, 2.2 m high and 4 m long, with its doors at the front."""
    look, dark, bright = steelwork(colour, 0.4), plain("charcoal", 0.6), metal("steel", 0.4, 0.7)
    w, h, d, post = 2.1, 2.2, 4.0, 0.14
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((post, post, h - 0.06), 0.014, 1), look, at=(x * (w - post) / 2, y * (d - post) / 2, h / 2), tint=0.6)
        for z in (0.09, h - 0.08):
            kit.add(kit.box((0.1, d - post * 2, 0.15), 0.014, 1), look, at=(x * (w - 0.1) / 2, 0, z), tint=0.55)
        for y in (-1, 1):
            for z in (0.075, h - 0.075):
                kit.add(kit.box((0.19, 0.24, 0.15), 0.022, 2), look, at=(x * (w / 2 - 0.095), y * (d / 2 - 0.12), z), tint=0.35, density=0.8)
                if kit.detail != "low":
                    kit.add(kit.ball((0.012, 0.11, 0.07), 14), dark, at=(x * (w / 2), y * (d / 2 - 0.12), z), tint=0.3, density=0.6)
        corrugated(kit, Matrix.Translation((x * (w / 2 - 0.025), 0, 0.15)) @ Matrix.Rotation(math.radians(90 * x), 4, "Z"), d - post * 2 + 0.02, h - 0.3, look, kit.pick(17, 17, 9), 0.06, tint=0.45)
    for y in (-1, 1):
        for z in (0.09, h - 0.08):
            kit.add(kit.box((w - post * 2, 0.1, 0.15), 0.014, 1), look, at=(0, y * (d - 0.1) / 2, z), tint=0.55)
    corrugated(kit, Matrix.Translation((0, d / 2 - 0.025, 0.15)) @ Matrix.Rotation(math.pi, 4, "Z"), w - post * 2 + 0.02, h - 0.3, look, kit.pick(8, 8, 5), 0.06, tint=0.45)
    # The roof is ribbed too, but less deeply.
    corrugated(kit, Matrix.Translation((0, 0.09 - d / 2, h - 0.035)) @ Matrix.Rotation(-math.pi / 2, 4, "X"), w - 0.18, d - 0.18, look, kit.pick(9, 9, 5), 0.03, tint=0.6)
    kit.add(kit.box((w - 0.1, d - 0.1, 0.06), 0.01, 1), dark, at=(0, 0, 0.06), tint=0.3, density=0.2)
    # Two doors with locking bars, and darkness behind the slit between them.
    kit.add(kit.box((w - post * 2, 0.02, h - 0.24), 0.004, 1), dark, at=(0, -d / 2 + 0.12, h / 2), tint=0.2, density=0.2)
    for x in (-1, 1):
        kit.add(kit.box((0.885, 0.07, h - 0.33), 0.018, 2), look, at=(x * 0.452, -d / 2 + 0.075, h / 2), tint=0.55)
        if kit.detail != "low":
            for z in (0.5, 1.1, 1.7):
                kit.add(kit.box((0.76, 0.02, 0.42), 0.012, 1), look, at=(x * 0.452, -d / 2 + 0.036, z), tint=0.45)
        for bar in (0.2, 0.68):
            kit.add(kit.tube([(x * bar, -d / 2 + 0.005, 0.13), (x * bar, -d / 2 + 0.005, h - 0.13)], [0.022, 0.022], 10, 1), bright, tint=0.6, density=0.6)
            for z in (0.2, 0.75, h - 0.75, h - 0.2) if kit.detail != "low" else ():
                kit.add(kit.box((0.09, 0.05, 0.05), 0.012, 1), bright, at=(x * bar, -d / 2 + 0.015, z), tint=0.5, density=0.5)
            kit.add(kit.box((0.26, 0.03, 0.045), 0.012, 1), bright, at=(x * (bar + 0.08), -d / 2 - 0.012, 0.98), tint=0.7, density=0.7)
    # A mark on both sides. It reaches down into the folds, so that no gap shows behind it.
    paint_ = plain(mark, 0.55)
    for x in (-1, 1):
        side = Matrix.Translation((x * (w / 2 - 0.064), 0, h / 2 + 0.06)) @ Matrix.Rotation(math.radians(90 * x), 4, "Z")
        if sign == "stripe":
            for i, wide in enumerate((1.5, 1.1, 0.7)):
                shape = [(-wide / 2 - 0.12, -0.1), (wide / 2 - 0.12, -0.1), (wide / 2 + 0.12, 0.1), (-wide / 2 + 0.12, 0.1)]
                kit.add(kit.plate(shape, 0.1, 0.004, 1), paint_, matrix=side @ Matrix.Translation((0, 0, 0.32 - 0.32 * i)), tint=0.6)
        elif sign == "wave":
            for i in range(3):
                steps = kit.pick(28, 18, 10)
                line = [(-0.85 + 1.7 * k / steps, 0.3 - 0.3 * i + 0.075 * math.sin(3 * math.pi * k / steps * 2)) for k in range(steps + 1)]
                kit.add(kit.plate([(a, b + 0.06) for a, b in line] + [(a, b - 0.06) for a, b in reversed(line)], 0.1, 0.003, 1), paint_, matrix=side, tint=0.6)
        else:
            star = [(r * math.sin(math.pi * k / 5), r * math.cos(math.pi * k / 5)) for k in range(10) for r in ((0.56 if k % 2 == 0 else 0.25),)]
            kit.add(kit.plate(star, 0.1, 0.004, 1), paint_, matrix=side, tint=0.6)


def rounded(points, radius, steps=3):
    """An outline with its corners rounded off."""
    result, count = [], len(points)
    for i, (x, z) in enumerate(points):
        here, before, after = Vector((x, z)), Vector(points[i - 1]), Vector(points[(i + 1) % count])
        a, b = before - here, after - here
        cut = min(radius, a.length * 0.48, b.length * 0.48)
        p, q = here + a.normalized() * cut, here + b.normalized() * cut
        for k in range(steps + 1):
            t = k / steps
            result.append(tuple(p * (1 - t) ** 2 + here * (2 * t * (1 - t)) + q * t**2))
    return result


def porthole(kit, base, radius=0.14, frame="steel", pane="#4d7a94"):
    """A round window that faces +z of its base."""
    from city import glass

    kit.add(kit.lathe([(0.0, 0.012), (radius * 0.86, 0.012), (radius * 0.9, 0.0)], 24), glass(pane), matrix=base, tint=0.6, density=1.2)
    look = metal(frame, 0.3, 0.7) if frame == "steel" else paint(frame, 0.35)
    kit.add(kit.lathe([(radius * 0.8, 0.0), (radius * 0.84, 0.03), (radius, 0.036), (radius * 1.16, 0.026), (radius * 1.2, -0.03)], 28, sharp=60), look, matrix=base, tint=0.6)


def cabin(kit, outline, wide, look, at=(0, 0, 0), radius=0.05, tint=0.5):
    """A block made from its side view, as (y, z) points."""
    data = kit.plate([(y, z) for y, z in outline], wide, radius, 3)
    return kit.add(data, look, matrix=Matrix.Translation(at) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=tint, grain=0)


def pane(kit, base, wide, high, frame="cream", thick=0.05, radius=0.06, dark="#4d7a94", rim=0.055):
    """A window with rounded corners that faces -y of its base."""
    from city import glass

    corner = lambda w, h, r: rounded([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], r, kit.pick(4, 2, 1))
    kit.add(kit.plate(corner(wide + rim * 2, high + rim * 2, radius + rim * 0.6), thick, 0.012, 2), paint(frame, 0.35), matrix=base, tint=0.6)
    kit.add(kit.plate(corner(wide, high, radius), thick * 0.5, 0.005, 1), glass(dark), matrix=base @ Matrix.Translation((0, -thick * 0.32, 0)), tint=0.6, density=1.1)



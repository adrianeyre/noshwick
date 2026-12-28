"""Parts that the Garden's models share: terracotta, soil, leaves laid like tiles and flowers."""

import math
import random

from mathutils import Matrix, Vector

from creatures import eyes
from kit import material, metal, paint, plain
from shop import spot, stock

GREENS = [("#2f6b33", "#417f38"), ("#3b7a35", "#4f9139"), ("#4a8b38", "#62a33b"), ("#5d9f3b", "#7ab644"), ("#77b341", "#97c950")]


# Materials.


@material
def terracotta(n, colour="#cf7448", pale="#e3a078"):
    """Fired clay with a soft bloom of lime on it."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 3.2, 3.0), 0.48, 0.75, 0.0, 0.5), colour, pale)
    return n.finish(shade, 0.82, height=n.noise(at, 22.0, 2.0), bump=0.0012, edges=0.45, creases=0.45)


@material
def compost(n, colour="#5a3a28", light="#8a6040"):
    """Dark, crumbly soil."""
    at = n.attribute("local", vector=True)
    crumbs = n.noise(at, 15.0, 2.0, 0.4)
    return n.finish(n.mix(n.smooth(crumbs, 0.35, 0.7), colour, light), 0.95, height=crumbs, bump=0.012, creases=0.4)


@material
def leaf_skin(n, dark, light, vein="#d3e59a", roughness=0.52):
    """The mask is 1 along a leaf's middle."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.3, 0.7), dark, light)
    shade = n.mix(n.smooth(n.attribute("mask"), 0.78, 1.0, 0.0, 0.3), shade, vein)
    return n.finish(shade, roughness, height=n.attribute("mask"), bump=0.003, creases=0)


@material
def undergrowth(n, dark="#356f31", light="#4b8a39"):
    """What shows between leaves."""
    spots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": n.attribute("local", vector=True), "Scale": 9.0})
    return n.finish(n.mix(n.smooth(spots, 0.1, 0.6), light, dark), 0.85, creases=0)


@material
def petal(n, inner, outer, start=0.12, end=0.6):
    """The mask runs from the middle of a flower to its tips."""
    shade = n.mix(n.smooth(n.attribute("mask"), start, end), inner, outer)
    return n.finish(shade, 0.55, creases=0.3)


@material
def pebble(n, colour="#b9ae9d", dark="#93897b"):
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.35, 0.68), colour, dark)
    return n.finish(shade, 0.8, height=n.noise(at, 9.0, 2.0), bump=0.004, edges=0.3, creases=0.4)


def brass(roughness=0.28):
    return metal("#dba63f", roughness, 0.75)


# Leaves and flowers. Each is made once and copied, which keeps it sharp and its file small.


def _masked(kit, vertices, faces, mask, soft=0.0):
    data = kit.mesh(vertices, faces)
    if sum(face.normal.z for face in data.polygons) < 0:
        data.flip_normals()
    values = [mask[min(range(len(vertices)), key=lambda k: (Vector(vertices[k]) - v.co).length_squared)] for v in data.vertices]
    if soft:
        # Rounds the shading, so that a clump of flat leaves still looks soft.
        normals = [(v.normal * (1 - soft) + Vector((0, 0, soft * 2))).normalized() for v in data.vertices]
        data.shade_smooth()
        data.normals_split_custom_set_from_vertices(normals)
    return data, values


def leaf(kit, wide=0.3, curl=0.2, arch=0.16, rows=(3, 2, 2)):
    """A leaf 1 m long that points along +x and curls down, to be scaled. Returns it with its mask."""
    count = kit.pick(*rows)
    vertices, faces, mask = [], [], []
    for i in range(count + 1):
        share = i / count
        half = wide * math.sin(math.pi * min(1, share**0.8 * 0.95 + 0.05)) if i < count else 0.0
        for side in (-1, 0, 1):
            vertices.append((share, side * half, arch * math.sin(math.pi * share) - curl * share**2 + abs(side) * half * 0.35))
            mask.append(1.0 if side == 0 else 0.0)
    for i in range(count):
        faces += [(i * 3 + side, i * 3 + side + 3, i * 3 + side + 4, i * 3 + side + 1) for side in (0, 1)]
    return _masked(kit, vertices, faces, mask, 0.5)


_batches = 0


def thatch(kit, shuffle, places, size, greens=GREENS, wide=0.3, lift=0.4, droop=1.0, clear=()):
    """Lays leaves like tiles over a surface. places are (point, the way out of the surface, how light it is from 0 to 1).
    No leaf reaches into the balls in `clear`, which are (centre, radius)."""
    global _batches
    _batches += 1
    kit.double_sided = True
    masters, moves = [], [[] for _ in greens]
    for i, colours in enumerate(greens):
        data, mask = leaf(kit, wide)
        away = Matrix.Translation((4 * i, 300 + 5 * (_batches % 50), -50))
        masters.append((kit.add(data, leaf_skin(*colours), mask=mask, tint=0.5, matrix=away, shelter=0, density=0.6, grain=0, template=True), away.inverted()))
    for point, way, light in places:
        point, way = Vector(point), Vector(way).normalized()
        down = Vector((shuffle.uniform(-0.7, 0.7), shuffle.uniform(-0.7, 0.7), -droop))
        heading = down - way * down.dot(way)
        if heading.length < 0.05:
            heading = way.orthogonal()
        heading = (heading.normalized() + way * shuffle.uniform(0.05, lift)).normalized()
        if any((point + heading * size * share - Vector(centre)).length < radius for centre, radius in clear for share in (0, 0.5, 1)):
            continue
        # No leaf grows into the ground.
        point.z = max(point.z, 0.03 - min(0, heading.z) * size * 1.15)
        across = way.cross(heading).normalized()
        turn = Matrix((heading, across, heading.cross(across))).transposed().to_4x4()
        pick = max(0, min(len(greens) - 1, int((light + shuffle.uniform(-0.18, 0.18)) * len(greens))))
        moves[pick].append(Matrix.Translation(point) @ turn @ Matrix.Scale(size * shuffle.uniform(0.8, 1.2), 4))
    for (master, back), all_moves in zip(masters, moves):
        kit.repeat(master, [move @ back for move in all_moves])


def ball_places(centre, radii, count, seed=1, low=-1.0, shuffle=None, hidden=lambda point: False):
    """Places for `thatch` all over an ellipsoid, lighter towards its top. `low` leaves out what faces further down."""
    centre, radii = Vector(centre), Vector(radii)
    shuffle = shuffle or random.Random(seed)
    result = []
    for way in spread_over(count, seed):
        if way.z < low:
            continue
        point = centre + Vector([way[i] * radii[i] for i in range(3)]) * shuffle.uniform(0.94, 1.03)
        if hidden(point):
            continue
        out = Vector([way[i] / radii[i] for i in range(3)]).normalized()
        result.append((point, out, 0.12 + 0.78 * (way.z + 1) / 2))
    return result


def box_places(size, count, shuffle, base=0.0, radius=0.2):
    """Places all over the sides and top of a clipped hedge that stands on `base`."""
    w, d, h = size
    areas = [w * h, w * h, d * h, d * h, w * d]
    result = []
    for face, area in enumerate(areas):
        for _ in range(round(count * area / sum(areas))):
            u, v = shuffle.uniform(-0.5, 0.5), shuffle.uniform(-0.5, 0.5)
            if face == 4:
                point, way = Vector((u * w, v * d, h)), Vector((0, 0, 1))
            elif face < 2:
                side = 1 if face else -1
                point, way = Vector((u * w, side * d / 2, (v + 0.5) * h)), Vector((0, side, 0))
            else:
                side = 1 if face == 3 else -1
                point, way = Vector((side * w / 2, u * d, (v + 0.5) * h)), Vector((side, 0, 0))
            # Pulled onto the rounded edges.
            inner = Vector((max(-w / 2 + radius, min(w / 2 - radius, point.x)), max(-d / 2 + radius, min(d / 2 - radius, point.y)), min(h - radius, point.z)))
            out = point - inner
            if out.length > 1e-4:
                way = out.normalized()
                point = inner + way * radius
            light = 0.15 + 0.4 * point.z / h + 0.38 * max(0, way.z)
            result.append((point + Vector((0, 0, base)), way, light))
    return result


def spread_over(count, seed=1):
    shuffle = random.Random(seed)
    golden = math.pi * (3 - math.sqrt(5))
    for i in range(count):
        z = 1 - 2 * (i + 0.5) / count
        angle = golden * i + shuffle.uniform(-0.25, 0.25)
        r = math.sqrt(max(0, 1 - z * z))
        yield Vector((r * math.cos(angle), r * math.sin(angle), z))


def flower_head(kit, base, colours, petals=6, radius=0.075, deep=0.034, heart="sunshine"):
    """A flower that faces +z, with petals that dip in the middle."""
    rows, around = kit.pick(2, 2, 1), petals * kit.pick(4, 2, 1)
    vertices, faces, mask = [(0, 0, -deep * 0.35)], [], [0.0]
    for row in range(1, rows + 1):
        share = row / rows
        for i in range(around):
            angle = 2 * math.pi * i / around
            lobe = abs(math.cos(petals * angle / 2)) ** 0.55 if kit.detail != "low" else 0.8
            r = share * radius * (0.45 + 0.55 * lobe if row == rows else 0.7 + 0.3 * lobe)
            vertices.append((r * math.cos(angle), r * math.sin(angle), -deep * 0.35 + deep * math.sin(share * math.pi * 0.62)))
            mask.append(share)
    faces += [(0, 1 + i, 1 + (i + 1) % around) for i in range(around)]
    for row in range(rows - 1):
        a, b = 1 + row * around, 1 + (row + 1) * around
        faces += [(a + i, b + i, b + (i + 1) % around, a + (i + 1) % around) for i in range(around)]
    data, values = _masked(kit, vertices, faces, mask)
    kit.add(data, petal(*colours), mask=values, matrix=base, tint=0.5, density=1.4)
    if heart:
        r = radius * 0.24
        kit.add(bead(kit, (2 * r, 2 * r, r * 0.85), (8, 6, 5), (2, 1, 1)), plain(heart, 0.7), matrix=base @ spot((0, 0, deep * 0.1)), tint=0.7, density=1.2)


def flowers(kit, shuffle, places, colours, petals=6, radius=0.075, **options):
    """Copies of one flower at each place, given as (point, the way it faces)."""
    kit.double_sided = True
    matrices = []
    for point, way in places:
        turn = Vector(way).to_track_quat("Z", "Y").to_matrix().to_4x4()
        matrices.append(Matrix.Translation(point) @ turn @ Matrix.Rotation(shuffle.uniform(0, 6.28), 4, "Z") @ Matrix.Scale(shuffle.uniform(0.88, 1.15), 4))
    stock(kit, lambda base: flower_head(kit, base, colours, petals, radius, **options), matrices)


def blade_leaf(kit, base, length, wide, colours, bend=0.5, rows=6):
    """A long upright leaf, as tulips have. It rises from the origin of `base` and leans towards +x."""
    kit.double_sided = True
    count = kit.steps(rows, 3)
    vertices, faces, mask = [], [], []
    for i in range(count + 1):
        share = i / count
        half = wide / 2 * (math.sin(math.pi * (0.16 + 0.84 * share)) ** 0.75 if i < count else 0)
        lean = bend * share**1.8
        for side in (-1, 0, 1):
            vertices.append((length * lean + abs(side) * half * -0.5, side * half, length * share * (1 - 0.3 * lean * share)))
            mask.append(1.0 if side == 0 else 0.0)
    for i in range(count):
        faces += [(i * 3 + side, i * 3 + side + 3, i * 3 + side + 4, i * 3 + side + 1) for side in (0, 1)]
    data = kit.mesh(vertices, faces)
    values = [mask[min(range(len(vertices)), key=lambda k: (Vector(vertices[k]) - v.co).length_squared)] for v in data.vertices]
    kit.add(data, leaf_skin(*colours), mask=values, matrix=base, tint=0.5, grain=2, shelter=0.4, density=0.8)


# Pots and stones.


def clay_pot(kit, base, radius, high, look=None, soil=True, segments=48):
    """A flower pot with a thick rim. radius is that of the rim."""
    look = look or terracotta()
    r, h = radius, high
    lip = h * 0.24
    outline = [(0.0, 0.0), (r * 0.62, 0.0), (r * 0.66, h * 0.02), (r * 0.9, h - lip), (r * 0.98, h - lip + 0.006), (r, h - lip * 0.88), (r, h - lip * 0.1), (r * 0.97, h), (r * 0.87, h), (r * 0.84, h - lip * 0.12), (r * 0.82, h - lip * 0.55), (0.0, h - lip * 0.55)]
    if kit.detail == "low":
        # A tiny pot loses its rim as well.
        outline = [outline[k] for k in ((1, 7, 8, 11) if radius < 0.2 else (0, 1, 3, 5, 7, 8, 11))]
    kit.add(kit.lathe(outline, segments, sharp=40), look, matrix=base, tint=0.5)
    if soil and (kit.detail != "low" or radius >= 0.2):
        kit.add(kit.lathe([(r * 0.85, h - lip * 0.5), (r * 0.6, h - lip * 0.36), (0.0, h - lip * 0.28)], 24), compost(), matrix=base, tint=0.5, density=0.6)


def stones(kit, places, seed=2, looks=(("#b9ae9d", "#93897b"), ("#cbbfa9", "#a5998a"), ("#a7a19c", "#827c7a"))):
    """Rounded stones. places are (point, (width, depth, height), degrees turned)."""
    shuffle = random.Random(seed)
    for index, colours in enumerate(looks):
        chosen = [place for i, place in enumerate(places) if i % len(looks) == index]

        def make(base, colours=colours):
            data = kit.ball((1, 1, 1), kit.pick(18, 14, 16))
            for v in data.vertices:
                p = v.co
                v.co = p * (1 + 0.09 * math.sin(5 * p.x + index) + 0.07 * math.cos(6 * p.y + 2 * index) + 0.05 * math.sin(7 * p.z))
            kit.add(data, pebble(*colours), matrix=base, tint=0.5)

        stock(kit, make, [spot(at, (shuffle.uniform(-8, 8), shuffle.uniform(-8, 8), turn)) @ Matrix.Diagonal((*size, 1)) for at, size, turn in chosen])


# Light shapes for parts that repeat many times. The usual ones have at least eight sides, which adds up far away.


def bead(kit, size, sides=(12, 8, 6), rows=(3, 2, 1)):
    """A dome that stands on z = 0, open underneath."""
    count, rows = kit.pick(*sides), kit.pick(*rows)
    w, d, h = size
    vertices, faces = [], []
    for row in range(rows):
        a = math.pi / 2 * row / rows
        vertices += [(w / 2 * math.cos(a) * math.cos(2 * math.pi * i / count), d / 2 * math.cos(a) * math.sin(2 * math.pi * i / count), h * math.sin(a)) for i in range(count)]
    vertices.append((0, 0, h))
    for row in range(rows - 1):
        faces += [(row * count + i, row * count + (i + 1) % count, (row + 1) * count + (i + 1) % count, (row + 1) * count + i) for i in range(count)]
    faces += [((rows - 1) * count + i, (rows - 1) * count + (i + 1) % count, rows * count) for i in range(count)]
    return outwards(kit.mesh(vertices, faces))


def outwards(data):
    """Open shapes can come out inside out. Their faces must look away from their middle."""
    middle = sum((v.co for v in data.vertices), Vector()) / len(data.vertices)
    if sum((face.center - middle).dot(face.normal) * face.area for face in data.polygons) < 0:
        data.flip_normals()
    return data


def stem(kit, points, radius, sides=(6, 4, 3), rows=(5, 3, 2)):
    """A thin tube without ends along a smooth curve."""
    count, rows = kit.pick(*sides), kit.pick(*rows)
    path = kit.curve(points, rows)
    vertices = []
    for i, p in enumerate(path):
        heading = (path[min(i + 1, rows)] - path[max(i - 1, 0)]).normalized()
        side = (Vector((1, 0, 0)) - heading * heading.x).normalized()
        other = heading.cross(side)
        vertices += [tuple(p + side * radius * math.cos(2 * math.pi * k / count) + other * radius * math.sin(2 * math.pi * k / count)) for k in range(count)]
    faces = [(i * count + k, i * count + (k + 1) % count, (i + 1) * count + (k + 1) % count, (i + 1) * count + k) for i in range(rows) for k in range(count)]
    return outwards(kit.mesh(vertices, faces))


def small_eyes(kit, spots, size=1.0):
    """The usual large eyes. Far away, two flat domes are enough."""
    if kit.detail != "low":
        return eyes(kit, spots, size)
    for centre, way in spots:
        turn = Vector(way).to_track_quat("Z", "Y").to_matrix().to_4x4()
        base = Matrix.Translation(centre) @ turn
        kit.add(bead(kit, (0.088 * size, 0.102 * size, 0.031 * size), rows=(3, 2, 2)), paint("#fffaf0", 0.12, edges=0), matrix=base, density=2.5, shelter=0.2, tint=0.5)
        kit.add(bead(kit, (0.06 * size, 0.074 * size, 0.012 * size)), paint("#2a1c1e", 0.08, edges=0), matrix=base @ Matrix.Translation((0, 0, 0.027 * size)), density=2.5, shelter=0.2, tint=0.5)

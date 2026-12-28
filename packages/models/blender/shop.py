"""Goods and fittings that the Supermarket's models share. Each kind of goods is drawn once, so what stands on a shelf
matches what the player finds loose."""

import math

from mathutils import Matrix, Vector

from city import dome
from kit import material, metal, paint, plain

HERE = Matrix.Identity(4)


def spot(at=(0, 0, 0), turn=(0, 0, 0), size=1.0):
    """A place, turned about x, then y, then z, in degrees."""
    x, y, z = (math.radians(t) for t in turn)
    return Matrix.Translation(at) @ Matrix.Rotation(z, 4, "Z") @ Matrix.Rotation(y, 4, "Y") @ Matrix.Rotation(x, 4, "X") @ Matrix.Scale(size, 4)


def put(kit, base, mesh, look, at=(0, 0, 0), turn=(0, 0, 0), **extra):
    """Adds a part at a place that is measured from `base`."""
    return kit.add(mesh, look, matrix=base @ spot(at, turn), **extra)


_drawn = 0


def stock(kit, make, places):
    """Draws goods once, out of sight, and copies them to every place. That keeps them sharp and free of each other's shade."""
    global _drawn
    if not places:
        return
    _drawn += 1
    away = Matrix.Translation((6 * (_drawn % 40), 9 * (_drawn // 40), -60))
    before = len(kit.masters)
    make(away)
    back = away.inverted()
    for part in kit.masters[before:]:
        part["template"] = True
        kit.repeat(part, [place @ back for place in places])


@material
def card(n, colour="#d6a066"):
    """Corrugated card: faint ridges and a few soft marks."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 2.6, 3.0)
    fibres = n.noise(n.stretch(at, (2.0, 30.0, 30.0)), 2.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.35, 0.7, 0.0, 0.4), colour, n.darker(colour, 0.82))
    shade = n.mix(n.smooth(fibres, 0.55, 0.75, 0.0, 0.25), shade, "#e7bd86")
    return n.finish(shade, 0.85, height=fibres, bump=0.0015, edges=0.5)


@material
def fruit(n, colour, blush, roughness=0.34, dimples=0.0):
    """Skin with a soft blush, and dimples for citrus."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.35, 0.68), colour, blush)
    return n.finish(shade, roughness, height=n.noise(at, 46.0, 2.0), bump=0.004 * dimples + 0.0003, creases=0.45)


# Goods. Each stands on z = 0 with its middle at x = 0, y = 0, and faces -y. `fine` is how many segments its curves have.


def wrap(kit, profile, around, sharp=50):
    """Like `lathe`, but it may have fewer sides, for small things in the lighter versions. It always faces outwards."""
    vertices = [(r * math.cos(2 * math.pi * i / around), r * math.sin(2 * math.pi * i / around), z) for r, z in profile for i in range(around)]
    faces = [(k * around + i, k * around + (i + 1) % around, (k + 1) * around + (i + 1) % around, (k + 1) * around + i) for k in range(len(profile) - 1) for i in range(around)]
    data = kit.clean(kit.mesh(vertices, faces))
    face = max(data.polygons, key=lambda f: f.center.xy.length)
    if face.normal.xy.dot(face.center.xy) < 0:
        data.flip_normals()
    data.set_sharp_from_angle(angle=math.radians(sharp))
    return data


def stick(kit, a, b, radius):
    """A straight wire between two points, with only as many sides as can be seen."""
    a, b = Vector(a), Vector(b)
    if kit.detail == "high":
        return kit.tube([a, b], [radius, radius], segments=5, along=1)
    count = kit.pick(5, 4, 3)
    side = (b - a).orthogonal().normalized()
    other = (b - a).normalized().cross(side)
    ways = [side * (radius * math.cos(2 * math.pi * i / count)) + other * (radius * math.sin(2 * math.pi * i / count)) for i in range(count)]
    vertices = [tuple(end + way) for end in (a, b) for way in ways]
    faces = [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)] + [tuple(reversed(range(count))), tuple(range(count, 2 * count))]
    return kit.triangulated(kit.mesh(vertices, faces))


def globe(kit, size, segments):
    """A `ball` that is simpler still in the lightest version."""
    if kit.detail != "low":
        return kit.ball(size, segments)
    w, _, h = size
    data = wrap(kit, [(0.0, h / 2), (w * 0.42, h * 0.27), (w * 0.42, -h * 0.27), (0.0, -h / 2)], 6, 180)
    data.transform(Matrix.Diagonal((1, size[1] / w, 1, 1)))
    return data


def disc(kit, radius, thick, segments, detailed=True):
    """A flat round picture. A small one has no rounded rim."""
    if detailed:
        return kit.rod(radius, thick, segments, 0.003)
    return kit.lathe([(0.0, thick / 2), (radius, thick / 2), (radius, -thick / 2)], kit.pick(16, 18, 32))


def tin(kit, base, radius=0.25, high=0.6, colour="barn red", band="cream", picture="#e2402f", leaf="leaf", fine=40, detailed=True):
    """A food tin with ribbed ends, a paper label and a picture of what is inside on both sides."""
    steel = metal("steel", 0.3, 0.85)
    r, h = radius, high
    if kit.detail != "high" and not detailed:
        around = kit.pick(12, 10, 6)
        put(kit, base, wrap(kit, [(0.0, 0.0), (r, 0.0), (r, h), (0.0, h)], around), steel, tint=0.6)
        put(kit, base, wrap(kit, [(r * 1.015, h * 0.08), (r * 1.015, h * 0.92)], around), plain(colour, 0.42), tint=0.55)
        put(kit, base, wrap(kit, [(r * 1.03, h * 0.74), (r * 1.03, h * 0.84)], around), plain(band, 0.42), tint=0.6)
        if kit.detail == "medium":
            put(kit, base, kit.ball((r * 1.05, r * 0.24, h * 0.42), 8), plain(band, 0.42), (0, -r * 0.92, h * 0.45), tint=0.65)
            put(kit, base, kit.ball((r * 0.74, r * 0.22, h * 0.29), 8), fruit(picture, picture), (0, -r * 0.98, h * 0.44), tint=0.6)
        return
    lip = r * 0.09
    ends = [(0.0, lip * 0.9), (r * 0.8, lip * 0.9), (r * 0.86, lip * 0.45), (r * 0.9, 0.0), (r * 0.97, 0.0), (r, lip * 0.5), (r, lip), (r * 0.955, lip * 1.5)]
    if kit.detail == "low" or not detailed:
        ends = [(0.0, lip * 0.8), (r * 0.88, lip * 0.8), (r * 0.93, 0.0), (r, lip * 0.4), (r * 0.955, lip * 1.5)]
    put(kit, base, kit.lathe([*ends, *[(x, h - z) for x, z in reversed(ends)]], fine, sharp=45), steel, tint=0.6)
    put(kit, base, kit.lathe([(r * 0.94, lip * 1.9), (r * 0.975, lip * 2.0), (r * 0.975, h - lip * 2.0), (r * 0.94, h - lip * 1.9)], fine, sharp=50), plain(colour, 0.42), tint=0.55)
    for z, tall in ((h * 0.23, h * 0.05), (h * 0.79, h * 0.09)):
        put(kit, base, kit.lathe([(r * 0.96, z - tall / 2), (r * 0.985, z - tall / 2), (r * 0.985, z + tall / 2), (r * 0.96, z + tall / 2)], fine, sharp=50), plain(band, 0.42), tint=0.6)
    for side in (-1, 1) if detailed else (-1,):
        turn = 0 if side < 0 else 180
        face = base @ spot((0, 0, 0), (0, 0, turn))
        put(kit, face, kit.ball((r * 1.05, r * 0.24, h * 0.42), max(9, fine // 2)), plain(band, 0.42), (0, -r * 0.9, h * 0.5), tint=0.65)
        put(kit, face, kit.ball((r * 0.74, r * 0.22, h * 0.29), max(9, fine // 2)), fruit(picture, picture), (0, -r * 0.96, h * 0.49), tint=0.6)
        if kit.detail != "low" and detailed:
            for way in (-1, 1):
                put(kit, face, kit.ball((r * 0.34, r * 0.08, h * 0.06), 10), plain(leaf, 0.5), (way * r * 0.15, -r * 1.035, h * 0.625), (0, way * 24, 0), tint=0.6)
    if detailed and kit.detail != "low":
        for ring in (0.72, 0.5):
            put(kit, base, kit.ring(r * ring, r * 0.018, fine, 8), steel, (0, 0, h - lip * 0.9), tint=0.5, density=0.7)
        # A tab to pull it open.
        put(kit, base, kit.ring(r * 0.17, r * 0.045, 20, 8), steel, (0, -r * 0.46, h - lip * 0.62), tint=0.7)
        put(kit, base, kit.box((r * 0.2, r * 0.32, r * 0.05), r * 0.02, 2), steel, (0, -r * 0.68, h - lip * 0.68), tint=0.7)


def packet(kit, base, size=(0.6, 0.3, 0.85), colour="sunshine", accent="barn red", picture="bowl", radius=0.014, detailed=True):
    """A cardboard box of food, with a picture on its front and back."""
    w, d, h = size
    put(kit, base, kit.box((w, d, h), radius, 2 if detailed else 1), plain(colour, 0.5), (0, 0, h / 2), tint=0.55)
    for side in (-1, 1) if detailed else (-1,):
        face = base @ spot((0, 0, 0), (0, 0, 0 if side < 0 else 180)) @ Matrix.Translation((0, -d / 2, 0))
        put(kit, face, kit.box((w * 0.97, 0.012, h * 0.17), 0.004, 1), plain(accent, 0.45), (0, 0, h * 0.86), tint=0.6)
        put(kit, face, kit.box((w * 0.97, 0.012, h * 0.05), 0.004, 1), plain(accent, 0.45), (0, 0, h * 0.06), tint=0.6)
        if kit.detail == "low" and not detailed:
            continue
        put(kit, face, kit.box((w * 0.62, 0.012, h * 0.045), 0.004, 1), plain("cream", 0.5), (0, -0.007, h * 0.86), tint=0.7)
        if picture == "bowl":
            put(kit, face, disc(kit, w * 0.36, 0.012, 36, detailed), plain("cream", 0.5), (0, 0, h * 0.44), (90, 0, 0), tint=0.7)
            count = kit.steps(18, 8) if detailed else 7
            half = [(w * 0.29 * math.cos(math.pi * i / count), -w * 0.24 * math.sin(math.pi * i / count)) for i in range(count + 1)]
            put(kit, face, kit.plate(half, 0.022, 0.006, 2 if detailed else 1), paint("sky", 0.3), (0, -0.008, h * 0.42), tint=0.6)
            if kit.detail != "low" and detailed:
                for i, x in enumerate((-0.2, -0.1, 0.0, 0.1, 0.2)):
                    put(kit, face, kit.ring(w * 0.052, w * 0.024, 14, 8), plain("pumpkin" if i % 2 else "straw", 0.6), (x * w, -0.012, h * 0.445 + w * (0.035 if i % 2 else 0.01)), (90, 0, 0), tint=0.7)
        elif picture == "disc":
            put(kit, face, disc(kit, w * 0.3, 0.014, 32, detailed), plain("cream", 0.5), (0, 0, h * 0.42), (90, 0, 0), tint=0.7)
            put(kit, face, disc(kit, w * 0.19, 0.016, 28, detailed), plain(accent, 0.45), (0, -0.004, h * 0.42), (90, 0, 0), tint=0.7)
        else:
            for i in range(3):
                put(kit, face, kit.box((w * (0.7 - 0.16 * i), 0.012, h * 0.08), 0.004, 1), plain(accent if i % 2 == 0 else "cream", 0.5), (0, 0, h * (0.58 - 0.14 * i)), tint=0.7)


def carton(kit, base, wide=0.42, high=0.86, colour="sky", detailed=True):
    """A milk carton with a pointed top."""
    w, h = wide, high
    wall, blue = plain("cream", 0.42), plain(colour, 0.42)
    body = h * 0.68
    put(kit, base, kit.box((w, w, body), 0.014, 2 if detailed else 1), wall, (0, 0, body / 2), tint=0.6)
    put(kit, base, kit.box((w * 1.008, w * 1.008, body * 0.34), 0.012, 2 if detailed else 1), blue, (0, 0, body * 0.19), tint=0.6)
    # The gable, whose slopes face the front and back, and the crimped ridge along its top.
    half, ridge = w * 0.497, h * 0.9
    corners = [(-half, -half, body * 0.98), (half, -half, body * 0.98), (half, half, body * 0.98), (-half, half, body * 0.98), (-half * 0.92, 0, ridge), (half * 0.92, 0, ridge)]
    gable = kit.mesh(corners, [(3, 2, 1, 0), (0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], smooth=False)
    put(kit, base, kit.triangulated(kit.soften(gable, 0.012, 2 if detailed else 1)), blue, tint=0.65)
    put(kit, base, kit.box((w * 0.96, w * 0.055, h * 0.12), 0.007, 2 if detailed else 1), blue, (0, 0, h * 0.94), tint=0.7)
    if kit.detail == "low" and not detailed:
        return
    slope = math.degrees(math.atan2(ridge - body, half))
    put(kit, base, kit.rod(w * 0.13, w * 0.12, 24 if detailed else 12), paint("barn red", 0.3), (0, -half * 0.52, body + (ridge - body) * 0.52), (slope, 0, 0), tint=0.6)
    for turn in (0, 90, 180, 270) if detailed else (0,):
        face = base @ spot((0, 0, 0), (0, 0, turn)) @ Matrix.Translation((0, -w / 2, 0))
        # A drop of milk above a wavy edge.
        count = kit.steps(20, 7) if detailed else 9
        drop = [(w * 0.17 * math.sin(a) * (1 if math.cos(a) < 0 else 1 - 0.75 * math.cos(a) ** 1.3), w * (0.19 if math.cos(a) < 0 else 0.3) * math.cos(a)) for a in [2 * math.pi * i / count for i in range(count)]]
        put(kit, face, kit.plate(drop, 0.014, 0.005, 1), blue, (0, 0, body * 0.66), tint=0.7)
        if kit.detail != "low" and detailed:
            for i in range(4):
                put(kit, face, kit.ball((w * 0.26, 0.016, w * 0.17), 12), blue, (w * (i - 1.5) * 0.25, 0, body * 0.36), tint=0.6, density=0.7)


def bottle(kit, base, radius=0.2, high=1.1, drink="pumpkin", label="cream", cap="deep leaf", band="barn red", fine=36, detailed=True):
    """A bottle of fizzy drink, with a waist, a label and a ridged cap."""
    r, h = radius, high
    if kit.detail != "high" and not detailed:
        around = kit.pick(12, 10, 6)
        put(kit, base, wrap(kit, [(0.0, 0.0), (r * 0.96, 0.0), (r, h * 0.06), (r * 0.94, h * 0.66), (r * 0.36, h * 0.88)], around, 70), paint(drink, 0.14, edges=0), tint=0.6)
        put(kit, base, wrap(kit, [(r * 1.0, h * 0.34), (r * 0.985, h * 0.56)], around), plain(label, 0.45), tint=0.65)
        put(kit, base, wrap(kit, [(r * 1.015, h * 0.5), (r * 1.01, h * 0.545)], around), plain(band, 0.45), tint=0.6)
        put(kit, base, wrap(kit, [(r * 0.42, h * 0.87), (r * 0.42, h), (0.0, h)], around), paint(cap, 0.35), tint=0.6)
        return
    outline = [(0.0, 0.02), (r * 0.55, 0.015), (r * 0.8, 0.0), (r * 0.95, h * 0.025), (r, h * 0.06), (r * 0.97, h * 0.2), (r * 0.86, h * 0.27), (r * 0.94, h * 0.33), (r * 0.94, h * 0.56), (r * 0.99, h * 0.6), (r * 0.93, h * 0.68), (r * 0.7, h * 0.77), (r * 0.45, h * 0.84), (r * 0.34, h * 0.88), (r * 0.33, h * 0.93), (0.0, h * 0.93)]
    if kit.detail == "low" or not detailed:
        outline = [(0.0, 0.0), (r * 0.94, 0.0), (r, h * 0.06), (r * 0.94, h * 0.56), (r * 0.93, h * 0.68), (r * 0.34, h * 0.88), (0.0, h * 0.93)]
    put(kit, base, kit.lathe(outline, fine, sharp=70), paint(drink, 0.14, edges=0), tint=0.6)
    put(kit, base, kit.lathe([(r * 0.9, h * 0.34), (r * 0.965, h * 0.345), (r * 0.965, h * 0.555), (r * 0.9, h * 0.56)], fine, sharp=50), plain(label, 0.45), tint=0.65)
    put(kit, base, kit.lathe([(r * 0.9, h * 0.5), (r * 0.985, h * 0.5), (r * 0.985, h * 0.545), (r * 0.9, h * 0.545)], fine, sharp=50), plain(band, 0.45), tint=0.6)
    put(kit, base, kit.lathe([(r * 0.3, h * 0.905), (r * 0.42, h * 0.905), (r * 0.42, h * 0.985), (r * 0.36, h), (0.0, h)], max(16, fine // 2), sharp=40), paint(cap, 0.35), tint=0.6)
    if not detailed or kit.detail == "low":
        return
    rib = put(kit, base, kit.box((r * 0.05, r * 0.05, h * 0.065), 0.004, 1), paint(cap, 0.35), (0, -r * 0.42, h * 0.945), tint=0.5, density=0.6)
    before = base.inverted()
    if kit.detail == "high":
        kit.repeat(rib, [base @ spot((0, 0, 0), (0, 0, 20 * i)) @ before for i in range(1, 18)])
    for side in (0, 180):
        face = base @ spot((0, 0, 0), (0, 0, side))
        put(kit, face, kit.ball((r * 0.8, r * 0.2, r * 0.8), 20), fruit("pumpkin" if drink == "pumpkin" else drink, "sunshine"), (0, -r * 0.93, h * 0.425), tint=0.6)
        put(kit, face, kit.ball((r * 0.3, r * 0.1, r * 0.14), 10), plain("leaf", 0.5), (r * 0.16, -r * 1.03, h * 0.462), (0, -24, 0), tint=0.6)


def tub(kit, base, radius=0.3, high=0.45, colour="blossom", lid="cream", scoop="#a8623c", fine=44, detailed=True):
    """A tub of ice cream."""
    r, h = radius, high
    if kit.detail != "high" and not detailed:
        around = kit.pick(12, 10, 6)
        put(kit, base, wrap(kit, [(0.0, 0.0), (r * 0.84, 0.0), (r * 0.94, h * 0.8)], around), plain(colour, 0.42), tint=0.55)
        put(kit, base, wrap(kit, [(r * 0.875, h * 0.1), (r * 0.895, h * 0.24)], around), plain(lid, 0.45), tint=0.6)
        put(kit, base, wrap(kit, [(r, h * 0.77), (r, h * 0.97), (r * 0.9, h), (0.0, h * 0.97)], around), plain(lid, 0.38), tint=0.65)
        if kit.detail == "medium":
            put(kit, base, kit.ball((r * 0.66, r * 0.2, h * 0.36), 8), plain(scoop, 0.45), (0, -r * 0.86, h * 0.5), (-6, 0, 0), tint=0.65)
        return
    put(kit, base, kit.lathe([(0.0, 0.02), (r * 0.8, 0.02), (r * 0.82, 0.0), (r * 0.86, 0.015), (r * 0.94, h * 0.8), (0.0, h * 0.8)], fine, sharp=45), plain(colour, 0.42), tint=0.55)
    put(kit, base, kit.lathe([(r * 0.835, h * 0.1), (r * 0.878, h * 0.1), (r * 0.893, h * 0.24), (r * 0.84, h * 0.24)], fine, sharp=50), plain(lid, 0.45), tint=0.6)
    top = [(0.0, h * 0.96), (r * 0.82, h * 0.96), (r * 0.87, h), (r * 0.96, h), (r, h * 0.965), (r, h * 0.78), (r * 0.95, h * 0.765), (r * 0.9, h * 0.8)]
    put(kit, base, kit.lathe(top if kit.detail != "low" and detailed else [top[0], top[1], top[3], top[5], top[7]], fine, sharp=40), plain(lid, 0.38), tint=0.65)
    for turn in (0, 180) if detailed else (0,):
        face = base @ spot((0, 0, 0), (0, 0, turn))
        put(kit, face, kit.ball((r * 0.66, r * 0.2, h * 0.36), 20 if detailed else 9), plain(lid, 0.45), (0, -r * 0.86, h * 0.5), (-6, 0, 0), tint=0.65)
        for x, z, look in ((-0.12, 0.47, scoop), (0.12, 0.47, "cream"), (0.0, 0.59, colour)):
            put(kit, face, kit.ball((r * 0.24, r * 0.16, r * 0.24), 14 if detailed else 8), plain(look, 0.5), (x * r * 1.1, -r * 0.94, h * z), tint=0.6)
    if detailed and kit.detail != "low":
        put(kit, base, kit.rod(r * 0.42, 0.014, 36, 0.005), plain(colour, 0.4), (0, 0, h * 0.965), tint=0.6)
        put(kit, base, kit.ball((r * 0.3, r * 0.3, 0.03), 20), plain(lid, 0.4), (0, 0, h * 0.975), tint=0.7)


def goods(kit, index, size=1.0, detailed=False):
    """One of twelve kinds of goods, drawn small and simply for a shelf. Returns how to make it, its width and its height."""
    fine = kit.pick(16, 18, 24)
    kinds = [
        (lambda b: tin(kit, b, 0.115, 0.27, "barn red", "cream", "#e2402f", fine=fine, detailed=detailed), 0.25, 0.27),
        (lambda b: packet(kit, b, (0.27, 0.15, 0.37), "sunshine", "barn red", "bowl", 0.008, detailed), 0.29, 0.37),
        (lambda b: bottle(kit, b, 0.085, 0.4, "pumpkin", fine=fine, detailed=detailed), 0.19, 0.4),
        (lambda b: tin(kit, b, 0.115, 0.24, "deep leaf", "sunshine", "leaf", fine=fine, detailed=detailed), 0.25, 0.24),
        (lambda b: packet(kit, b, (0.25, 0.15, 0.35), "sky", "sunshine", "disc", 0.008, detailed), 0.27, 0.35),
        (lambda b: carton(kit, b, 0.17, 0.38, "sky", detailed), 0.19, 0.38),
        (lambda b: tin(kit, b, 0.115, 0.27, "sky", "cream", "sunshine", fine=fine, detailed=detailed), 0.25, 0.27),
        (lambda b: packet(kit, b, (0.3, 0.16, 0.3), "leaf", "cream", "disc", 0.008, detailed), 0.32, 0.3),
        (lambda b: bottle(kit, b, 0.085, 0.4, "barn red", "cream", "charcoal", "sunshine", fine, detailed), 0.19, 0.4),
        (lambda b: tub(kit, b, 0.125, 0.2, "blossom", fine=fine, detailed=detailed), 0.27, 0.2),
        (lambda b: packet(kit, b, (0.24, 0.14, 0.38), "barn red", "sunshine", "bowl", 0.008, detailed), 0.26, 0.38),
        (lambda b: bottle(kit, b, 0.085, 0.38, "leaf", "cream", "barn red", "deep leaf", fine, detailed), 0.19, 0.38),
    ]
    return kinds[index % len(kinds)]


def shelve(kit, rows, wide, copies=2, step=0.17, blocks=False):
    """Fills shelves. Each row is (matrix of the middle of its front edge, kinds of goods from left to right).
    With `blocks`, the lightest version has one block of colour for each kind in a row."""
    if blocks and kit.detail == "low":
        colours = ("barn red", "sunshine", "pumpkin", "deep leaf", "sky", "cream", "sky", "leaf", "barn red", "blossom", "barn red", "leaf")
        for matrix, kinds in rows:
            share = wide / len(kinds)
            for slot, kind in enumerate(kinds):
                high = goods(kit, kind)[2]
                at = (-wide / 2 + share * (slot + 0.5), 0.1, 0)
                put(kit, matrix, kit.box((share * 0.9, 0.17, high * 0.94)), plain(colours[kind], 0.45), (at[0], 0.1, high * 0.47), tint=0.5)
                put(kit, matrix, kit.box((share * 0.9, 0.18, high * 0.2)), plain("cream" if colours[kind] != "cream" else "sky", 0.45), (at[0], 0.1, high * 0.55), tint=0.6)
        return
    places = {}
    for matrix, kinds in rows:
        widths = [goods(kit, kind)[1] for kind in kinds]
        # Every kind gets the facings that fill its share of the row.
        share = wide / len(kinds)
        for slot, (kind, width) in enumerate(zip(kinds, widths)):
            count = max(1, int(share / (width + 0.012)))
            for i in range(count):
                x = -wide / 2 + share * (slot + 0.5) + (i - (count - 1) / 2) * (width + 0.012)
                for back in range(kit.pick(copies, 1, 1)):
                    places.setdefault(kind, []).append(matrix @ spot((x, 0.1 + back * step, 0), (0, 0, 3 * math.sin(i * 5 + slot * 3 + back))))
    for kind, spots in places.items():
        stock(kit, goods(kit, kind)[0], spots)

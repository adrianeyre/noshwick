"""Materials and parts that the Building site's models share: warning stripes, poles, lattices, cabs, tracks and bricks."""

import math

from mathutils import Matrix, Vector

from city import cut, dome, glass, spread
from kit import material, metal, paint, plain, rubber
from shop import HERE, put, spot, wrap


def iron():
    """The dark paint on frames and undersides."""
    return paint("#4a4650", 0.42, edges=0.5)


def _position(n):
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    return split.outputs


@material
def warning(n, first="sunshine", second="charcoal", width=0.16, roughness=0.42):
    """Slanted stripes that warn people off. They lean the same way on every upright side."""
    x, y, z = _position(n)
    band = n.math("PINGPONG", n.math("ADD", n.math("DIVIDE", n.math("ADD", n.math("ADD", x, y), z), width * 1.414), 100.5), 1.0)
    scuffs = n.noise(n.attribute("local", vector=True), 6.0, 3.0)
    shade = n.mix(n.smooth(band, 0.48, 0.52), first, second)
    return n.finish(shade, n.smooth(scuffs, 0.3, 0.7, roughness - 0.06, roughness + 0.12), edges=0.45)


@material
def galvanised(n, colour="#aeb7be", roughness=0.42):
    """Zinc-coated steel, as scaffolding is made of: pale grey with large soft patches."""
    at = n.attribute("local", vector=True)
    patches = n.noise(at, 7.0, 2.0)
    shade = n.mix(n.smooth(patches, 0.4, 0.65, 0.0, 0.35), colour, n.darker(colour, 0.76))
    return n.finish(shade, n.smooth(patches, 0.3, 0.7, roughness - 0.08, roughness + 0.1), 0.55, edges=0.4)


@material
def clay(n, colour="#c4644a"):
    """Fired clay, sandy and slightly uneven."""
    at = n.attribute("local", vector=True)
    clouds, grit = n.noise(at, 3.2, 3.0), n.noise(at, 34.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.35, 0.7, 0.0, 0.45), colour, n.darker(colour, 0.72))
    shade = n.mix(n.smooth(grit, 0.58, 0.72, 0.0, 0.3), shade, "#e0a184")
    return n.finish(shade, 0.86, height=grit, bump=0.004, edges=0.55)


@material
def concrete(n, colour="#cdc6ba"):
    """Cast concrete with small round air holes."""
    at = n.attribute("local", vector=True)
    clouds, grit = n.noise(at, 1.9, 3.0), n.noise(at, 30.0, 2.0)
    pits = n.smooth(n.noise(at, 11.0, 0.0), 0.7, 0.76)
    shade = n.mix(n.smooth(clouds, 0.35, 0.7, 0.0, 0.4), colour, n.darker(colour, 0.8))
    shade = n.mix(n.math("MULTIPLY", pits, 0.5), shade, n.darker(colour, 0.6))
    return n.finish(shade, 0.85, height=n.math("SUBTRACT", grit, pits), bump=0.004, edges=0.4)


@material
def sand(n, colour="#e2bd77", deep="#b98d4c"):
    """Loose, damp sand."""
    at = n.attribute("local", vector=True)
    clouds, grains = n.noise(at, 1.8, 4.0), n.noise(at, 40.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.38, 0.68, 0.0, 0.6), colour, deep)
    shade = n.mix(n.smooth(grains, 0.6, 0.75, 0.0, 0.35), shade, "#f3dcae")
    return n.finish(shade, 0.95, height=n.math("ADD", grains, n.math("MULTIPLY", clouds, 2.0)), bump=0.01, creases=0.3)


@material
def netting(n, colour="#4f9b63", gap=0.09):
    """Fine safety netting, drawn as a weave of light threads over a darker ground."""
    x, y, z = _position(n)
    lines = []
    for value in (n.math("ADD", x, y), z):
        lines.append(n.math("PINGPONG", n.math("DIVIDE", value, gap / 2), 1.0))
    threads = n.math("MAXIMUM", n.smooth(lines[0], 0.62, 0.8), n.smooth(lines[1], 0.62, 0.8))
    folds = n.noise(n.attribute("local", vector=True), 1.6, 2.0)
    shade = n.mix(threads, n.darker(colour, 0.6), colour)
    shade = n.mix(n.smooth(folds, 0.4, 0.7, 0.0, 0.3), shade, n.darker(colour, 0.7))
    return n.finish(shade, 0.85, height=threads, bump=0.004, creases=0.3)


# Straight things.


def _between(a, b):
    way = b - a
    return Matrix.Translation((a + b) / 2) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4()


def pole(kit, a, b, radius, look, sides=(16, 9, 5), tint=0.5, density=0.7, matrix=HERE, capped=True):
    """A straight round bar from a to b."""
    return poles(kit, [(a, b)], radius, look, sides, tint, density, matrix, capped)


def poles(kit, ends, radius, look, sides=(12, 7, 4), tint=0.5, density=0.7, matrix=HERE, capped=True):
    """Many round bars. Those of one length are copies of each other, which keeps their texture sharp."""
    made = {}
    for a, b in ends:
        a, b = Vector(a), Vector(b)
        long = (b - a).length
        lie = matrix @ _between(a, b)
        key = round(long, 3)
        if key in made:
            part, first = made[key]
            kit.repeat(part, [lie @ first.inverted()])
            continue
        half, edge = long / 2, radius * 0.3
        side = [(radius, half), (radius, -half)]
        if capped:
            side = [(0.0, half), *side, (0.0, -half)]
            if kit.detail == "high" and radius > 0.03:
                side = [(0.0, half), (radius - edge, half), (radius, half - edge), (radius, edge - half), (radius - edge, -half), (0.0, -half)]
        made[key] = (kit.add(wrap(kit, side, kit.pick(*sides)), look, matrix=lie, tint=tint, density=density), lie)


def beam(kit, a, b, wide, high, look, radius=0.012, tint=0.5, density=0.8, matrix=HERE):
    """A straight square bar from a to b."""
    a, b = Vector(a), Vector(b)
    way = b - a
    up = Vector((0, 0, 1)) if abs(way.normalized().z) < 0.95 else Vector((0, 1, 0))
    x = way.normalized()
    y = up.cross(x).normalized()
    turned = Matrix((x, y, x.cross(y))).transposed().to_4x4()
    return kit.add(kit.box((way.length, wide, high), radius, kit.pick(2, 1, 1)), look, matrix=matrix @ Matrix.Translation((a + b) / 2) @ turned, tint=tint, density=density)


def lattice(kit, base, long, wide, bays, chord, brace, look, sides=((12, 6, 4), (8, 5, 3)), faces=(0, 1, 2, 3), ends=True):
    """A square mast that stands along z of `base`, with four corner bars and zigzag bracing on its sides."""
    half, step = wide / 2, long / bays
    corners = [(-half, -half), (half, -half), (half, half), (-half, half)]
    poles(kit, [((x, y, 0), (x, y, long)) for x, y in corners], chord, look, sides[0], matrix=base, tint=0.55)
    level, slanted = [], []
    for face in faces:
        a, b = corners[face], corners[(face + 1) % 4]
        for bay in range(bays):
            low, high = bay * step, (bay + 1) * step
            one, two = (a, b) if (bay + face) % 2 == 0 else (b, a)
            slanted.append(((*one, low), (*two, high)))
            if kit.detail != "low" and (bay > 0 or ends):
                level.append(((*a, low), (*b, low)))
        if ends:
            level.append(((*a, long), (*b, long)))
    poles(kit, slanted, brace, look, sides[1], matrix=base, tint=0.5, capped=False)
    poles(kit, level, brace, look, sides[1], matrix=base, tint=0.45, capped=False)


def jib(kit, x1, x2, z, wide, high, bays, look, chord, brace, sides=((14, 8, 5), (10, 6, 4))):
    """A long girder with two bars below and one above, joined by zigzags."""
    step = (x2 - x1) / bays
    half = wide / 2
    poles(kit, [((x1, y, z), (x2, y, z)) for y in (-half, half)], chord, look, sides[0], 0.55)
    poles(kit, [((x1 + step * 0.5, 0, z + high), (x2 - step * 0.5, 0, z + high))], chord, look, sides[0], 0.6)
    level = [((x1 + step * i, -half, z), (x1 + step * i, half, z)) for i in range(bays + 1)]
    flat = [((x1 + step * i, -half if i % 2 else half, z), (x1 + step * (i + 1), half if i % 2 else -half, z)) for i in range(bays)]
    slanted = []
    for i in range(bays):
        top = (x1 + step * (i + 0.5), 0, z + high)
        for y in (-half, half):
            slanted += [((x1 + step * i, y, z), top), (top, (x1 + step * (i + 1), y, z))]
    poles(kit, level, brace, look, sides[1], 0.45, capped=False)
    poles(kit, flat, brace, look, sides[1], 0.45, capped=False)
    poles(kit, slanted, brace, look, sides[1], 0.5, capped=False)


# Machines.


def beacon(kit, at, radius=0.09, colour="pumpkin"):
    """An amber lamp on a dark foot."""
    x, y, z = at
    kit.add(kit.rod(radius * 1.15, radius * 0.7, 20, radius * 0.15), plain("charcoal", 0.5), at=(x, y, z + radius * 0.35), tint=0.5)
    kit.add(kit.lathe([(radius, 0.0), *dome(radius, radius * 0.7, 0.0, radius * 1.7, kit.pick(7, 4, 2))], 24), paint(colour, 0.12, edges=0), at=(x, y, z + radius * 0.7), tint=0.7, density=1.4)


def cab(kit, base, size, look, sill=0.38, post=0.09, roof=None, lean=0.0, seat=True, back=True):
    """A driver's cab that faces -y, with its floor's middle at the origin of `base`: a painted sill, big windows and a roof."""
    wide, deep, high = size
    low = high * sill
    top = high - 0.09
    put(kit, base, kit.box((wide, deep, low), 0.05, 4), look, (0, 0, low / 2), tint=0.5)
    pane = kit.plate([(-deep / 2 + 0.03, low - 0.04), (deep / 2 - 0.03, low - 0.04), (deep / 2 - 0.03, top), (-deep / 2 + 0.03 + lean, top)], wide - 0.06, 0.03, 2)
    put(kit, base, pane, glass(), turn=(0, 0, 90), tint=0.55)
    for side in (-1, 1):
        x = side * (wide / 2 - post / 2 + 0.008)
        beam(kit, (x, -deep / 2 + post / 2 - 0.008, low - 0.03), (x, -deep / 2 + post / 2 - 0.008 + lean, top + 0.02), post, post, look, 0.02, 0.55, matrix=base)
        if back:
            beam(kit, (x, deep / 2 - post / 2 + 0.008, low - 0.03), (x, deep / 2 - post / 2 + 0.008, top + 0.02), post, post, look, 0.02, 0.55, matrix=base)
        beam(kit, (x, 0.12 * deep, low - 0.03), (x, 0.12 * deep, top + 0.02), post * 0.6, post * 0.8, look, 0.016, 0.5, matrix=base)
        if kit.detail != "low":
            # A door handle and its seams.
            put(kit, base, kit.box((0.04, 0.16, 0.035), 0.012, 2), metal("steel", 0.25), (side * (wide / 2 + 0.018), 0.05 * deep, low * 0.8), tint=0.6)
            put(kit, base, kit.box((0.014, 0.018, low * 0.86), 0.004, 1), plain("charcoal", 0.6), (side * wide / 2, 0.12 * deep, low * 0.5), density=0.4)
    put(kit, base, kit.box((wide + 0.12, deep + 0.14 - lean, 0.13), 0.05, 4), roof or look, (0, lean / 2, high - 0.045), tint=0.6)
    if kit.detail == "high" and seat:
        # A wiper across the front.
        put(kit, base, kit.tube([(-wide * 0.3, -deep / 2 + 0.0, low + 0.05), (0.0, -deep / 2 + 0.02 + lean * 0.4, low + (top - low) * 0.42)], [0.014, 0.011], segments=6, along=2), plain("charcoal", 0.5), tint=0.5)


def track(kit, x, front, rear, radius, width, look, rollers=3):
    """A crawler's track: a belt with cleats round a painted frame, with a wheel at each end. y runs from `front` to `rear`."""
    count = kit.steps(16, 6)
    middle, reach = (front + rear) / 2, (rear - front) / 2 - radius
    round_end = lambda way, r: [(way * reach + way * r * math.sin(math.pi * i / count), radius + way * r * math.cos(math.pi * i / count)) for i in range(count + 1)]
    outline = round_end(1, radius * 0.94) + round_end(-1, radius * 0.94)
    lie = Matrix.Translation((x, middle, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
    kit.add(kit.plate(outline, width, 0.03, 2), rubber(), matrix=lie, tint=0.45)
    side = math.copysign(1, x)
    inner = [(y, radius + (z - radius) * 0.7) for y, z in round_end(1, radius * 0.94) + round_end(-1, radius * 0.94)]
    kit.add(kit.plate([(y * 0.96, z) for y, z in inner], width + 0.03, 0.02, 2), plain("charcoal", 0.7), matrix=lie, tint=0.3)
    beam(kit, (x + side * width * 0.5, middle - reach * 0.9, radius), (x + side * width * 0.5, middle + reach * 0.9, radius), 0.07, radius * 0.62, look, 0.025, 0.5)
    ways = [(middle - reach, 0.62), (middle + reach, 0.62)]
    for y, share in ways:
        kit.add(kit.rod(radius * share, 0.08, 32, 0.02), look, at=(x + side * (width / 2 + 0.01), y, radius), turn=(0, 90, 0), tint=0.6)
        kit.add(kit.rod(radius * 0.2, 0.13, 20, 0.02), metal("steel", 0.3), at=(x + side * (width / 2 + 0.01), y, radius), turn=(0, 90, 0), tint=0.6)
    if kit.detail != "low":
        for i in range(rollers):
            y = middle - reach * 0.62 + reach * 1.24 * i / max(1, rollers - 1)
            kit.add(kit.rod(radius * 0.2, 0.09, 18, 0.015), metal("steel", 0.35), at=(x + side * width / 2, y, radius * 0.4), turn=(0, 90, 0), tint=0.5)
    # Cleats all the way round.
    straight, bend = 2 * reach, math.pi * radius
    total = 2 * (straight + bend)
    cleats = kit.pick(34, 26, 16) if total > 6 else kit.pick(28, 20, 12)
    spots = []
    for i in range(cleats):
        at = total * i / cleats
        if at < straight:
            y, z, turn = -reach + at, 0.02, 0
        elif at < straight + bend:
            angle = (at - straight) / radius
            y, z, turn = reach + (radius - 0.02) * math.sin(angle), radius - (radius - 0.02) * math.cos(angle), angle
        elif at < 2 * straight + bend:
            y, z, turn = reach - (at - straight - bend), 2 * radius - 0.02, math.pi
        else:
            angle = (at - 2 * straight - bend) / radius
            y, z, turn = -reach - (radius - 0.02) * math.sin(angle), radius + (radius - 0.02) * math.cos(angle), math.pi + angle
        spots.append(Matrix.Translation((x, middle + y, z)) @ Matrix.Rotation(turn, 4, "X"))
    first = kit.add(kit.box((width * 1.02, total / cleats * 0.55, 0.05), 0.012, 1), iron(), matrix=spots[0], tint=0.6, density=0.8)
    back = spots[0].inverted()
    kit.repeat(first, [each @ back for each in spots[1:]])


def ram(kit, a, b, radius, look=None):
    """A hydraulic ram: a painted cylinder with a bright rod that slides out of it."""
    a, b = Vector(a), Vector(b)
    middle = a + (b - a) * 0.58
    pole(kit, a, middle, radius, look or iron(), (20, 12, 6), 0.5)
    pole(kit, a + (b - a) * 0.5, b, radius * 0.55, metal("steel", 0.18), (16, 9, 5), 0.7)
    for end in (a, b):
        kit.add(kit.ball((radius * 2.3,) * 3, 14), look or iron(), at=end, tint=0.5, density=0.5)


# Loose things.


def bricks(kit, places, size=(0.5, 0.24, 0.17), colours=("#c4644a", "#b9573f"), holes=True, away=0):
    """Bricks with three holes, at each of the matrices, whose origin is the middle of a brick."""
    long, deep, high = size
    for index, colour in enumerate(colours):
        own = places[index :: len(colours)]
        if not own:
            continue
        data = kit.box(size, 0.016, kit.pick(2, 1, 1))
        if holes and kit.detail == "high":
            data = kit.box(size, 0.0001, 1)
            tools = []
            for x in (-0.29, 0, 0.29):
                tool = wrap(kit, [(0.0, high), (min(deep, long) * 0.17, high), (min(deep, long) * 0.17, -high * 0.1), (0.0, -high * 0.1)], 16)
                tool.transform(Matrix.Translation((x * long, 0, high * 0.2)))
                tools.append(tool)
            # Rounded after the holes are cut, so that their rims are soft too.
            data = kit.triangulated(kit.soften(cut(kit, data, tools), 0.013, 1, 45))
        aside = Matrix.Translation((3 * index + 9 * away, 0, -40))
        first = kit.add(data, clay(colour), matrix=aside, tint=0.35 + 0.3 * index, template=True)
        parts = [first]
        if holes and kit.detail == "medium":
            for x in (-0.29, 0, 0.29):
                parts.append(kit.add(wrap(kit, [(0.0, 0.0), (min(deep, long) * 0.17, 0.0)], 10), plain("#6e3527", 0.95), matrix=aside @ Matrix.Translation((x * long, 0, high / 2 + 0.002)), density=0.4, template=True))
        back = aside.inverted()
        for part in parts:
            kit.repeat(part, [each @ back for each in own])


def flag_board(kit, matrix, wide, high, colour="sky", mark="cream", tint=0.5):
    """A sign that faces -y with a pale border."""
    put(kit, matrix, kit.box((wide, 0.05, high), 0.022, 3), paint(mark, 0.4), tint=0.6)
    put(kit, matrix, kit.box((wide * 0.92, 0.05, high - wide * 0.08), 0.02, 3), paint(colour, 0.38), (0, -0.012, 0), tint=tint)

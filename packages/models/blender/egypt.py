"""Stone, gold, glaze and painted pictures that Ancient Egypt's models share.

The pictures are of things that the Egyptians drew: the sun, water, lotus flowers, papyrus, birds and the wedjat eye. They
are decoration and never set out as writing, because made-up writing would misrepresent a real language."""

import math
import random

from mathutils import Matrix, Vector

from kit import material, metal, paint, plain
from shop import put, spot

BLUE, RED, GREEN, GOLD = "#2f7fa8", "#c4513a", "#4f9a72", "#e8ab35"


@material
def sandstone(n, colour="#e3bf86", dark="#c79a61", bed=2.2, bump=0.012):
    """Warm stone in faint level beds, worn by sand."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    warp = n.noise(at, 1.6, 3.0)
    beds = n.noise(n.add("ShaderNodeCombineXYZ", inputs={0: 0.0, 1: 0.0, 2: n.math("ADD", split.outputs[2], n.math("MULTIPLY", warp, 0.25))}), bed, 3.0)
    grit = n.noise(at, 30.0, 3.0)
    shade = n.mix(n.smooth(beds, 0.38, 0.64, 0.0, 0.7), colour, dark)
    shade = n.mix(n.smooth(warp, 0.5, 0.72, 0.0, 0.4), shade, "#f3dcae")
    shade = n.mix(n.smooth(grit, 0.62, 0.76, 0.0, 0.22), shade, dark)
    height = n.math("ADD", n.math("MULTIPLY", beds, 0.6), n.math("MULTIPLY", grit, 0.3))
    return n.finish(shade, 0.86, height=height, bump=bump, edges=0.4, creases=0.5)


@material
def mudbrick(n, colour="#c8945c", light="#dcae78"):
    """Plastered mud brick, brushed by hand."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 1.9, 3.0, 0.4)
    strokes = n.noise(n.stretch(at, (2.0, 9.0, 2.0)), 3.0, 2.0)
    shade = n.mix(n.smooth(clouds, 0.32, 0.68), colour, light)
    return n.finish(shade, 0.9, height=strokes, bump=0.01, edges=0.3, creases=0.5)


def gold(roughness=0.26):
    return metal(GOLD, roughness, 0.75)


def glaze(colour="#2f93b0", roughness=0.16):
    """Faience, the blue-green glaze of Egypt's beads and amulets."""
    return paint(colour, roughness, edges=0.5)


def flat(kit, base, outline, look, thick=0.02, tint=0.5, density=0.8):
    """A cut-out picture that lies on a wall. The base faces -y, and the outline is in x and z."""
    return put(kit, base, kit.plate(outline, thick, thick * 0.3, 1), look, tint=tint, density=density)


def disc(kit, base, x, z, radius, look, thick=0.02, sides=26):
    count = kit.pick(sides, max(10, sides // 2), 7)
    return flat(kit, base, [(x + radius * math.cos(2 * math.pi * i / count), z + radius * math.sin(2 * math.pi * i / count)) for i in range(count)], look, thick)


def sign(kit, base, kind, size=0.4):
    """One painted picture, `size` tall, in the middle of its base."""
    s = size / 2
    red, blue, green, yellow, dark = (paint(c, 0.6, edges=0.1) for c in (RED, BLUE, GREEN, GOLD, "#4a3540"))
    if kind == "sun":
        disc(kit, base, 0, 0, s * 0.86, yellow)
        disc(kit, base, 0, 0, s * 0.58, red, 0.034)
    elif kind == "water":
        for row in (-0.55, 0.0, 0.55):
            teeth, high = 5, s * 0.17
            line = [(-s + 2 * s * i / (teeth * 2), row * s + (high if i % 2 else -high)) for i in range(teeth * 2 + 1)]
            flat(kit, base, [(x, z - high * 0.7) for x, z in line] + [(x, z + high * 0.7) for x, z in reversed(line)], blue)
    elif kind == "lotus":
        flat(kit, base, [(-s * 0.09, -s), (s * 0.09, -s), (s * 0.09, -s * 0.05), (-s * 0.09, -s * 0.05)], green)
        for turn, look in ((-52, blue), (52, blue), (-26, red), (26, red), (0, blue)):
            petal = [(0, 0), (s * 0.2, s * 0.45), (0, s * 1.05), (-s * 0.2, s * 0.45)]
            a = math.radians(turn)
            flat(kit, base, [(x * math.cos(a) + z * math.sin(a), -s * 0.1 - x * math.sin(a) + z * math.cos(a)) for x, z in petal], look, 0.02 + 0.004 * (turn == 0))
    elif kind == "papyrus":
        for turn in (-20, 0, 20):
            a = math.radians(turn)
            part = lambda shape: [(x * math.cos(a) + z * math.sin(a), -s - x * math.sin(a) + z * math.cos(a)) for x, z in shape]
            flat(kit, base, part([(-s * 0.05, 0), (s * 0.05, 0), (s * 0.05, s * 1.35), (-s * 0.05, s * 1.35)]), green)
            flat(kit, base, part([(-s * 0.06, s * 1.3), (s * 0.06, s * 1.3), (s * 0.32, s * 1.95), (-s * 0.32, s * 1.95)]), yellow if turn else green, 0.026)
    elif kind == "bird":
        flat(kit, base, [(-s * 0.95, -s * 0.15), (-s * 0.35, s * 0.05), (s * 0.1, s * 0.3), (s * 0.28, s * 0.85), (s * 0.55, s * 0.92), (s * 0.95, s * 0.6), (s * 0.56, s * 0.55), (s * 0.5, s * 0.05), (s * 0.15, -s * 0.4), (-s * 0.35, -s * 0.42)], blue)
        flat(kit, base, [(-s * 0.7, -s * 0.1), (-s * 0.2, s * 0.08), (s * 0.2, s * 0.05), (0, -s * 0.24), (-s * 0.4, -s * 0.26)], red, 0.03)
        for x in (-0.1, 0.18):
            flat(kit, base, [(s * x, -s), (s * (x + 0.09), -s), (s * (x + 0.09), -s * 0.35), (s * x, -s * 0.35)], yellow)
    elif kind == "eye":
        # The wedjat: a brow, an eye, a tear line and a curl.
        lid = [(-s, 0.05 * s)] + [(-s + 2 * s * i / 10, 0.05 * s + 0.42 * s * math.sin(math.pi * i / 10)) for i in range(1, 10)] + [(s, 0.05 * s)] + [(s - 2 * s * i / 10, 0.05 * s - 0.36 * s * math.sin(math.pi * i / 10)) for i in range(1, 10)]
        flat(kit, base, lid, dark)
        flat(kit, base, [(x * 0.8, 0.04 * s + (z - 0.04 * s) * 0.66) for x, z in lid], paint("cream", 0.5, edges=0), 0.03)
        disc(kit, base, 0, s * 0.08, s * 0.25, blue, 0.04, 18)
        flat(kit, base, [(-s, s * 0.62), (-s * 0.3, s * 0.86), (s * 0.4, s * 0.84), (s * 1.05, s * 0.55), (s * 0.4, s * 0.68), (-s * 0.3, s * 0.68)], dark)
        flat(kit, base, [(-s * 0.32, -s * 0.24), (-s * 0.12, -s * 0.3), (-s * 0.16, -s * 0.95), (-s * 0.34, -s * 0.95)], dark)
        flat(kit, base, [(s * 0.1, -s * 0.28), (s * 0.3, -s * 0.24), (s * 0.95, -s * 0.72), (s * 0.82, -s * 0.9), (s * 0.55, -s * 0.72)], dark)


def frieze(kit, base, wide, high=0.24, colours=(BLUE, GOLD, RED, GOLD), size=0.2, ground="cream"):
    """A painted band: upright blocks of colour between two lines, in the middle of its base."""
    put(kit, base, kit.box((wide, 0.03, high), 0.006, 1), paint(ground, 0.65, edges=0.2), tint=0.5)
    for z in (-1, 1):
        put(kit, base, kit.box((wide, 0.045, high * 0.14), 0.006, 1), paint(BLUE, 0.6, edges=0.2), (0, 0, z * high * 0.45), tint=0.5)
    if kit.detail == "low":
        return
    count = max(1, round(wide / size))
    for i in range(count):
        put(kit, base, kit.box((wide / count * 0.7, 0.04, high * 0.62), 0.006, 1), paint(colours[i % len(colours)], 0.6, edges=0.1), (-wide / 2 + wide * (i + 0.5) / count, 0, 0), tint=0.5, density=0.7)


def cavetto(kit, base, wide, deep, high=0.34, reach=0.2, look=None, stripes=True):
    """The flared cornice along the top of Egyptian walls, over a round moulding. z = 0 is its foot."""
    stone = look or sandstone()
    steps = kit.pick(8, 5, 2)
    out = [(reach * (1 - math.cos(math.pi / 2 * i / steps)), high * 0.8 * math.sin(math.pi / 2 * i / steps)) for i in range(steps + 1)] + [(reach, high)]
    vertices, faces = [], []
    for r, z in out:
        vertices += [(-wide / 2 - r, -deep / 2 - r, z), (wide / 2 + r, -deep / 2 - r, z), (wide / 2 + r, deep / 2 + r, z), (-wide / 2 - r, deep / 2 + r, z)]
    n = len(out)
    faces = [(4 * i + k, 4 * i + (k + 1) % 4, 4 * i + 4 + (k + 1) % 4, 4 * i + 4 + k) for i in range(n - 1) for k in range(4)]
    faces += [(3, 2, 1, 0), tuple(4 * (n - 1) + k for k in range(4))]
    shape = kit.mesh(vertices, faces)
    shape.set_sharp_from_angle(angle=math.radians(40))
    put(kit, base, shape, stone, tint=0.6)
    for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
        put(kit, base, kit.tube([(a[0] * wide / 2, a[1] * deep / 2, 0), (b[0] * wide / 2, b[1] * deep / 2, 0)], [0.05, 0.05], 10, 1), stone, tint=0.4)
    if stripes and kit.detail != "low":
        count = round(wide / 0.24)
        for i in range(count):
            x = -wide / 2 + wide * (i + 0.5) / count
            line = [(x, -deep / 2 - r - 0.012, z) for r, z in out[1:-1]]
            put(kit, base, kit.tube(line, [0.035, 0.035], 6, len(line) - 1), paint((BLUE, RED, GREEN)[i % 3], 0.6, edges=0), tint=0.5, density=0.6)


def battered(kit, base, wide, deep, high, lean=0.12, look=None, radius=0.04):
    """A wall or tower whose sides lean inwards. It stands on z = 0. lean is metres in for each metre up."""
    dx, dy = lean * high, lean * high
    vertices = [(sx * wide / 2, sy * deep / 2, 0) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(sx * (wide / 2 - dx), sy * (deep / 2 - dy), high) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7)] + [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)]
    return put(kit, base, kit.soften(kit.mesh(vertices, faces, smooth=False), radius, kit.pick(3, 2, 1), 20), look or sandstone(), tint=0.5)


def column(kit, base, radius, high, colours=(BLUE, RED, GREEN)):
    """A papyrus column: a bundle of stems with bands of colour and an open flower for its head."""
    stone = sandstone("#ecd3a0", "#d3ad72")
    put(kit, base, kit.lathe([(0.0, 0.0), (radius * 1.45, 0.0), (radius * 1.45, 0.1), (radius * 1.3, 0.14), (0.0, 0.14)], 36, sharp=50), stone, tint=0.4)
    top = high - radius * 2.2
    put(kit, base, kit.lathe([(radius * 0.8, 0.13), (radius, 0.3), (radius * 0.98, top * 0.6), (radius * 0.84, top)], 32, sharp=80), stone, tint=0.5)
    for i, z in enumerate((0.42, top - 0.42, top - 0.28, top - 0.14)):
        put(kit, base, kit.lathe([(radius * 0.8, z), (radius * (1.02 if i == 0 else 0.93), z), (radius * (1.02 if i == 0 else 0.92), z + 0.1), (radius * 0.8, z + 0.1)], 32, sharp=50), paint(colours[i % len(colours)], 0.6, edges=0.2), tint=0.5)
    bell = [(radius * 0.82, top), (radius * 0.88, top + radius * 0.6), (radius * 1.15, top + radius * 1.3), (radius * 1.62, top + radius * 1.8), (radius * 1.62, top + radius * 1.92), (0.0, top + radius * 1.92)]
    put(kit, base, kit.lathe(bell, 40, sharp=50), paint(GREEN, 0.6, edges=0.3), tint=0.55)
    if kit.detail != "low":
        for i in range(12):
            a = 2 * math.pi * i / 12
            line = [((r + 0.012) * math.cos(a), (r + 0.012) * math.sin(a), z) for r, z in bell[:4]]
            put(kit, base, kit.tube(line, [0.03, 0.045], 6, 5), paint(GOLD if i % 2 else BLUE, 0.6, edges=0), tint=0.5, density=0.6)
    put(kit, base, kit.box((radius * 1.9, radius * 1.9, radius * 0.4), 0.03, 2), stone, (0, 0, high - radius * 0.12), tint=0.5)


def figure_face(kit, base, size, skin, headdress=True):
    """A calm carved face that looks along -y, with the striped royal headcloth. z = 0 is the chin. size is the height of the face."""
    s = size
    head = kit.blob([((0, 0.05 * s, 0.55 * s), (0.86 * s, 0.9 * s, 1.06 * s)), ((0, -0.05 * s, 0.24 * s), (0.6 * s, 0.68 * s, 0.5 * s))], s * 0.035, 6, kit.pick(1500, 600, 140))
    put(kit, base, head, skin, tint=0.6, density=1.4)
    dark, white = paint("#3a2a30", 0.5, edges=0), paint("#fbf2df", 0.4, edges=0)
    for side in (-1, 1):
        put(kit, base, kit.ball((0.25 * s, 0.1 * s, 0.13 * s), 16), white, (side * 0.2 * s, -0.375 * s, 0.6 * s), (0, 0, side * 14), tint=0.6)
        put(kit, base, kit.ball((0.11 * s, 0.06 * s, 0.115 * s), 14), dark, (side * 0.19 * s, -0.42 * s, 0.6 * s), (0, 0, side * 14), tint=0.5)
        if kit.detail != "low":
            for z, r in ((0.665, 0.018), (0.535, 0.014)):
                line = [(side * x * s, y * s, (z + dz) * s) for x, y, dz in ((0.06, -0.425, -0.02), (0.2, -0.425, 0.012 if z > 0.6 else -0.01), (0.33, -0.35, -0.005), (0.43, -0.22, 0.0))]
                put(kit, base, kit.tube(line, [r * s, r * s], 6, 10), dark, density=0.7)
            put(kit, base, kit.tube([(side * x * s, y * s, z * s) for x, y, z in ((0.07, -0.42, 0.75), (0.21, -0.41, 0.785), (0.36, -0.31, 0.745))], [0.02 * s, 0.014 * s], 6, 8), dark, density=0.7)
    put(kit, base, kit.blob([((0, -0.42 * s, 0.54 * s), (0.1 * s, 0.14 * s, 0.26 * s)), ((0, -0.46 * s, 0.44 * s), (0.16 * s, 0.14 * s, 0.1 * s))], s * 0.018, 4, kit.pick(400, 180, 50)), skin, tint=0.6)
    put(kit, base, kit.ball((0.24 * s, 0.1 * s, 0.07 * s), 16), paint("#b86a52", 0.6, edges=0), (0, -0.385 * s, 0.27 * s), tint=0.6)
    if not headdress:
        return
    # The headcloth: a cap, two wings beside the face and lappets in front of the shoulders.
    cap = [((0, 0.16 * s, 0.86 * s), (1.12 * s, 1.0 * s, 0.7 * s)), ((0, 0.3 * s, 0.5 * s), (1.2 * s, 0.7 * s, 1.0 * s))]
    for side in (-1, 1):
        cap += [((side * 0.56 * s, 0.12 * s, 0.42 * s), (0.36 * s, 0.4 * s, 0.86 * s)), ((side * 0.66 * s, 0.12 * s, 0.1 * s), (0.42 * s, 0.4 * s, 0.6 * s)), ((side * 0.42 * s, -0.12 * s, -0.22 * s), (0.36 * s, 0.24 * s, 0.6 * s))]
    put(kit, base, kit.blob(cap, s * 0.04, 8, kit.pick(3200, 1200, 480)), banding(GOLD, BLUE, 0.15 * s), tint=0.5, density=kit.pick(1.2, 1.2, 2.4))
    band = [(0.47 * s * math.sin(a), 0.08 * s - 0.52 * s * math.cos(a), 0.93 * s) for a in [math.radians(-80 + 16 * i) for i in range(11)]]
    put(kit, base, kit.tube(band, [0.045 * s, 0.045 * s], 8, 14), gold(), tint=0.6)
    # The cobra over the brow.
    put(kit, base, kit.tube([(0, -0.44 * s, 0.92 * s), (0, -0.56 * s, 1.02 * s), (0, -0.52 * s, 1.18 * s), (0, -0.62 * s, 1.24 * s)], [0.05 * s, 0.075 * s, 0.04 * s], 10, 10), gold(), tint=0.6)


@material
def banding(n, first, second, width=0.12, roughness=0.55):
    """Level stripes, by height in the world."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    wave = n.math("PINGPONG", n.math("DIVIDE", split.outputs[2], width), 1.0)
    shade = n.mix(n.smooth(wave, 0.44, 0.56), first, second)
    at = n.attribute("local", vector=True)
    return n.finish(shade, roughness, height=n.noise(at, 20.0, 2.0), bump=0.002, edges=0.2, creases=0.4)


def sand(kit, base, lumps, triangles=(1200, 450, 120), voxel=0.04):
    """Sand that has drifted against something."""
    from snow import drift

    return drift(kit, base, lumps, triangles, voxel, plain("#ecd09a", 0.95, 40.0, 0.003), smooth=14)

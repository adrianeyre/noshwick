"""Slates, boards, lit windows, iron curls and cobwebs that the Haunted house's models share. All of it is friendly."""

import math

from bedroom import _cell, _flat
from kit import material, paint, plain
from reef import arm
from shop import HERE, put, spot

SLATE, BOARD, PLUM, GLOW, IRON, BONE, MOSS = "#4f7480", "#8fb0a6", "#8a4358", "#ffd067", "#46434f", "#f2e8d0", "#7f9f52"


@material
def slates(n, colour=SLATE, size=0.3):
    """Rows of roof slates in slightly different shades, with a little moss."""
    u, v = _flat(n)
    row, y = _cell(n, v, size * 0.8)
    column, x = _cell(n, n.math("ADD", u, n.math("MULTIPLY", n.math("MODULO", row, 2.0), size / 2)), size)
    each = n.math("DIVIDE", n.math("MODULO", n.math("ADD", n.math("MULTIPLY", row, 3.0), n.math("MULTIPLY", column, 5.0)), 7.0), 7.0)
    shade = n.mix(n.math("MULTIPLY", each, 0.45), colour, n.darker(colour, 0.6))
    gap = n.math("MAXIMUM", n.smooth(n.math("ABSOLUTE", x), 0.43, 0.49), n.smooth(y, -0.34, -0.47))
    shade = n.mix(n.math("MULTIPLY", gap, 0.65), shade, n.darker(colour, 0.4))
    moss = n.noise(n.attribute("local", vector=True), 1.7, 3.0)
    shade = n.mix(n.smooth(moss, 0.62, 0.74, 0.0, 0.6), shade, MOSS)
    return n.finish(shade, 0.72, height=n.math("SUBTRACT", 1.0, gap), bump=0.015, edges=0.4, creases=0.4)


@material
def boards(n, colour=BOARD, size=0.24):
    """Old painted boards that overlap, worn in places."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    row, y = _cell(n, split.outputs[2], size)
    each = n.math("DIVIDE", n.math("MODULO", n.math("MULTIPLY", row, 3.0), 5.0), 5.0)
    shade = n.mix(n.math("MULTIPLY", each, 0.25), colour, n.darker(colour, 0.7))
    worn = n.noise(n.stretch(n.attribute("local", vector=True), (2.0, 2.0, 2.0)), 2.4, 4.0)
    shade = n.mix(n.smooth(worn, 0.6, 0.7, 0.0, 0.5), shade, "#a98a68")
    shade = n.mix(n.smooth(y, -0.34, -0.48, 0.0, 0.6), shade, n.darker(colour, 0.4))
    return n.finish(shade, 0.8, height=n.smooth(y, -0.5, -0.3), bump=0.012, edges=0.4, creases=0.45)


def iron(colour=IRON):
    return plain(colour, 0.5)


def lit():
    """Warm light behind a window."""
    return plain(GLOW, 0.35, creases=0.1)


def brass():
    return paint("#e0ac3f", 0.3, 0.55)


def arch(wide, high, steps=8, point=0.0):
    """The outline of an arched window or door, which stands on z = 0. `point` makes it a pointed arch."""
    r = wide / 2
    line = [(-r, 0.0), (r, 0.0)]
    for i in range(steps + 1):
        a = math.pi * i / steps
        line.append((r * math.cos(a), high - r + r * math.sin(a) + point * wide * (1 - abs(math.cos(a)))))
    return line


def window(kit, base, wide=0.6, high=1.0, frame="cream", glow=True, bars=(1, 1), point=0.12, deep=0.08):
    """An arched window on a wall that faces -y, with a sill. It stands on the base."""
    steps = kit.pick(12, 8, 4)
    put(kit, base, kit.plate(arch(wide + 0.16, high + 0.08, steps, point), deep, 0.02, kit.pick(2, 1, 1)), paint(frame, 0.55), tint=0.55)
    put(kit, base, kit.plate(arch(wide, high, steps, point), 0.03, 0.005, 1), lit() if glow else plain("#40566a", 0.25), (0, -deep / 2 - 0.005, 0.03), tint=0.6)
    for i in range(bars[0]):
        put(kit, base, kit.box((0.045, 0.04, high - 0.04), 0.01, 1), paint(frame, 0.55), (wide * ((i + 1) / (bars[0] + 1) - 0.5), -deep / 2 - 0.02, high / 2), tint=0.5)
    for j in range(bars[1]):
        put(kit, base, kit.box((wide, 0.04, 0.045), 0.01, 1), paint(frame, 0.55), (0, -deep / 2 - 0.02, high * (j + 1) / (bars[1] + 1) * 0.92), tint=0.5)
    put(kit, base, kit.box((wide + 0.3, deep + 0.12, 0.08), 0.02, kit.pick(2, 1, 1)), paint(frame, 0.55), (0, -0.04, -0.02), tint=0.5)


def roof(kit, base, size, top, high, look, flare=0.35, lean=(0.0, 0.0), rows=(8, 5, 2), thick=0.1):
    """A four-sided roof that sweeps up from wide eaves to a smaller top, and may lean a little."""
    count = kit.pick(*rows)
    levels = [((size[0], size[1]), -thick, 0.0)]
    for i in range(count + 1):
        t = i / count
        s = (1 - t) ** (1 + flare)
        levels.append(((top[0] + (size[0] - top[0]) * s, top[1] + (size[1] - top[1]) * s), high * t, t))
    vertices = [(sx * w / 2 + lean[0] * t * t, sy * d / 2 + lean[1] * t * t, z) for (w, d), z, t in levels for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    faces = [(j * 4 + i, j * 4 + (i + 1) % 4, j * 4 + 4 + (i + 1) % 4, j * 4 + 4 + i) for j in range(len(levels) - 1) for i in range(4)]
    faces += [(3, 2, 1, 0), tuple(4 * (len(levels) - 1) + i for i in range(4))]
    data = kit.mesh(vertices, faces)
    data.set_sharp_from_angle(angle=math.radians(32))
    return put(kit, base, data, look, tint=0.5)


def finial(kit, base, high=0.5, colour="#e0ac3f"):
    """A spike with a ball, for the top of a roof or a post."""
    put(kit, base, kit.lathe([(0.0, 0.0), (0.1, 0.0), (0.05, 0.12 * high), (0.04, 0.3 * high), (0.11, 0.42 * high), (0.12, 0.52 * high), (0.06, 0.64 * high), (0.025, 0.72 * high), (0.0, high)], kit.pick(20, 14, 10), sharp=60), paint(colour, 0.32, 0.4), tint=0.6)


def curl(kit, base, size, look, flip=1, turns=1.25, thick=0.03):
    """A flat iron spiral that starts at the base and rolls inwards."""
    count = kit.pick(16, 12, 9)
    points = []
    for i in range(count + 1):
        t = i / count
        r, a = size * (1 - 0.8 * t), math.pi + 2 * math.pi * turns * t
        points.append((flip * (size + r * math.cos(a)), 0.0, r * math.sin(a)))
    put(kit, base, kit.tube(points, [thick, thick * 0.8], kit.pick(8, 6, 4), kit.pick(26, 26, 36)), look, tint=0.5, density=0.7)


def cobweb(kit, base, size=0.6):
    """A web in a corner, which the base is in: threads that spread to +x and +z."""
    thread = plain("#f4f1ea", 0.7)
    ways = [math.radians(a) for a in (4, 32, 60, 86)]
    for a in ways:
        put(kit, base, arm(kit, [(0, 0, 0), (size * math.cos(a), 0, size * math.sin(a))], [0.012, 0.009], 5, 1), thread, density=0.5)
    if kit.detail == "low":
        # From far away only the outermost threads across show.
        ends = [(0.8 * size * math.cos(a), 0, 0.8 * size * math.sin(a)) for a in ways]
        for pair in zip(ends, ends[1:]):
            put(kit, base, arm(kit, list(pair), [0.01, 0.01], 4, 1), thread, density=0.5)
        return
    for r in (0.38, 0.66, 0.92):
        points = []
        for a, b in zip(ways, ways[1:]):
            points += [(r * size * math.cos(a), 0, r * size * math.sin(a)), (r * size * 0.88 * math.cos((a + b) / 2), 0, r * size * 0.88 * math.sin((a + b) / 2))]
        points.append((r * size * math.cos(ways[-1]), 0, r * size * math.sin(ways[-1])))
        put(kit, base, kit.tube(points, [0.009, 0.009], 5, kit.pick(18, 9, 6)), thread, density=0.5)


def candle(kit, base, high=0.3, radius=0.05, lit_up=True):
    """A cream candle with drips, and a flame."""
    wax = plain("#f8efd6", 0.45, creases=0.2)
    put(kit, base, kit.lathe([(0.0, 0.0), (radius * 1.15, 0.0), (radius, 0.2 * high), (radius * 0.96, high), (radius * 0.6, high - 0.01), (0.0, high - 0.02)], kit.pick(18, 12, 8), sharp=50), wax, tint=0.6)
    if kit.detail != "low":
        for a, r in ((0.6, 0.5), (2.7, 0.7), (4.6, 0.4)):
            put(kit, base, kit.ball((radius * 0.6, radius * 0.6, high * r), 8), wax, (radius * 0.9 * math.cos(a), radius * 0.9 * math.sin(a), high * (1 - r / 2)), density=0.6, tint=0.7)
    if lit_up:
        put(kit, base, kit.lathe([(0.0, 0.0), (radius * 0.55, radius * 0.5), (radius * 0.62, radius), (radius * 0.3, radius * 2.1), (0.0, radius * 3.2)], kit.pick(14, 10, 6)), plain("#ffb937", 0.3, creases=0.0), (0, 0, high), tint=0.7)
        if kit.detail == "high":
            put(kit, base, kit.ball((radius * 0.6, radius * 0.6, radius * 1.4), 10), plain("#fff2b8", 0.3, creases=0.0), (0, -radius * 0.36, high + radius), density=0.6)


def happy_face(kit, base, size, eye="#33303c", apart=0.36, mouth=True, cheeks=None):
    """Two round eyes with a shine, and a smile, on a surface that faces -y."""
    for s in (-1, 1):
        put(kit, base, kit.ball((0.2 * size, 0.08 * size, 0.28 * size), kit.pick(18, 12, 6)), plain(eye, 0.12), (s * apart * size / 2, 0, 0.1 * size), tint=0.4)
        if kit.detail != "low":
            put(kit, base, kit.ball((0.07 * size, 0.04 * size, 0.09 * size), 8), plain("#ffffff", 0.1), (s * apart * size / 2 - 0.03 * size, -0.035 * size, 0.17 * size), density=0.6)
        if cheeks:
            put(kit, base, kit.ball((0.15 * size, 0.04 * size, 0.09 * size), kit.pick(12, 8, 5)), plain(cheeks, 0.6), (s * apart * size * 0.86, 0.015 * size, -0.1 * size), tint=0.6)
    if mouth:
        line = [(0.14 * size * math.sin(a), -0.01 * size, -0.05 * size - 0.1 * size * math.cos(a)) for a in (-1.2, -0.6, 0, 0.6, 1.2)]
        put(kit, base, kit.tube(line, [0.022 * size, 0.022 * size], kit.pick(8, 6, 4), kit.pick(10, 7, 4)), plain(eye, 0.4), density=0.6)

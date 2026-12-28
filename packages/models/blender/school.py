"""Parts that the School's models share: bars, lettering, screws, books and playground boards."""

import math

from mathutils import Matrix, Vector

from kit import material, metal, paint, plain

# Letters drawn as strokes on a grid three wide and four high, in the style of chunky toy lettering.
LETTERS = {
    "A": [[(0, 0), (0, 3), (1, 4), (2, 4), (3, 3), (3, 0)], [(0, 1.8), (3, 1.8)]],
    "B": [[(0, 0), (0, 4), (2, 4), (2.8, 3.4), (2.8, 2.7), (2, 2.1), (0, 2.1)], [(2, 2.1), (3, 1.5), (3, 0.6), (2.2, 0), (0, 0)]],
    "C": [[(3, 3.2), (2.2, 4), (0.8, 4), (0, 3.2), (0, 0.8), (0.8, 0), (2.2, 0), (3, 0.8)]],
    "H": [[(0, 0), (0, 4)], [(3, 0), (3, 4)], [(0, 2), (3, 2)]],
    "L": [[(0, 4), (0, 0), (2.7, 0)]],
    "O": [[(0.8, 0), (0, 0.8), (0, 3.2), (0.8, 4), (2.2, 4), (3, 3.2), (3, 0.8), (2.2, 0), (0.8, 0)]],
    "P": [[(0, 0), (0, 4), (2.2, 4), (3, 3.3), (3, 2.5), (2.2, 1.8), (0, 1.8)]],
    "S": [[(3, 3.3), (2.2, 4), (0.8, 4), (0, 3.3), (0, 2.7), (0.8, 2.1), (2.2, 1.9), (3, 1.3), (3, 0.7), (2.2, 0), (0.8, 0), (0, 0.7)]],
    "T": [[(0, 4), (3, 4)], [(1.5, 4), (1.5, 0)]],
    "U": [[(0, 4), (0, 0.8), (0.8, 0), (2.2, 0), (3, 0.8), (3, 4)]],
    "+": [[(0.3, 2), (2.7, 2)], [(1.5, 0.8), (1.5, 3.2)]],
    "=": [[(0.4, 1.4), (2.6, 1.4)], [(0.4, 2.6), (2.6, 2.6)]],
    "1": [[(0.6, 3.2), (1.6, 4), (1.6, 0)]],
    "2": [[(0, 3.2), (0.8, 4), (2.2, 4), (3, 3.2), (2.6, 2.2), (0, 0), (3, 0)]],
    "3": [[(0, 3.4), (0.8, 4), (2.2, 4), (2.8, 3.2), (2.2, 2.2), (1.2, 2.1)], [(2.2, 2.2), (3, 1.2), (2.2, 0), (0.8, 0), (0, 0.6)]],
    "4": [[(2.3, 0), (2.3, 4), (0, 1.2), (3, 1.2)]],
    "5": [[(2.8, 4), (0.3, 4), (0.1, 2.3), (2, 2.4), (3, 1.4), (2.2, 0), (0.8, 0), (0, 0.6)]],
}


def lettering(kit, words, matrix, high, look, weight=0.2, thick=0.02, gap=0.34, tint=0.6):
    """Raised letters that face -y, centred on a matrix. weight is a stroke's width as a share of the height."""
    unit, bold = high * (1 - weight) / 4, high * weight
    step = unit * 3 + bold + high * gap * 0.5
    total = step * len(words) - high * gap * 0.5
    for index, letter in enumerate(words):
        left = -total / 2 + index * step + bold / 2
        for line in LETTERS.get(letter, []):
            spots = [Vector((left + x * unit, y * unit - high * (1 - weight) / 2)) for x, y in line]
            for number, (a, b) in enumerate(zip(spots, spots[1:])):
                way = b - a
                turn = Matrix.Rotation(-math.atan2(way.y, way.x), 4, "Y")
                # Every other stroke is a hair thicker, so that two that overlap never flicker.
                deep = thick * (1.0 if number % 2 else 1.08)
                kit.add(kit.box((way.length + bold * 0.86, deep, bold), min(bold * 0.42, 0.02), 2), look, matrix=matrix @ Matrix.Translation(((a.x + b.x) / 2, 0, (a.y + b.y) / 2)) @ turn, tint=tint, density=0.7)


def bar(kit, points, radius, look, along=None, segments=14, tint=0.5, matrix=None, density=1.0):
    """A bent pipe of one thickness. Straight ones need no `along`."""
    return kit.add(kit.tube(points, [radius, radius], segments=segments, along=along or max(2, len(points) - 1)), look, tint=tint, matrix=matrix, density=density)


def straight(kit, points, radius, look, segments=14, tint=0.5):
    """Straight pipes from point to point, with a ball at each corner."""
    for a, b in zip(points, points[1:]):
        bar(kit, [a, b], radius, look, segments=segments, tint=tint)
    for corner in points[1:-1]:
        kit.add(kit.ball((radius * 2.02,) * 3, segments), look, at=corner, tint=tint, density=0.5)


def book(kit, at, size, colour, turn=0, tint=0.5, band=None):
    """A closed book that lies flat, with its spine at the front. at is the middle of its foot."""
    wide, deep, high = size
    base = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "Z")
    cover = plain(colour, 0.55, 60.0, 0.0008)
    board = min(0.028, high * 0.17)
    for z in (board / 2, high - board / 2):
        kit.add(kit.box((wide, deep, board), board * 0.42, 2), cover, matrix=base @ Matrix.Translation((0, 0, z)), tint=tint)
    kit.add(kit.box((wide - 0.05, deep - 0.05, high - board * 1.2), 0.008, 1), pages(), matrix=base @ Matrix.Translation((0, 0.012, high / 2)), tint=0.6)
    # The spine is round.
    spine = [(-deep / 2 + 0.02, 0.0), (-deep / 2 - 0.015, high * 0.2), (-deep / 2 - 0.028, high * 0.5), (-deep / 2 - 0.015, high * 0.8), (-deep / 2 + 0.02, high)]
    outline = [*[(y, z) for y, z in spine], (-deep / 2 + 0.05, high), (-deep / 2 + 0.05, 0.0)]
    data = kit.plate(outline, wide, 0.012, 2)
    kit.add(data, cover, matrix=base @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=tint, grain=1)
    if band:
        gold = paint(band, 0.35)
        for x in (-wide * 0.32, wide * 0.32):
            kit.add(kit.box((0.035, 0.03, high * 0.8), 0.008, 2), gold, matrix=base @ Matrix.Translation((x, -deep / 2 - 0.02, high / 2)), tint=0.7)


@material
def pages(n):
    """The edges of many sheets of paper."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    lines = n.math("PINGPONG", n.math("MULTIPLY", split.outputs[2], 55.0), 1.0)
    shade = n.mix(n.smooth(lines, 0.3, 0.9, 0.0, 0.3), "#fbf1dc", "#d8c4a0")
    return n.finish(shade, 0.85, height=lines, bump=0.002, creases=0.3)


@material
def slate(n):
    """A blackboard: deep green with cloudy traces of old chalk."""
    at = n.attribute("local", vector=True)
    dust = n.noise(n.stretch(at, (1.0, 2.4, 1.0)), 2.2, 4.0, 0.8)
    shade = n.mix(n.smooth(dust, 0.42, 0.8, 0.0, 0.4), "#2f5d50", "#7fa595")
    return n.finish(shade, 0.85, height=n.noise(at, 40.0, 2.0), bump=0.0008, creases=0.3)


@material
def chalk(n, colour="cream"):
    at = n.attribute("local", vector=True)
    grain = n.noise(at, 38.0, 3.0)
    return n.finish(n.mix(n.smooth(grain, 0.42, 0.7, 0.0, 0.5), colour, "#a9bfb0"), 0.95, creases=0.0)


@material
def canvas(n, colour, roughness=0.75):
    """Strong woven cloth, as bags are made of."""
    at = n.attribute("local", vector=True)
    weave = n.math("ADD", n.noise(n.stretch(at, (60.0, 8.0, 8.0)), 2.0, 1.0), n.noise(n.stretch(at, (8.0, 60.0, 60.0)), 2.0, 1.0))
    broad = n.noise(at, 3.4, 2.0)
    shade = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.24), colour, n.darker(colour, 0.72))
    return n.finish(shade, roughness, height=weave, bump=0.0012, edges=0.35)


def bolt(kit, spots, radius=0.03, look=None):
    """Domed screw heads. Each spot is a matrix whose z axis points out of the surface."""
    if kit.detail == "low":
        return
    look = look or metal("steel", 0.3)
    profile = [(0.0, radius * 0.6), (radius * 0.6, radius * 0.5), (radius, radius * 0.1), (radius, -radius * 0.4)]
    first = kit.add(kit.lathe(profile, 14, sharp=70), look, matrix=spots[0], tint=0.6, density=0.8)
    back = spots[0].inverted()
    kit.repeat(first, [spot @ back for spot in spots[1:]])


def rubber_foot(kit, at, radius=0.04, high=0.06):
    kit.add(kit.rod(radius, high, 16, 0.012), plain("charcoal", 0.8), at=(at[0], at[1], at[2] + high / 2), tint=0.5, density=0.6)


def base_plate(kit, x, y, radius=0.13):
    """Where a playground post meets the ground."""
    kit.add(kit.lathe([(0.0, 0.05), (radius * 0.55, 0.05), (radius * 0.7, 0.035), (radius, 0.03), (radius, 0.0)], 24, sharp=60), metal("steel", 0.45), at=(x, y, 0), tint=0.5, density=0.6)

"""The giant Fridge: a round-shouldered red fridge from long ago, with chrome handles, magnets and a child's drawing."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, wood
from kitchen import cast_iron, ceramic, chrome, enamel, fruit, turned, upright
from school import lettering


def paper(kit, x, z, y, wide, high, turn, colour="#fffaf0"):
    """A sheet stuck to the door, held by a round magnet. Returns the matrix of its face."""
    way = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Y")
    kit.add(kit.box((wide, 0.024, high), 0.006, 1), plain(colour, 0.85, 40.0, 0.0006), matrix=way, tint=0.7)
    return way @ Matrix.Translation((0, -0.014, 0))


def magnet(kit, matrix, colour, size=0.11):
    kit.add(kit.lathe([(0.0, 0.07), (size * 0.6, 0.066), (size * 0.92, 0.04), (size, 0.0)], 26, sharp=70), paint(colour, 0.14, edges=0.2), matrix=matrix @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6, density=0.9)


def drawing(kit, way):
    """A child's crayon picture of a house, a sun and a tree."""
    red, blue, green, yellow, brown = (plain(c, 0.8, 30.0, 0.002) for c in ("barn red", "sky", "leaf", "sunshine", "dark oak"))

    def shape(points, look, lift=0.008):
        kit.add(kit.plate(points, 0.016, 0.003, 1), look, matrix=way @ Matrix.Translation((0, -lift, 0)), tint=0.55)

    shape([(-0.6, -0.46), (0.6, -0.46), (0.6, -0.3), (0.2, -0.26), (-0.2, -0.31), (-0.6, -0.27)], green, 0.004)
    shape([(-0.34, -0.3), (0.18, -0.3), (0.18, 0.05), (-0.34, 0.05)], blue)
    shape([(-0.42, 0.04), (0.26, 0.04), (-0.08, 0.34)], red, 0.01)
    shape([(-0.15, -0.3), (0.0, -0.3), (0.0, -0.08), (-0.15, -0.08)], brown, 0.014)
    shape([(0.36, -0.3), (0.43, -0.3), (0.43, -0.02), (0.36, -0.02)], brown)
    count = kit.pick(18, 12, 8)
    for x, z, r, look in ((0.395, 0.08, 0.16, green), (0.42, 0.36, 0.1, yellow)):
        shape([(x + r * math.cos(2 * math.pi * i / count), z + r * math.sin(2 * math.pi * i / count)) for i in range(count)], look, 0.012)
    if kit.detail != "low":
        for i in range(8):
            a = 2 * math.pi * i / 8
            kit.add(kit.box((0.07, 0.014, 0.02), 0.004, 1), yellow, matrix=way @ Matrix.Translation((0.42 + 0.155 * math.cos(a), -0.01, 0.36 + 0.155 * math.sin(a))) @ Matrix.Rotation(-a, 4, "Y"), density=0.7)


def big_handle(kit, x, z, high, y):
    """A lever of chrome as tall as a person, on two stout mounts."""
    steel = chrome(0.12)
    kit.add(kit.tube([(x, y - 0.2, z - high / 2), (x, y - 0.27, z - high * 0.28), (x, y - 0.29, z), (x, y - 0.27, z + high * 0.28), (x, y - 0.2, z + high / 2)], [0.085, 0.105, 0.115, 0.105, 0.085], segments=30, along=34), steel, tint=0.6)
    for end in (-1, 1):
        kit.add(kit.ball((0.2, 0.2, 0.2), 26), steel, at=(x, y - 0.2, z + end * high / 2), tint=0.6)
        mount = upright((x, y, z + end * high * 0.42))
        kit.add(kit.lathe([(0.08, 0.22), (0.085, 0.08), (0.15, 0.04), (0.17, 0.0)], 32, sharp=50), steel, matrix=mount, tint=0.55)


def build(kit):
    red, cream, steel, dark = enamel("barn red", 0.16), enamel("cream"), chrome(0.14), plain("charcoal", 0.7)
    face, high = -1.86, 7.16
    # Four stout feet and a grille with slots.
    for x in (-2.15, 2.15):
        for y in (-1.25, 1.6):
            kit.add(kit.lathe([(0.0, 0.32), (0.2, 0.32), (0.2, 0.12), (0.27, 0.08), (0.27, 0.0), (0.0, 0.0)], 36, sharp=50), steel, at=(x, y, 0), tint=0.5)
    kit.add(kit.box((5.2, 3.3, 6.84), 0.42, 9), red, at=(0, 0.32, 0.24 + 3.42), tint=0.5)
    kit.add(kit.box((4.5, 0.12, 0.42), 0.05, 3), steel, at=(0, -1.34, 0.55), tint=0.45)
    for i in range(kit.pick(14, 14, 7)):
        kit.add(kit.box((0.13, 0.06, 0.26), 0.03, 2), dark, at=(-1.95 + 0.3 * i * kit.pick(1, 1, 2), -1.385, 0.55), density=0.6)
    # Two doors with soft edges, each on a dark seal.
    for z, tall in ((3.0, 4.36), (6.14, 1.76)):
        kit.add(kit.box((4.82, 0.2, tall - 0.12), 0.06, 2), dark, at=(0, -1.33, z), tint=0.3, density=0.4)
        kit.add(kit.box((5.12, 0.48, tall), 0.21, 8), red, at=(0, -1.61, z), tint=0.55)
    # A chrome band with a badge runs across the big door.
    for z in (4.72, 4.6):
        kit.add(kit.box((4.5, 0.05, 0.06), 0.02, 2), steel, at=(0, face, z), tint=0.6, density=0.8)
    kit.add(kit.box((1.5, 0.1, 0.42), 0.09, 4), steel, at=(0.9, face - 0.02, 4.66), tint=0.6)
    kit.add(kit.box((1.36, 0.08, 0.29), 0.06, 3), cream, at=(0.9, face - 0.045, 4.66), tint=0.65)
    lettering(kit, "COOL", Matrix.Translation((0.9, face - 0.092, 4.66)), 0.18, paint("barn red", 0.2), 0.24, 0.03, gap=0.4)
    big_handle(kit, -2.12, 2.95, 2.5, face)
    big_handle(kit, -2.12, 6.1, 1.0, face)
    # Hinges on the other side.
    for z in (1.0, 5.0, 5.42, 6.86):
        kit.add(kit.rod(0.11, 0.26, 26, 0.04), steel, at=(2.52, -1.42, z), tint=0.55)
        kit.add(kit.ball((0.13, 0.13, 0.1), 16), steel, at=(2.52, -1.42, z + 0.14), tint=0.6, density=0.7)
    # The drawing, a shopping list, a photograph of the sea and notes.
    way = paper(kit, 0.62, 3.45, face, 1.36, 1.06, -4)
    drawing(kit, way)
    magnet(kit, way @ Matrix.Translation((-0.54, 0, 0.42)), "sunshine")
    magnet(kit, way @ Matrix.Translation((0.56, 0, 0.44)), "sky")
    way = paper(kit, -1.0, 3.35, face, 0.82, 1.3, 3, "#fff3b0")
    kit.add(kit.box((0.82, 0.02, 0.13), 0.005, 1), plain("barn red", 0.8), matrix=way @ Matrix.Translation((0, -0.002, 0.52)), tint=0.6)
    for i in range(6):
        long = (0.44, 0.34, 0.5, 0.3, 0.42, 0.36)[i]
        kit.add(kit.box((long, 0.012, 0.03), 0.004, 1), plain("charcoal", 0.9), matrix=way @ Matrix.Translation((-0.2 + long / 2, -0.004, 0.32 - 0.15 * i)), density=0.7)
        kit.add(kit.box((0.07, 0.014, 0.07), 0.004, 1), plain("leaf" if i < 4 else "barn red", 0.8), matrix=way @ Matrix.Translation((-0.3, -0.004, 0.32 - 0.15 * i)), density=0.7)
    magnet(kit, way @ Matrix.Translation((0.0, -0.01, 0.54)), "leaf", 0.12)
    way = paper(kit, 1.35, 1.95, face, 1.0, 0.76, 5)
    kit.add(kit.box((0.86, 0.014, 0.34), 0.004, 1), plain("#a6daf0", 0.5), matrix=way @ Matrix.Translation((0, -0.004, 0.14)), tint=0.6)
    kit.add(kit.box((0.86, 0.014, 0.17), 0.004, 1), plain("sky", 0.5), matrix=way @ Matrix.Translation((0, -0.005, -0.09)), tint=0.55)
    kit.add(kit.box((0.86, 0.014, 0.12), 0.004, 1), plain("straw", 0.7), matrix=way @ Matrix.Translation((0, -0.006, -0.23)), tint=0.6)
    kit.add(kit.plate([(-0.12, -0.06), (0.16, -0.06), (0.22, 0.0), (-0.18, 0.0)], 0.02, 0.004, 1), plain("barn red", 0.5), matrix=way @ Matrix.Translation((0, -0.014, 0)), tint=0.6)
    kit.add(kit.plate([(0.0, 0.02), (0.18, 0.02), (0.0, 0.26)], 0.02, 0.004, 1), plain("cream", 0.5), matrix=way @ Matrix.Translation((0, -0.014, 0)), tint=0.7)
    magnet(kit, way @ Matrix.Translation((0, 0, 0.33)), "pumpkin", 0.1)
    # Letters, fruit and a smiling sun as magnets.
    for letter, x, z, turn, colour in (("A", -0.72, 1.95, 10, "sunshine"), ("B", -0.2, 1.75, -8, "sky"), ("C", 0.3, 1.98, 6, "leaf")):
        lettering(kit, letter, Matrix.Translation((x, face - 0.02, z)) @ Matrix.Rotation(math.radians(turn), 4, "Y"), 0.46, paint(colour, 0.18), 0.27, 0.07)
    for x, z, colour in ((0.55, 6.3, "#d8362b"), (1.0, 6.05, "#8fbe3c"), (1.5, 6.4, "#f39b26")):
        kit.add(kit.lathe([(0.0, 0.1), (0.1, 0.09), (0.17, 0.05), (0.18, 0.0)], 32, sharp=70), paint("cream", 0.2), matrix=upright((x, face, z)), tint=0.6)
        kit.add(kit.lathe([(0.0, 0.16), (0.08, 0.145), (0.13, 0.1), (0.14, 0.06)], 30, sharp=70), paint(colour, 0.15, edges=0), matrix=upright((x, face, z)), tint=0.55)
        kit.add(kit.ball((0.1, 0.05, 0.05), 12), plain("leaf", 0.5), at=(x + 0.05, face - 0.09, z + 0.15), turn=(0, -30, 0), tint=0.5, density=0.7)
    sun = upright((-0.85, face, 6.15))
    points = 12
    if kit.detail != "low":
        for i in range(points):
            kit.add(kit.plate([(-0.07, 0.0), (0.07, 0.0), (0.0, 0.17)], 0.05, 0.015, 2), paint("pumpkin", 0.25), matrix=Matrix.Translation((-0.85, face - 0.02, 6.15)) @ Matrix.Rotation(2 * math.pi * i / points, 4, "Y") @ Matrix.Translation((0, 0, 0.3)), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.12), (0.2, 0.105), (0.3, 0.06), (0.32, 0.0)], 44, sharp=70), paint("sunshine", 0.2, edges=0.1), matrix=sun, tint=0.6)
    for x in (-0.1, 0.1):
        kit.add(kit.ball((0.055, 0.03, 0.09), 14), dark, at=(-0.85 + x, face - 0.118, 6.2), density=0.8)
    smile = [(-0.85 + 0.14 * math.sin(a), face - 0.116, 6.12 - 0.07 * math.cos(a)) for a in (-1.1, -0.5, 0, 0.5, 1.1)]
    kit.add(kit.tube(smile, [0.014, 0.018, 0.014], segments=10, along=14), dark, density=0.8)
    # Magnets on the sides too, so that they are not bare.
    for side in (-1, 1):
        turn = Matrix.Translation((side * 2.6, 0, 0)) @ Matrix.Rotation(side * math.pi / 2, 4, "Z")
        for z in (2.0, 5.6):
            kit.add(kit.box((2.5, 0.05, 0.05), 0.02, 2), steel, matrix=turn @ Matrix.Translation((-0.32 * -side, -0.005, z)), tint=0.6, density=0.7)
        note = turn @ Matrix.Translation((-0.1, -0.01, 4.3 if side > 0 else 3.6)) @ Matrix.Rotation(math.radians(5 * side), 4, "Y")
        kit.add(kit.box((0.9, 0.024, 0.9), 0.006, 1), plain("blossom" if side > 0 else "#bfe3a0", 0.85), matrix=note, tint=0.7)
        if kit.detail != "low":
            for i in range(4):
                kit.add(kit.box((0.6 - 0.1 * (i % 2), 0.012, 0.035), 0.004, 1), plain("charcoal", 0.9), matrix=note @ Matrix.Translation((0, -0.014, 0.2 - 0.17 * i)), density=0.7)
        magnet(kit, note @ Matrix.Translation((0, -0.01, 0.37)), "sky" if side > 0 else "barn red")
    # The back: a black grille of pipes and a motor.
    back = 1.99
    iron = cast_iron()
    rows = kit.pick(12, 10, 6)
    for i in range(rows):
        kit.add(kit.tube([(-1.9, back + 0.05, 2.1 + 4.2 * i / (rows - 1)), (1.9, back + 0.05, 2.1 + 4.2 * i / (rows - 1))], [0.04, 0.04], segments=12, along=2), iron, tint=0.5, density=0.5)
    for x in (-1.9, 1.9):
        kit.add(kit.tube([(x, back + 0.05, 2.02), (x, back + 0.05, 6.38)], [0.05, 0.05], segments=12, along=2), iron, tint=0.5, density=0.5)
    kit.add(kit.box((3.2, 0.16, 1.0), 0.05, 3), dark, at=(0, back, 1.1), tint=0.4, density=0.5)
    kit.add(kit.ball((0.9, 0.24, 0.66), 26), iron, at=(-0.7, back + 0.02, 1.1), tint=0.5, density=0.5)
    # A basket of fruit and a biscuit tin stand on top.
    straw = plain("straw", 0.9, 50.0, 0.003)
    for i in range(4):
        r = 0.6 + 0.05 * i
        kit.add(kit.ring(r, 0.062, 56, 12), straw, at=(-1.0, 0.2, high - 0.04 + 0.095 * i), tint=0.45 + 0.1 * (i % 2))
    kit.add(kit.lathe([(0.0, 0.0), (0.62, 0.0), (0.62, 0.1), (0.0, 0.12)], 40, sharp=50), straw, at=(-1.0, 0.2, high - 0.08), tint=0.4)
    for i in range(7):
        a = 2 * math.pi * i / 6
        r = 0.36 if i < 6 else 0.0
        fruit(kit, (-1.0 + r * math.cos(a), 0.2 + r * math.sin(a), high + (0.24 if i < 6 else 0.36)), 0.36, ("#d8362b", "#f39b26", "#8fbe3c")[i % 3], turn=53 * i)
    kit.add(kit.box((1.3, 0.95, 0.4), 0.08, 5), paint("sky", 0.25), at=(1.1, 0.25, high + 0.12), tint=0.5)
    kit.add(kit.box((1.36, 1.01, 0.14), 0.05, 4), paint("cream", 0.25), at=(1.1, 0.25, high + 0.36), tint=0.6)

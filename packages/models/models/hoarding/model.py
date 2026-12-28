"""A length of the painted fence round a building site: sky blue boards with a striped foot, a sign and three lamps."""

import math

from mathutils import Matrix

from building_site import beacon, beam, flag_board, warning
from kit import paint, plain, wood
from shop import put, spot


def build(kit):
    blue, cream, oak = wood("#5fa3d3", painted=True, roughness=0.6), wood("cream", painted=True), wood("oak")
    boards = kit.pick(26, 26, 13)
    each = 7.9 / boards
    for i in range(boards):
        x = -3.95 + each * (i + 0.5)
        kit.add(kit.box((each - 0.014, 0.06, 2.0), 0.012, 1, 0.002), blue, at=(x, 0, 1.4), tint=0.35 + 0.08 * (i * 3 % 5))
    kit.add(kit.box((7.94, 0.09, 0.42), 0.02, 2), warning(width=0.3), at=(0, -0.01, 0.24), tint=0.5)
    kit.add(kit.box((8, 0.16, 0.1), 0.03, 3), cream, at=(0, 0, 2.44), tint=0.6)
    for z in (0.75, 2.0):
        kit.add(kit.box((7.9, 0.07, 0.13), 0.014, 1), oak, at=(0, 0.065, z), tint=0.5)
    for x in (-3.2, -1.1, 1.1, 3.2):
        kit.add(kit.box((0.13, 0.13, 2.44), 0.02, 2), oak, at=(x, 0.13, 1.22), tint=0.45)
        beam(kit, (x, 0.18, 1.8), (x, 0.42, 0.1), 0.09, 0.09, oak, 0.014, 0.55)
        for y in (-0.38, 0.38):
            kit.add(kit.box((0.5, 0.24, 0.2), 0.04, 3), plain("#b9b2a6", 0.9), at=(x, y, 0.1), tint=0.5)
        kit.add(kit.box((0.12, 0.6, 0.06), 0.015, 2), plain("charcoal", 0.6), at=(x, -0.1, 0.07), tint=0.5)
    for x in (-3.2, 0, 3.2):
        beacon(kit, (x, 0, 2.48), 0.085)
    # Three signs: a hard hat, a picture and a warning.
    sign = Matrix.Translation((-2.1, -0.07, 1.5))
    put(kit, sign, kit.rod(0.46, 0.05, 48, 0.014), paint("cream", 0.4), turn=(90, 0, 0), tint=0.6)
    put(kit, sign, kit.rod(0.4, 0.066, 44, 0.012), paint("#3f86c4", 0.35), turn=(90, 0, 0), tint=0.5)
    count = kit.pick(16, 9, 6)
    hat = [(0.23 * math.cos(math.pi * i / count), 0.25 * math.sin(math.pi * i / count) - 0.05) for i in range(count + 1)]
    put(kit, sign, kit.plate(hat, 0.1, 0.02, 2), paint("sunshine", 0.3), tint=0.6)
    put(kit, sign, kit.box((0.62, 0.11, 0.07), 0.03, 3), paint("sunshine", 0.3), (0, 0, -0.08), tint=0.6)
    board = Matrix.Translation((0.05, -0.07, 1.5))
    flag_board(kit, board, 1.7, 1.0, "#f3e2bd", "dark oak")
    # A picture of the house that is being built.
    put(kit, board, kit.box((0.7, 0.05, 0.4), 0.012, 2), paint("barn red", 0.4), (0, -0.026, -0.14), tint=0.5)
    put(kit, board, kit.plate([(-0.45, 0.06), (0.45, 0.06), (0, 0.36)], 0.05, 0.012, 2), paint("#6b7f8e", 0.5), (0, -0.026, 0), tint=0.5)
    put(kit, board, kit.box((0.15, 0.06, 0.25), 0.01, 1), paint("sunshine", 0.4), (0, -0.032, -0.21), tint=0.5)
    for x in (-0.22, 0.22):
        put(kit, board, kit.box((0.14, 0.06, 0.13), 0.01, 1), paint("sky", 0.3), (x, -0.032, -0.1), tint=0.6)
    put(kit, board, kit.box((1.4, 0.05, 0.05), 0.01, 1), paint("leaf", 0.5), (0, -0.026, -0.36), tint=0.5)
    danger = Matrix.Translation((2.15, -0.07, 1.46))
    put(kit, danger, kit.plate([(-0.5, -0.36), (0.5, -0.36), (0, 0.5)], 0.05, 0.022, 3), plain("charcoal", 0.5), tint=0.5)
    put(kit, danger, kit.plate([(-0.4, -0.3), (0.4, -0.3), (0, 0.385)], 0.066, 0.02, 3), paint("sunshine", 0.35), tint=0.6)
    put(kit, danger, kit.plate([(-0.045, 0.16), (0.045, 0.16), (0.026, -0.08), (-0.026, -0.08)], 0.085, 0.012, 2), plain("charcoal", 0.5), tint=0.5)
    put(kit, danger, kit.rod(0.042, 0.085, 18, 0.01), plain("charcoal", 0.5), (0, 0, -0.17), (90, 0, 0), tint=0.5)

"""A picture house: a stepped cream and red front, a canopy full of light bulbs, a tall star sign and a giant box of popcorn."""

import math

from mathutils import Matrix

from city_buildings import cooler, facing, flat_roof, resize, vent
from city import brick, glass, spread, stone, window
from kit import metal, paint, plain

WIDE, DEEP = 5.7, 4.5
BACK = 0.3


def star(points, big, small):
    return [((big if i % 2 == 0 else small) * math.sin(math.pi * i / points), (big if i % 2 == 0 else small) * math.cos(math.pi * i / points)) for i in range(points * 2)]


def popcorn(kit, at, size):
    """A striped box that overflows with popcorn."""
    base = Matrix.Translation(at) @ Matrix.Scale(size, 4)
    for side in range(4):
        turn = base @ Matrix.Rotation(math.pi / 2 * side, 4, "Z")
        for i in range(5):
            low, high = 0.112, 0.15
            strip = [((i - 2.5) * low, 0.0), ((i - 1.5) * low, 0.0), ((i - 1.5) * high, 0.9), ((i - 2.0) * high, 0.95), ((i - 2.5) * high, 0.9)]
            lean = math.atan2(0.375 - 0.28, 0.9)
            kit.add(kit.plate(strip, 0.03, 0.008, 1), paint("barn red" if i % 2 == 0 else "cream", 0.4), matrix=turn @ Matrix.Translation((0, -0.28, 0)) @ Matrix.Rotation(lean, 4, "X"), tint=0.6)
    puffs = kit.pick(46, 40, 16)
    lump = kit.add(kit.blob([((0, 0, 0), 0.15), ((0.06, 0.02, 0.03), 0.12), ((-0.05, 0.05, 0.02), 0.12), ((0.0, -0.06, 0.04), 0.11)], 0.012, 2, kit.pick(170, 80, 24)), plain("#fbe9b7", 0.75, 20.0, 0.006), at=(8, 0, -50), tint=0.7, density=1.3, shelter=0.3, template=True)
    gold = kit.add(kit.blob([((0, 0, 0), 0.14), ((0.05, -0.04, 0.03), 0.12), ((-0.05, 0.03, 0.03), 0.13)], 0.012, 2, kit.pick(150, 70, 24)), plain("#f7cf6b", 0.75, 20.0, 0.006), at=(10, 0, -50), tint=0.7, density=1.3, shelter=0.3, template=True)
    kit.add(kit.ball((0.72, 0.72, 0.5), 20), plain("#f7cf6b", 0.8), matrix=base @ Matrix.Translation((0, 0, 0.88)), tint=0.5)
    places = [[], []]
    for i, way in enumerate(kit.on_surface(puffs * 2, seed=5)):
        if way.z < 0.02:
            continue
        places[i % 2].append(base @ Matrix.Translation((way.x * 0.37, way.y * 0.37, 0.9 + way.z * 0.27)) @ Matrix.Rotation(i * 1.7, 4, "Z") @ Matrix.Rotation(i * 0.9, 4, "X") @ Matrix.Scale(kit.pick(1.0, 1.05, 1.45), 4))
    kit.repeat(lump, [place @ Matrix.Translation((-8, 0, 50)) for place in places[0]])
    kit.repeat(gold, [place @ Matrix.Translation((-10, 0, 50)) for place in places[1]])


def build(kit):
    red, cream, gold, dark = paint("barn red", 0.34, edges=0.4), paint("cream", 0.4, edges=0.4), metal("sunshine", 0.28), plain("charcoal", 0.5)
    bulb = paint("#fff0b8", 0.12, edges=0)
    kit.add(kit.box((6.1, 5.5, 0.12), 0.03, 3), stone("#cfc3ae"), at=(0, 0, 0.06), tint=0.5)
    walls = brick("#b5604a", "#dcc6a8")
    kit.add(kit.box((WIDE, DEEP, 3.7), 0.03, 2), walls, at=(0, BACK, 1.95), tint=0.5, density=1.1)
    flat_roof_at = 3.8
    base = Matrix.Translation((0, BACK, 0))
    kit.add(kit.box((WIDE + 0.1, DEEP + 0.1, 0.12), 0.03, 2), stone("#eadfc8"), at=(0, BACK, 3.72), tint=0.6)
    before = len(kit.masters)
    flat_roof(kit, WIDE, DEEP, flat_roof_at, walls, high=0.32)
    for part in kit.masters[before:]:
        part.matrix_world = base @ part.matrix_world

    # The front rises in steps towards the middle.
    front = BACK - DEEP / 2
    for step, (wide, high, out, look) in enumerate(((5.9, 3.9, 0.12, cream), (4.5, 4.5, 0.2, red), (3.3, 5.0, 0.28, cream), (2.1, 5.45, 0.36, red))):
        # Each step's back stands proud of the one before, so that no two faces share a plane.
        deep = 0.36 + out + 0.05 * step
        middle = front - out - 0.12 + deep / 2
        kit.add(kit.box((wide, deep, high), 0.05, 3), look, at=(0, middle, 0.12 + high / 2), tint=0.5)
        kit.add(kit.box((wide + 0.08, deep + 0.08, 0.1), 0.03, 2), gold, at=(0, middle, 0.12 + high), tint=0.6)
    face = front - 0.3
    # Slim ribs on each step.
    for x in (-2.72, -2.48, 2.48, 2.72):
        kit.add(kit.box((0.1, 0.1, 1.5), 0.03, 2), gold, at=(x, front - 0.23, 3.0), tint=0.5)
    for x in (-1.95, 1.95):
        kit.add(kit.box((0.22, 0.1, 1.75), 0.03, 2), cream, at=(x, front - 0.32, 3.25), tint=0.5)

    # The tall fin with a big star, framed with bulbs.
    kit.add(kit.box((1.3, 0.3, 2.9), 0.1, 4), cream, at=(0, face - 0.18, 4.1), tint=0.7)
    kit.add(kit.box((1.12, 0.3, 2.72), 0.08, 4), paint("sky", 0.34), at=(0, face - 0.21, 4.1), tint=0.4)
    out = face - 0.37
    kit.add(kit.plate(star(5, 0.5, 0.22), 0.14, 0.035, 2), gold, at=(0, out, 4.86), tint=0.7)
    # A film reel and a strip of film below it.
    kit.add(kit.rod(0.4, 0.09, 40, 0.02), dark, at=(0, out, 3.86), turn=(90, 0, 0), tint=0.6)
    for i in range(5):
        a = 2 * math.pi * i / 5 + 0.3
        kit.add(kit.rod(0.105, 0.04, 20, 0.006), cream, at=(0.235 * math.cos(a), out - 0.036, 3.86 + 0.235 * math.sin(a)), turn=(90, 0, 0), tint=0.7)
    kit.add(kit.rod(0.06, 0.05, 16, 0.01), gold, at=(0, out - 0.04, 3.86), turn=(90, 0, 0), tint=0.7)
    kit.add(kit.box((0.86, 0.05, 0.3), 0.012, 1), dark, at=(0, out + 0.01, 3.2), tint=0.6)
    for i in range(3):
        kit.add(kit.box((0.2, 0.03, 0.16), 0.01, 1), cream, at=(-0.27 + 0.27 * i, out - 0.014, 3.2), tint=0.7)
    if kit.detail != "low":
        hole = kit.add(kit.box((0.045, 0.03, 0.035), 0.006, 1), cream, tint=0.7)
        spread(kit, [hole], [Matrix.Translation((-0.38 + 0.095 * i, out - 0.014, z)) for i in range(9) for z in (3.075, 3.325)])

    # The canopy, with bulbs all round and a board that shows what is on.
    kit.add(kit.box((4.9, 1.05, 0.62), 0.07, 4), red, at=(0, face - 0.28, 2.26), tint=0.5)
    for z in (1.97, 2.55):
        kit.add(kit.box((5.0, 1.15, 0.1), 0.035, 3), gold, at=(0, face - 0.28, z), tint=0.6)
    kit.add(kit.box((4.76, 0.84, 0.06), 0.02, 2), red, at=(0, face - 0.33, 2.6), tint=0.4)
    kit.add(kit.box((3.7, 0.06, 0.38), 0.02, 2), cream, at=(0, face - 0.81, 2.26), tint=0.85)
    look = [("rocket", -1.35), ("heart", -0.45), ("ghost", 0.45), ("crown", 1.35)]
    board = face - 0.85
    for name, x in look:
        if name == "rocket":
            kit.add(kit.plate([(-0.06, -0.12), (0.06, -0.12), (0.075, 0.03), (0.0, 0.15), (-0.075, 0.03)], 0.03, 0.01, 2), paint("sky", 0.3), at=(x, board, 2.27), tint=0.6)
            kit.add(kit.plate([(-0.13, -0.14), (0.13, -0.14), (0.0, 0.02)], 0.02, 0.006, 1), red, at=(x, board + 0.004, 2.26), tint=0.6)
        elif name == "heart":
            for side in (-1, 1):
                kit.add(kit.rod(0.075, 0.03, 20, 0.008), red, at=(x + side * 0.058, board, 2.3), turn=(90, 0, 0), tint=0.6)
            kit.add(kit.plate([(-0.128, 0.0), (0.0, -0.15), (0.128, 0.0), (0.0, 0.05)], 0.03, 0.008, 1), red, at=(x, board, 2.275), tint=0.6)
        elif name == "ghost":
            kit.add(kit.rod(0.095, 0.03, 24, 0.008), paint("duck egg", 0.3), at=(x, board, 2.3), turn=(90, 0, 0), tint=0.6)
            kit.add(kit.plate([(-0.095, 0.02), (0.095, 0.02), (0.095, -0.13), (0.048, -0.09), (0.0, -0.13), (-0.048, -0.09), (-0.095, -0.13)], 0.03, 0.006, 1), paint("duck egg", 0.3), at=(x, board, 2.28), tint=0.6)
            for side in (-1, 1):
                kit.add(kit.ball((0.03, 0.02, 0.045), 10), dark, at=(x + side * 0.035, board - 0.018, 2.31))
        else:
            kit.add(kit.plate([(-0.14, -0.1), (0.14, -0.1), (0.16, 0.12), (0.075, 0.02), (0.0, 0.15), (-0.075, 0.02), (-0.16, 0.12)], 0.03, 0.006, 1), gold, at=(x, board, 2.26), tint=0.7)
    light = kit.add(kit.ball((0.1, 0.1, 0.1), 12) if kit.detail != "low" else kit.box((0.11, 0.11, 0.11)), bulb, tint=0.95, density=1.2)
    spots = [(-2.4 + 0.3 * i, face - 0.86, z) for i in range(17) for z in (1.97, 2.55)]
    spots += [(side * 2.52, face - 0.6 + 0.3 * i, z) for side in (-1, 1) for i in range(3) for z in (1.97, 2.55)]
    spots += [(side * 0.61, face - 0.34, 2.9 + 0.285 * i) for side in (-1, 1) for i in range(10)]
    if kit.detail == "low":
        spots = spots[::3]
    spread(kit, [light], [Matrix.Translation(s) for s in spots])

    # Doors, a ticket window and posters in frames.
    kit.add(kit.box((3.2, 0.1, 1.72), 0.03, 2), dark, at=(0, face - 0.09, 0.98), tint=0.4)
    for x in (-1.17, -0.39, 0.39, 1.17):
        kit.add(kit.box((0.7, 0.08, 1.56), 0.03, 3), gold, at=(x, face - 0.14, 0.92), tint=0.5)
        kit.add(kit.box((0.54, 0.09, 1.34), 0.03, 3), glass(), at=(x, face - 0.15, 0.96), tint=0.6)
        kit.add(kit.box((0.5, 0.05, 0.05), 0.016, 2), gold, at=(x, face - 0.22, 0.86), tint=0.7)
    pictures = ((-2.18, "sunshine", "barn red"), (2.18, "duck egg", "pumpkin"))
    for x, ground, shape in pictures:
        kit.add(kit.box((0.78, 0.1, 1.16), 0.03, 2), gold, at=(x, front - 0.24, 1.08), tint=0.5)
        kit.add(kit.box((0.64, 0.08, 1.02), 0.012, 1), paint(ground, 0.4), at=(x, front - 0.27, 1.08), tint=0.6)
        kit.add(kit.rod(0.2, 0.04, 32, 0.006), paint(shape, 0.4), at=(x, front - 0.31, 1.24), turn=(90, 0, 0), tint=0.6)
        for i in range(2):
            kit.add(kit.box((0.46 - 0.14 * i, 0.03, 0.07), 0.008, 1), dark, at=(x, front - 0.31, 0.86 - 0.13 * i), tint=0.6)
    # A red carpet down the step.
    kit.add(kit.box((1.5, 0.62, 0.03), 0.01, 1), plain("barn red", 0.95, 40.0, 0.003), at=(0, -2.42, 0.13), tint=0.4)

    # Sides and back.
    pane = window(kit, 0.62, 0.9, bars=(2, 2), lintel="#eadfc8")
    spread(kit, pane, [base @ facing(turn, x, z, WIDE / 2) for turn in (90, 270) for x in (-1.1, 0.3, 1.5) for z in (2.75,)] + [base @ facing(180, x, 2.75, DEEP / 2) for x in (-1.8, 0, 1.8)])
    for x in (-1.0, 1.0):
        kit.add(kit.box((0.92, 0.1, 1.6), 0.02, 2), dark, at=(x, BACK + DEEP / 2, 0.92), tint=0.4)
        for side in (-1, 1):
            kit.add(kit.box((0.4, 0.08, 1.48), 0.018, 2), paint("deep leaf", 0.4), at=(x + side * 0.21, BACK + DEEP / 2 + 0.04, 0.88), tint=0.6)
        kit.add(kit.box((0.8, 0.05, 0.05), 0.014, 1), metal(), at=(x, BACK + DEEP / 2 + 0.1, 0.9), tint=0.6)

    # The roof.
    popcorn(kit, (-1.35, 0.0, flat_roof_at), 1.75)
    cooler(kit, (1.75, 1.55, flat_roof_at), 0.95, 0)
    cooler(kit, (0.6, 1.55, flat_roof_at), 0.95, 0)
    vent(kit, (1.9, 0.2, flat_roof_at), 0.5)
    vent(kit, (1.4, 0.2, flat_roof_at), 0.36)
    resize(kit, 0.92)

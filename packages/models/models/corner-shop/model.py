"""A corner shop: brick walls, a green shop front with fruit outside and a flat above with flower boxes."""

import math
import random

from mathutils import Matrix

from city_buildings import cooler, door, facing, flat_roof, flower_box, resize, vent
from city import awning, brick, glass, spread, stone, window
from kit import paint, plain, wood

WIDE, DEEP = 3.86, 3.5


def crate(kit, at, turn, colour, seed, size=0.15):
    """A tilted wooden crate of round fruit."""
    base = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "X")
    put = lambda x, y, z: base @ Matrix.Translation((x, y, z))
    look = wood("oak")
    kit.add(kit.box((0.5, 0.36, 0.03), 0.008, 1), look, matrix=put(0, 0, 0), tint=0.4, density=0.7)
    for y in (-0.18, 0.18):
        kit.add(kit.box((0.54, 0.03, 0.15), 0.01, 1), look, matrix=put(0, y, 0.06), tint=0.6, density=0.8)
    for x in (-0.255, 0.255):
        kit.add(kit.box((0.03, 0.35, 0.15), 0.01, 1), look, matrix=put(x, 0, 0.06), tint=0.5, density=0.8)
    shuffle = random.Random(seed)
    if kit.detail == "low":
        kit.add(kit.box((0.48, 0.32, 0.1)), paint(colour, 0.25), matrix=put(0, 0, 0.12), tint=0.5)
    across, along = 3, 2
    fruit = kit.add(kit.ball((size, size, size * 0.94), 18 if kit.detail != "low" else 32), paint(colour, 0.25), tint=0.6, density=1.2)
    places = [put(-0.155 + 0.155 * i, -0.08 + 0.16 * j, 0.115 + shuffle.uniform(0, 0.02)) @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z") for i in range(across) for j in range(along)]
    places.append(put(-0.07, 0.0, 0.21))
    places.append(put(0.09, 0.02, 0.21))
    spread(kit, [fruit], places if kit.detail != "low" else places[-2:])


def build(kit):
    walls, green = brick(), paint("deep leaf", 0.34, edges=0.6)
    kit.add(kit.box((4.1, 3.84, 0.12), 0.03, 3), stone("#cfc3ae"), at=(0, 0, 0.06), tint=0.5)
    kit.add(kit.box((WIDE, DEEP, 3.45), 0.03, 2), walls, at=(0, 0.06, 1.82), tint=0.5, density=1.1)
    # Pale corner stones.
    if kit.detail != "low":
        blocks = []
        for i in range(8):
            wide = 0.34 if i % 2 else 0.24
            blocks.append(Matrix.Translation((0, 0, 0.35 + i * 0.44)) @ Matrix.Diagonal((wide / 0.34, (0.58 - wide) / 0.34, 1, 1)))
        for x in (-1, 1):
            for y in (-1, 1):
                block = kit.add(kit.box((0.34, 0.34, 0.26), 0.02, 2), stone("#eadfc8"), tint=0.6, density=0.7)
                corner = Matrix.Translation((x * (WIDE / 2 - 0.1), 0.06 + y * (DEEP / 2 - 0.1), 0))
                spread(kit, [block], [corner @ b for b in blocks])
    front = 0.06 - DEEP / 2

    # The shop front.
    kit.add(kit.box((3.5, 0.2, 1.78), 0.03, 2), green, at=(0, front - 0.02, 0.98), tint=0.45)
    kit.add(kit.box((1.9, 0.06, 1.05), 0.03, 3), glass(), at=(0.62, front - 0.12, 1.22), tint=0.6)
    for x in (-0.36, 1.6):
        kit.add(kit.box((0.09, 0.12, 1.2), 0.022, 2), green, at=(x, front - 0.13, 1.22), tint=0.7)
    for z in (0.66, 1.78):
        kit.add(kit.box((2.05, 0.12, 0.09), 0.022, 2), green, at=(0.62, front - 0.13, z), tint=0.7)
    for x in (0.3, 0.95):
        kit.add(kit.box((0.05, 0.09, 1.08), 0.014, 1), green, at=(x, front - 0.13, 1.22), tint=0.7, density=0.7)
    door(kit, (-0.98, front - 0.12, 0.12), 0, 0.78, 1.52, "barn red")
    # The board over it, with an apple, a carrot and a milk bottle.
    kit.add(kit.box((3.66, 0.24, 0.42), 0.04, 3), green, at=(0, front - 0.07, 2.08), tint=0.55)
    kit.add(kit.box((3.4, 0.05, 0.3), 0.02, 2), paint("cream", 0.35), at=(0, front - 0.185, 2.08), tint=0.7)
    face = front - 0.22
    kit.add(kit.blob([((-0.05, 0, 0), (0.18, 0.09, 0.2)), ((0.05, 0, 0), (0.18, 0.09, 0.2))], 0.012, 4, kit.pick(400, 150, 50)), paint("barn red", 0.25), at=(-1.1, face, 2.06), tint=0.6)
    kit.add(kit.box((0.1, 0.03, 0.04), 0.012, 2), paint("leaf", 0.4), at=(-1.05, face, 2.18), turn=(0, -28, 0), tint=0.6)
    kit.add(kit.tube([(0.16, face, 2.06), (0.0, face, 2.08), (-0.2, face, 2.1)], [0.062, 0.05, 0.01], segments=14, along=8), paint("pumpkin", 0.35), tint=0.6)
    for turn in (-30, 0, 30):
        a = math.radians(turn)
        kit.add(kit.tube([(0.16, face, 2.06), (0.16 + 0.13 * math.cos(a), face, 2.055 + 0.13 * math.sin(a))], [0.014, 0.018], segments=8, along=2), paint("leaf", 0.4), tint=0.6)
    kit.add(kit.lathe([(0.0, -0.12), (0.065, -0.12), (0.07, -0.1), (0.07, 0.02), (0.034, 0.075), (0.034, 0.12), (0.0, 0.12)], 24, sharp=50), paint("sky", 0.25), at=(1.1, face, 2.08), scale=(1, 0.6, 1), tint=0.8)
    awning(kit, 2.5, 0.38, 0.26, (0.62, front - 0.05, 1.98), "leaf", "cream", 0.28)

    # Fruit on a bench below the window.
    kit.add(kit.box((2.0, 0.28, 0.06), 0.018, 2), wood("dark oak"), at=(0.62, front - 0.24, 0.36), tint=0.5)
    for x in (-0.26, 1.5):
        kit.add(kit.box((0.07, 0.26, 0.24), 0.014, 1), wood("dark oak"), at=(x, front - 0.24, 0.23), tint=0.4)
    for i, colour in enumerate(("barn red", "pumpkin", "sunshine")):
        crate(kit, (-0.02 + i * 0.64, front - 0.22, 0.46), 14, colour, i)

    # Windows above and on the other walls.
    upper = window(kit, 0.72, 0.92, bars=(2, 2), lintel="#eadfc8")
    side = DEEP / 2
    spread(kit, upper, [facing(0, x, 2.96, -front) for x in (-1.05, 0.0, 1.05)]
        + [Matrix.Translation((0, 0.06, 0)) @ facing(turn, x, z, WIDE / 2) for turn in (90, 270) for x in (-0.82, 0.82) for z in (2.96, 1.2)]
        + [Matrix.Translation((0, 0.06, 0)) @ facing(180, x, 2.96, side) for x in (-1.0, 1.0)]
        + [Matrix.Translation((0, 0.06, 0)) @ facing(180, 1.0, 1.2, side)])
    flower_box(kit, 0.8, [facing(0, x, 2.5, -front + 0.06) for x in (-1.05, 0.0, 1.05)])
    door(kit, (0.9, 0.06 + side, 0.12), 180, 0.8, 1.5, "deep leaf", pane=False)
    kit.add(kit.box((WIDE + 0.12, DEEP + 0.12, 0.1), 0.03, 2), stone("#eadfc8"), at=(0, 0.06, 3.5), tint=0.6)

    flat_roof(kit, WIDE + 0.04, DEEP + 0.04, 3.58, walls, high=0.3)
    cooler(kit, (0.95, 0.75, 3.58), 0.85, 8)
    vent(kit, (-1.2, 1.0, 3.58), 0.45)
    kit.add(kit.box((0.9, 0.7, 0.18), 0.03, 2), stone("#eadfc8"), at=(-0.9, -0.1, 3.68), tint=0.5)
    kit.add(kit.box((0.78, 0.58, 0.06), 0.025, 3), glass(), at=(-0.9, -0.1, 3.79), tint=0.6)
    if kit.detail != "low":
        deck_chair(kit)
    resize(kit, 0.93)


def deck_chair(kit):
    """For sunny days on the roof."""
    chair = Matrix.Translation((0.55, -0.75, 3.62)) @ Matrix.Rotation(math.radians(-24), 4, "Z")
    for x in (-0.22, 0.22):
        for low, high in (((x, 0.32, 0.0), (x, -0.26, 0.24)), ((x, -0.3, 0.0), (x, 0.38, 0.52))):
            kit.add(kit.tube([low, high], [0.02, 0.02], segments=8, along=2), wood("oak"), matrix=chair, tint=0.6)
    for i in range(5):
        x = -0.16 + i * 0.08
        cloth = [(x, -0.24, 0.23), (x, -0.05, 0.14), (x, 0.16, 0.24), (x, 0.37, 0.5)]
        path = kit.curve(cloth, kit.steps(12, 5))
        vertices = [(p.x + s * 0.04, p.y, p.z) for p in path for s in (-1, 1)]
        faces = [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(len(path) - 1)]
        sheet = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.02, "offset": 0.0}))
        sheet.set_sharp_from_angle(angle=math.radians(50))
        kit.add(sheet, plain("sky" if i % 2 == 0 else "cream", 0.8), matrix=chair, tint=0.6)

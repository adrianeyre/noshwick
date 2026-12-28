"""A four-wheeled farm trailer, loaded with straw bales."""

import math
import random

from mathutils import Matrix, Vector

from kit import metal, paint, plain, rubber, wood
from plants import straw, wisps


def wheel(kit, spots):
    """One wheel facing +x, and a copy of it at every other place."""
    lie = Matrix.Rotation(math.pi / 2, 4, "Y")
    tyre = [(0.2, -0.1), (0.27, -0.125), (0.34, -0.115), (0.375, -0.07), (0.38, 0.0), (0.375, 0.07), (0.34, 0.115), (0.27, 0.125), (0.2, 0.1)]
    hub = [(0.0, 0.07), (0.055, 0.07), (0.065, 0.045), (0.16, 0.025), (0.2, 0.09), (0.225, 0.105), (0.225, 0.08), (0.2, -0.05), (0.0, -0.05)]
    parts = [
        (kit.add(kit.lathe(tyre if kit.detail != "low" else tyre[::2], 44, sharp=180), rubber(), tint=0.5), lie),
        (kit.add(kit.lathe(hub, 36, sharp=50), paint("sunshine", 0.35), tint=0.5), lie),
    ]
    if kit.detail != "low":
        lug = kit.add(kit.box((0.022, 0.05, 0.22), 0.008, 1), rubber(), tint=0.6)
        parts += [(lug, lie @ Matrix.Rotation(2 * math.pi * i / 22, 4, "Z") @ Matrix.Translation((0.376, 0, 0))) for i in range(22)]
        bolt = kit.add(kit.rod(0.016, 0.03, 8), metal(), tint=0.5)
        parts += [(bolt, lie @ Matrix.Rotation(2 * math.pi * i / 5, 4, "Z") @ Matrix.Translation((0.11, 0, 0.042))) for i in range(5)]
    placed = set()
    for spot in spots:
        for part, own in parts:
            if part.name not in placed:
                placed.add(part.name)
                part.matrix_world = spot @ own
            else:
                kit.repeat(part, [spot @ own])


def bale(kit, shuffle, spots):
    """Three different bales, repeated."""
    kinds = []
    for kind in range(3):
        parts = []
        away = Matrix.Translation((6 * kind, 0, -50))
        flakes = kit.pick(5, 5, 1)
        for i in range(flakes):
            size = (1.12 / flakes + 0.025, 0.66 - (0.035 if i in (1, 3) else 0) + shuffle.uniform(-0.015, 0.015), 0.5 - (0.035 if i in (1, 3) else 0) + shuffle.uniform(-0.015, 0.015))
            parts.append(kit.add(kit.box(size, 0.04, 2, bend=0.01), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), matrix=away @ Matrix.Translation((-0.56 + 1.12 * (i + 0.5) / flakes, 0, 0)), grain=1, tint=0.25 + 0.5 * shuffle.random(), template=True, density=0.8))
        for x in kit.pick((-0.224, 0.224), (-0.224, 0.224), (0,)):
            loop = [(x, 0.327 * a, 0.247 * b) for a, b in ((-1, -0.9), (-1, 0), (-1, 0.8), (-0.85, 1), (0, 1.0), (0.85, 1), (1, 0.8), (1, 0), (1, -0.9))]
            parts.append(kit.add(kit.tube(loop, [0.012, 0.012], segments=6, along=20), plain("sky", 0.7), matrix=away, template=True, density=0.6))
        kinds.append((parts, away.inverted()))
    for index, spot in enumerate(spots):
        parts, back = kinds[index % 3]
        for part in parts:
            kit.repeat(part, [spot @ back])


def build(kit):
    shuffle = random.Random(7)
    red, dark = paint("barn red", 0.36), paint("charcoal", 0.5)
    deck, front, back = 0.82, -1.45, 1.8
    long, middle = back - front, (front + back) / 2
    for i in range(9):
        kit.add(kit.box((0.205, long, 0.06), 0.014, 2, bend=0.003), wood(("oak", "#cb9459", "#b57c48")[i % 3]), at=(-0.86 + 0.215 * i, middle, deck), grain=1, density=0.7)
    for x in (-0.99, 0.99):
        kit.add(kit.box((0.06, long + 0.06, 0.16), 0.02), red, at=(x, middle, deck - 0.02), tint=0.5)
    for x in (-0.45, 0.45):
        kit.add(kit.box((0.1, long, 0.12), 0.02), dark, at=(x, middle, deck - 0.09), tint=0.5)
    # A slatted frame at each end.
    for y in (front, back):
        kit.add(kit.box((2.04, 0.06, 0.16), 0.02), red, at=(0, y, deck - 0.02), tint=0.5)
        for x in (-0.93, 0.0, 0.93):
            kit.add(kit.box((0.08, 0.07, 1.02), 0.02), wood("dark oak"), at=(x, y, deck + 0.46), turn=(4 if y > 0 else -4, 0, 0))
        for z in (0.3, 0.6, 0.9):
            kit.add(kit.box((2.0, 0.045, 0.13), 0.016), wood("barn red", painted=True), at=(0, y + (0.018 + z * 0.02) * (-1 if y < 0 else 1) * 1.0, deck + z), grain=0)
    # Lamps at the back.
    for x in (-0.8, 0.8):
        kit.add(kit.rod(0.05, 0.03, 18), paint("#e2402f", roughness=0.15, edges=0), at=(x, back + 0.04, deck - 0.02), turn=(90, 0, 0), density=1.5)

    # Axles, wheels and the tow bar.
    for y in (-0.88, 1.22):
        kit.add(kit.rod(0.05, 1.6, 14), dark, at=(0, y, 0.38), turn=(0, 90, 0), tint=0.5)
        for x in (-0.45, 0.45):
            kit.add(kit.box((0.09, 0.3, 0.36), 0.03), dark, at=(x, y, 0.55), tint=0.5)
    wheel(kit, [Matrix.Translation((side * 0.84, y, 0.38)) @ Matrix.Rotation(0 if side > 0 else math.pi, 4, "Z") for side in (1, -1) for y in (-0.88, 1.22)])
    for side in (-1, 1):
        kit.add(kit.tube([(side * 0.42, -0.9, 0.5), (side * 0.2, -1.5, 0.46), (0, -1.83, 0.44)], [0.036, 0.036], segments=12, along=10), dark, tint=0.5)
    kit.add(kit.ring(0.07, 0.024, 24, 8), metal(), at=(0, -1.89, 0.44), tint=0.5)

    spots = []
    top = deck + 0.03 + 0.25
    for layer, (rows, across) in enumerate((((-1.05, -0.37, 0.31, 0.99, 1.45), 2), ((-0.72, -0.04, 0.64), 2))):
        for row, y in enumerate(rows[:4] if layer == 0 else rows):
            for side in (-1, 1):
                turn = shuffle.uniform(-3, 3)
                spots.append(Matrix.Translation((side * (0.49 if layer == 0 else 0.46), y + (0.08 if layer == 0 else 0.2), top + layer * 0.49)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Scale(0.85 if layer == 0 else 0.82, 4, (1, 0, 0)))
    bale(kit, shuffle, spots)
    loose = []
    for _ in range(kit.pick(90, 36, 8)):
        side = shuffle.choice((-1, 1))
        if shuffle.random() < 0.5:
            loose.append((Vector((shuffle.uniform(-0.85, 0.85), shuffle.uniform(-0.75, 1.1), deck + 1.02)), Vector((0, 0, 1))))
        else:
            loose.append((Vector((side * 0.96, shuffle.uniform(-1.2, 1.3), deck + shuffle.uniform(0.1, 0.48))), Vector((side, 0, 0))))
    wisps(kit, shuffle, loose, 0.1, 0.0065)

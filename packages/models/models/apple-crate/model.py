"""A slatted wooden crate, heaped with red and green apples."""

import math
import random

from mathutils import Matrix, Vector

from kit import material, wood

WIDE, DEEP, TALL = 1.06, 0.86, 0.6


@material
def skin(n, dark, light, streak):
    at = n.attribute("local", vector=True)
    blush = n.smooth(n.noise(at, 6.0, 2.0), 0.4, 0.62)
    streaks = n.noise(n.stretch(at, (3.0, 30.0, 30.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(streaks, 0.52, 0.8, 0.0, 0.4), n.mix(blush, dark, light), streak)
    return n.finish(shade, 0.24, creases=0.55)


def build(kit):
    shuffle = random.Random(3)
    oak = lambda: wood(shuffle.choice(["oak", "#cb9459", "#b57c48"]))
    slat = (TALL - 0.05) / 3
    for y in (-DEEP / 2 + 0.018, DEEP / 2 - 0.018):
        for i in range(3):
            kit.add(kit.box((WIDE, 0.036, slat - 0.03), 0.011, 2, bend=0.004), oak(), at=(0, y, 0.05 + slat * (i + 0.5)))
    for x in (-WIDE / 2 + 0.045, WIDE / 2 - 0.045):
        for i in range(3):
            kit.add(kit.box((0.036, DEEP - 0.08, slat - 0.03), 0.011, 2, bend=0.004), oak(), at=(x, 0, 0.05 + slat * (i + 0.5)))
        for y in (-DEEP / 2 + 0.065, DEEP / 2 - 0.065):
            kit.add(kit.box((0.06, 0.06, TALL), 0.012, 2), wood("dark oak"), at=(x - math.copysign(0.045, x), y, TALL / 2))
    for i in range(4):
        kit.add(kit.box((WIDE - 0.06, 0.19, 0.035), 0.01, 1), oak(), at=(0, -0.3 + 0.2 * i, 0.035), density=0.4)
    if kit.detail != "low":
        nail = kit.add(kit.rod(0.011, 0.012, 8), wood("charcoal", painted=True), at=(0, 0, 0), turn=(90, 0, 0), tint=0.5)
        spots = [(side * (WIDE / 2 - 0.09), front * (DEEP / 2 + 0.001), 0.05 + slat * (i + 0.5)) for side in (-1, 1) for front in (-1, 1) for i in range(3)]
        nail.matrix_world = Matrix.Translation(spots[0])
        kit.repeat(nail, [Matrix.Translation(spot) for spot in spots[1:]])

    # Dark shade between the apples, so the crate doesn't look empty beneath them.
    kit.add(kit.box((WIDE - 0.12, DEEP - 0.12, 0.42), 0.02, 1), wood("#4a2c20"), at=(0, 0, 0.3), density=0.2)

    outline = [(0.0, 0.07), (0.028, 0.08), (0.065, 0.103), (0.108, 0.094), (0.134, 0.055), (0.138, 0.0), (0.122, -0.062), (0.086, -0.108), (0.043, -0.116), (0.0, -0.1)]
    fruit = []
    for i, colours in enumerate((("#cf2a20", "#e65a30", "#f7b75a"), ("#c4231d", "#d63a28", "#f2a04e"), ("#8fb63a", "#b6cc4c", "#e2dc84"))):
        fruit.append(kit.add(kit.lathe(outline if kit.detail == "high" else outline[::3], 20, sharp=180), skin(*colours), at=(5 * i, 0, -50), tint=0.5, density=2.5, template=True, shelter=0.6))
    stalk = kit.add(kit.tube([(0, 0, 0.06), (0.005, 0, 0.11), (0.024, 0, 0.16)], [0.008, 0.011], segments=6, along=4), wood("dark oak"), at=(20, 0, -50), density=1.5, shelter=0, template=True)
    places = []
    for z, columns, rows, lift in ((0.52, 4, 3, 0.0), (0.66, 3, 2, 0.02)):
        for i in range(columns):
            for j in range(rows):
                places.append(Vector(((i - (columns - 1) / 2) * 0.235, (j - (rows - 1) / 2) * 0.245, z + lift)) + Vector([shuffle.uniform(-0.014, 0.014) for _ in range(3)]))
    for index, place in enumerate(places):
        kind = 2 if index % 5 == 3 else index % 2
        spin = Matrix.Translation(place) @ Matrix.Rotation(shuffle.uniform(0, 6.28), 4, "Z") @ Matrix.Rotation(shuffle.uniform(-0.6, 0.6), 4, "X")
        kit.repeat(fruit[kind], [spin @ Matrix.Translation((-5 * kind, 0, 50))])
        if kit.detail != "low":
            kit.repeat(stalk, [spin @ Matrix.Translation((-20, 0, 50))])

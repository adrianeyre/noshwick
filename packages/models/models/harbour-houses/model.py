"""Three narrow quayside houses, painted yellow, red and pale blue, with striped blinds over their shops."""

import math

from city import awning, glass, stone, window
from city_buildings import door, flower_box
from harbour import counted, planks, shift
from kit import paint, wood
from mathutils import Matrix


def house(kit, x, wide, high, peak, wall, roof, trim, blind, chimney):
    """One house: a shop below, two rows of windows and a gable that faces the water."""
    d, foot = 2.9, 0.2
    gable = [(-wide / 2, foot), (wide / 2, foot), (wide / 2, high), (0, peak), (-wide / 2, high)]
    data = kit.plate(gable, d, 0.025, 2)
    kit.add(data, planks(wall, True, 0.05), at=(x, 0, 0), tint=0.5, grain=0, mask=counted(data, lambda p: p.z / 0.18))
    # Thick corner boards, and boards along the edges of the gable.
    for side in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.13, 0.12, high - foot), 0.02, 2), trim, at=(x + side * (wide / 2 - 0.065), y * (d / 2 + 0.008), (high + foot) / 2), tint=0.55)
    slope = math.atan2(peak - high, wide / 2)
    long = math.hypot(peak - high, wide / 2)
    for side in (-1, 1):
        base = Matrix.Translation((x, 0, peak + 0.06)) @ Matrix.Rotation(side * slope, 4, "Y") @ Matrix.Translation((side * (long + 0.09) / 2, 0, 0))
        data = kit.box((long + 0.09, d + 0.3, 0.13), 0.025, 2)
        kit.add(data, planks(roof, True, 0.08, 0.014), matrix=base, tint=0.5, grain=1, mask=counted(data, lambda p: p.x / 0.2))
        for y in (-1, 1):
            kit.add(kit.box((long + 0.09, 0.08, 0.2), 0.02, 2), trim, matrix=base @ Matrix.Translation((0, y * (d / 2 + 0.16), -0.02)), tint=0.6)
    kit.add(kit.tube([(x, -d / 2 - 0.18, peak + 0.11), (x, d / 2 + 0.18, peak + 0.11)], [0.09, 0.09], 12, 1), paint(roof, 0.5), tint=0.4)
    if chimney:
        at = (x + wide * 0.24 * chimney, 0.5, peak - 0.1)
        kit.add(kit.box((0.42, 0.42, 1.0), 0.03, 2), stone("#c9836a"), at=at, tint=0.5)
        kit.add(kit.box((0.52, 0.52, 0.1), 0.026, 2), stone("#e3d7c0"), at=(at[0], at[1], at[2] + 0.5), tint=0.6)
        for side in (-0.1, 0.1) if kit.detail != "low" else ():
            kit.add(kit.rod(0.075, 0.2, 14, 0.02), paint("#c4644a", 0.6), at=(at[0] + side, at[1], at[2] + 0.63), tint=0.5)
    # The shop front.
    out = -d / 2
    door(kit, (x - wide * 0.27, out, foot), wide=0.66, high=1.32, colour=roof if roof != "#5d6b82" else "#2f7fae")
    kit.add(kit.box((wide * 0.5, 0.1, 0.92), 0.03, 2), trim, at=(x + wide * 0.18, out - 0.02, 1.08), tint=0.6)
    kit.add(kit.box((wide * 0.5 - 0.16, 0.05, 0.76), 0.02, 1), glass(), at=(x + wide * 0.18, out - 0.06, 1.08), tint=0.6)
    kit.add(kit.box((wide * 0.5 + 0.08, 0.2, 0.09), 0.02, 2), trim, at=(x + wide * 0.18, out - 0.08, 0.6), tint=0.55)
    awning(kit, wide - 0.2, 0.52, 0.26, (x, out - 0.0, 1.92), blind, "cream", kit.pick(0.2, 0.2, 0.3), scallops=kit.detail != "low")
    # Windows above, at the front and back.
    rows = [2.52] + ([3.52] if high > 3.6 else [])
    for z in rows:
        for side in (-1, 1):
            for turn in (0, 180):
                for part in window(kit, 0.52, 0.68, frame="cream", bars=(2, 2), sill=kit.detail != "low"):
                    part.matrix_world = Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((side * wide * 0.235, out, z)) @ part.matrix_world
    for turn in (0, 180):
        eye = Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, out - 0.01, high + (peak - high) * 0.36)) @ Matrix.Rotation(math.pi / 2, 4, "X")
        kit.add(kit.lathe([(0.0, 0.03), (0.17, 0.03), (0.18, 0.02)], 24), glass(), matrix=eye, tint=0.6)
        kit.add(kit.lathe([(0.16, -0.02), (0.165, 0.06), (0.22, 0.07), (0.245, 0.05), (0.25, -0.03)], 28, sharp=50), trim, matrix=eye, tint=0.6)
    for part in window(kit, 0.6, 0.8, frame="cream", bars=(2, 2), sill=True):
        part.matrix_world = Matrix.Translation((x + wide * 0.22, 0, 0)) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Translation((0, out, 1.15)) @ part.matrix_world
    door(kit, (x - wide * 0.2, -out, foot), turn=180, wide=0.62, high=1.3, colour="dark oak", pane=False)
    if kit.detail != "low":
        flower_box(kit, 0.56, [Matrix.Translation((x + side * wide * 0.235, out - 0.04, 2.1)) for side in (-1, 1)])


def build(kit):
    cream = wood("cream", painted=True)
    kit.add(kit.box((7.3, 3.4, 0.2), 0.04, 2), stone("#cbbfa9"), at=(0, 0, 0.1), tint=0.5)
    house(kit, -2.4, 2.36, 3.0, 4.3, "#f2c155", "#c4543f", cream, "barn red", -1)
    house(kit, 0.0, 2.44, 4.0, 5.36, "#cf5a45", "#5d6b82", cream, "#2f7fae", 1)
    house(kit, 2.42, 2.36, 3.0, 4.42, "#8cc3d6", "#3d7a8c", cream, "pumpkin", 1)
    shift(kit, y=0.14)

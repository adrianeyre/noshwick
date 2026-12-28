"""A brick warehouse with tall blue doors, a hoist under its gable and a slate roof."""

import math

from city import brick, stone, window
from harbour import counted, planks, rope
from kit import metal, paint, plain, wood
from mathutils import Matrix


def build(kit):
    w, d, wall, peak, foot = 5.0, 4.9, 3.2, 4.75, 0.16
    red, blue = brick("#b9573f"), wood("#2f7fae", painted=True)
    kit.add(kit.box((w + 0.36, d + 0.36, foot), 0.04, 2), stone("#b9b1a6"), at=(0, 0, foot / 2), tint=0.5)
    gable = [(-w / 2, foot), (w / 2, foot), (w / 2, wall), (0, peak), (-w / 2, wall)]
    kit.add(kit.plate(gable, d, 0.03, 2), red, tint=0.5)
    # Corner stones.
    for x in (-1, 1):
        for y in (-1, 1):
            for i in range(6):
                long = 0.42 if i % 2 else 0.28
                kit.add(kit.box((long, 0.7 - long, 0.36), 0.03, 2), stone("#e3d7c0"), at=(x * (w / 2 - long / 2 + 0.035), y * (d / 2 - (0.7 - long) / 2 + 0.035), foot + 0.24 + 0.5 * i), tint=0.4 + 0.1 * (i % 3))
    # Two slopes of slate, with a ridge and pale edges.
    slope = math.atan2(peak - wall, w / 2)
    long = math.hypot(peak - wall, w / 2) + 0.36
    for side in (-1, 1):
        base = Matrix.Translation((0, 0, peak + 0.07)) @ Matrix.Rotation(side * slope, 4, "Y") @ Matrix.Translation((side * long / 2, 0, 0))
        data = kit.box((long, d + 0.5, 0.14), 0.025, 2)
        kit.add(data, planks("#5d6b82", True, 0.07, 0.014), matrix=base, tint=0.5, grain=1, mask=counted(data, lambda p: p.x / 0.24))
        for y in (-1, 1):
            kit.add(kit.box((long, 0.1, 0.26), 0.025, 2), wood("cream", painted=True), matrix=base @ Matrix.Translation((0, y * (d / 2 + 0.24), -0.03)), tint=0.6)
        # Skylights.
        for y in (-1.25, 1.25):
            parts = window(kit, 0.72, 0.9, frame="#4a4f63", bars=(2, 1), sill=False)
            for part in parts:
                part.matrix_world = base @ Matrix.Translation((0, y, 0.075)) @ Matrix.Rotation(math.radians(90), 4, "Z") @ Matrix.Rotation(math.radians(-90), 4, "X") @ part.matrix_world
    kit.add(kit.tube([(0, -d / 2 - 0.27, peak + 0.13), (0, d / 2 + 0.27, peak + 0.13)], [0.11, 0.11], 14, 1), paint("#4a4f63", 0.5), tint=0.5)
    # The great doors, on a rail.
    for y, turn in ((-d / 2, 0), (d / 2, 180)):
        face = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -d / 2, 0))
        kit.add(kit.box((2.9, 0.12, 0.16), 0.03, 2), paint("#4a4f63", 0.45), matrix=face @ Matrix.Translation((0, -0.07, 2.62)), tint=0.5)
        for x in (-1, 1):
            data = kit.box((1.18, 0.1, 2.36), 0.02, 2)
            kit.add(data, planks("#2f7fae", True), matrix=face @ Matrix.Translation((x * 0.6, -0.07, foot + 1.19)), tint=0.5, grain=2, mask=counted(data, lambda p: p.x / 0.2))
            for z in (0.36, 1.2, 2.14):
                kit.add(kit.box((1.12, 0.05, 0.15), 0.012, 2), blue, matrix=face @ Matrix.Translation((x * 0.6, -0.135, foot + z)), tint=0.65)
            for low in (0.36, 1.2):
                high = 0.84 if low < 1 else 0.94
                kit.add(kit.box((math.hypot(1.0, high) - 0.12, 0.04, 0.12), 0.012, 2), blue, matrix=face @ Matrix.Translation((x * 0.6, -0.13, foot + low + high / 2)) @ Matrix.Rotation(-x * math.atan2(high, 1.0), 4, "Y"), tint=0.6)
            kit.add(kit.box((0.05, 0.08, 0.34), 0.02, 2), metal("steel", 0.35, 0.7), matrix=face @ Matrix.Translation((x * 0.12, -0.19, foot + 1.0)), tint=0.6)
            kit.add(kit.rod(0.1, 0.05, 18, 0.012), metal("#6d6670", 0.4, 0.6), matrix=face @ Matrix.Translation((x * 0.85, -0.15, 2.6)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        # Windows beside the doors, and the loft above.
        for x in (-1, 1):
            for part in window(kit, 0.62, 0.9, frame="cream", bars=(2, 3), sill=True, lintel="#e3d7c0"):
                part.matrix_world = face @ Matrix.Translation((x * 1.86, 0, 1.55)) @ part.matrix_world
        kit.add(kit.box((0.86, 0.08, 0.92), 0.02, 2), blue, matrix=face @ Matrix.Translation((0, -0.05, 3.42)), tint=0.5)
        kit.add(kit.box((0.04, 0.03, 0.86), 0.008, 1), plain("#1f4f70", 0.6), matrix=face @ Matrix.Translation((0, -0.095, 3.42)), tint=0.4)
        for x in (-1, 1):
            kit.add(kit.box((0.1, 0.12, 1.02), 0.02, 2), wood("cream", painted=True), matrix=face @ Matrix.Translation((x * 0.47, -0.05, 3.42)), tint=0.6)
        for z in (2.9, 3.94):
            kit.add(kit.box((1.1, 0.16, 0.1), 0.02, 2), wood("cream", painted=True), matrix=face @ Matrix.Translation((0, -0.06, z)), tint=0.6)
    # The hoist: a beam with a hook and a sack.
    y = -d / 2
    kit.add(kit.box((0.16, 0.5, 0.18), 0.02, 2), wood("dark oak"), at=(0, y - 0.13, 4.2), tint=0.5)
    kit.add(kit.rod(0.09, 0.08, 18, 0.012), metal("#6d6670", 0.4, 0.6), at=(0, y - 0.3, 4.07), turn=(0, 90, 0), tint=0.6)
    rope(kit, [(0, y - 0.3, 4.05), (0, y - 0.3, 3.7), (0, y - 0.3, 3.42)], 0.024, along=8, around=8)
    kit.add(kit.blob([((0, 0, -0.14), (0.34, 0.26, 0.36)), ((0, 0, -0.24), (0.38, 0.28, 0.24)), ((0, 0, 0.06), (0.14, 0.12, 0.14))], 0.02, 5, kit.pick(700, 260, 60)), plain("#e3c78f", 0.8, 40.0, 0.003), at=(0, y - 0.3, 3.33), tint=0.5)
    # Windows along both sides, between piers.
    for turn in (90, 270):
        side = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -w / 2, 0))
        for x in (-1.45, 0, 1.45):
            for part in window(kit, 0.8, 1.05, frame="cream", bars=(2, 3), sill=True, lintel="#e3d7c0"):
                part.matrix_world = side @ Matrix.Translation((x, 0, 1.75)) @ part.matrix_world
        for x in (-0.73, 0.73):
            kit.add(kit.box((0.32, 0.14, wall - foot - 0.12), 0.02, 2), red, matrix=side @ Matrix.Translation((x, -0.03, (wall + foot - 0.1) / 2)), tint=0.45)

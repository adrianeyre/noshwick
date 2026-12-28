"""An old wooden windmill, with four latticed sails that face the front."""

import math
import random

from mathutils import Matrix, Vector

from buildings import fieldstone, shingles, window
from kit import metal, paint, plain, wood

SIDES = 8
LOW, HIGH = 0.95, 4.35
WIDE, NARROW = 1.62, 1.05


def radius(z):
    share = (z - LOW) / (HIGH - LOW)
    return WIDE + (NARROW - WIDE) * share


def build(kit):
    shuffle = random.Random(4)
    outline = [(0.0, 0.0), (1.82, 0.0), (1.85, 0.05), (1.78, 0.9), (1.74, 0.97), (1.4, 1.0)]
    kit.add(kit.lathe(outline, 64, sharp=50, radius=0.03), fieldstone(), at=(0, 0.1, 0), tint=0.5, density=0.8)

    # Eight walls of overlapping boards that lean inwards.
    face = lambda i: Matrix.Translation((0, 0.1, 0)) @ Matrix.Rotation(2 * math.pi * i / SIDES, 4, "Z")
    rows = kit.pick(15, 13, 8)
    step = (HIGH - LOW) / rows
    apothem = math.cos(math.pi / SIDES)
    lean = math.atan2((WIDE - NARROW) * apothem, HIGH - LOW)
    # Painted by themselves, or every wall would show the shadows of the door and window at the front.
    for row in range(rows):
        z = LOW + (row + 0.5) * step
        half = radius(z) * math.sin(math.pi / SIDES)
        board = kit.box((2 * half + 0.02, 0.055, step * 1.18), 0.014, 2, bend=0.003)
        place = Matrix.Translation((0, -radius(z) * apothem, z)) @ Matrix.Rotation(-lean - math.radians(5), 4, "X")
        away = Matrix.Translation((5 * row, 0, -60))
        first = kit.add(board, wood("cream" if row % 3 else "#f0e2c4", painted=True), matrix=away, grain=0, tint=shuffle.random(), density=1.3, template=True)
        kit.repeat(first, [face(i) @ place @ away.inverted() for i in range(SIDES)])
    post = kit.add(kit.tube([(0, -radius(LOW) - 0.01, LOW - 0.02), (0, -radius(HIGH) - 0.01, HIGH + 0.02)], [0.075, 0.06], segments=10, along=3), wood("dark oak"), matrix=face(0.5), grain=2)
    kit.repeat(post, [face(i + 0.5) @ face(0.5).inverted() for i in range(1, SIDES)])
    kit.add(kit.lathe([(radius(LOW) * apothem - 0.03, LOW), (radius(HIGH) * apothem - 0.03, HIGH)], 32), plain("#6b5a45", 0.9), at=(0, 0.1, 0), density=0.05)

    # The door and windows.
    y = 0.1 - radius(1.4) * apothem
    front = Matrix.Translation((0, y - 0.0, 0)) @ Matrix.Rotation(-lean, 4, "X")
    door = [(0.42 * math.cos(math.pi * i / 12), 1.0 + 0.42 * math.sin(math.pi * i / 12)) for i in range(13)] + [(-0.42, 0.05), (0.42, 0.05)]
    arch = [(0.54 * math.cos(math.pi * i / 12), 1.0 + 0.54 * math.sin(math.pi * i / 12)) for i in range(13)] + [(-0.54, 0.02), (0.54, 0.02)]
    stand = Matrix.Translation((0, -1.62, 0.12))
    kit.add(kit.plate(arch, 0.36, 0.03), wood("dark oak"), matrix=stand @ Matrix.Translation((0, 0.1, 0)), grain=2)
    kit.add(kit.plate(door, 0.08, 0.02), wood("duck egg", painted=True), matrix=stand @ Matrix.Translation((0, -0.09, 0)), grain=2)
    for x in (-0.14, 0.14):
        kit.add(kit.box((0.02, 0.02, 1.25), 0.006, 1), plain("#4c7c7a", 0.7), matrix=stand @ Matrix.Translation((x, -0.132, 0.72)), density=0.5)
    for z in (0.35, 1.0):
        kit.add(kit.box((0.62, 0.03, 0.07), 0.01), metal("charcoal", 0.45), matrix=stand @ Matrix.Translation((-0.08, -0.14, z)))
    kit.add(kit.ball((0.08, 0.08, 0.08), 14), metal("#d9a441", 0.28), matrix=stand @ Matrix.Translation((0.27, -0.16, 0.7)))
    kit.add(kit.box((1.3, 0.34, 0.12), 0.03, bend=0.008), fieldstone(), at=(0, -1.72, 0.06), grain=0)
    for i, z in ((0, 2.45), (2, 3.0), (6, 3.0), (4, 2.2)):
        place = face(i) @ Matrix.Translation((0, -radius(z) * apothem - 0.05, z)) @ Matrix.Rotation(-lean, 4, "X")
        window(kit, place, 0.4, 0.5, 0.075)

    # The cap: a rounded, shingled roof that carries the sails.
    kit.add(kit.lathe([(0.9, 4.28), (1.24, 4.3), (1.28, 4.36), (1.28, 4.46), (1.22, 4.52), (0.9, 4.52)], 48, sharp=50), wood("dark oak"), at=(0, 0.1, 0), grain=0, tint=0.5)
    rings = kit.pick(7, 6, 4)
    for ring in range(rings):
        a = math.radians(4 + 78 * ring / rings)
        r, z = 1.2 * math.cos(a), 4.48 + 1.25 * math.sin(a)
        count = max(6, round(26 * math.cos(a)))
        wide, long = 2 * math.pi * r / count * 1.04, 0.36 * 7 / rings
        tile = kit.box((wide, 0.05, long), 0.016, 1, bend=0.004)
        tilt = math.radians(4 + 78 * (ring + 0.5) / rings) - math.radians(9)
        own = lambda i: Matrix.Translation((0, 0.1, 0)) @ Matrix.Rotation(2 * math.pi * (i + 0.5 * (ring % 2)) / count, 4, "Z") @ Matrix.Translation((0, -r - 0.0, z + 0.09)) @ Matrix.Rotation(-tilt, 4, "X")
        firsts = [kit.add(tile if k == 0 else kit.box((wide, 0.05, long), 0.016, 1, bend=0.004), wood("barn red", painted=True, roughness=0.8), matrix=own(k), grain=2, tint=0.2 + 0.3 * k) for k in range(3)]
        for i in range(3, count):
            kit.repeat(firsts[i % 3], [own(i) @ own(i % 3).inverted()])
    kit.add(kit.lathe([(0.0, 1.3), (0.6, 1.08), (1.0, 0.68), (1.17, 0.0)], 40, sharp=180), plain("#7c2a20", 0.9), at=(0, 0.1, 4.44), density=0.1)
    kit.add(kit.lathe([(0.0, 0.42), (0.03, 0.4), (0.06, 0.3), (0.1, 0.24), (0.06, 0.18), (0.1, 0.1), (0.3, 0.02), (0.42, -0.06), (0.42, -0.12)], 24, sharp=50), paint("cream", 0.4), at=(0, 0.1, 5.72), tint=0.5)

    # The hub and sails.
    hub = Matrix.Translation((0, -1.5, 4.05)) @ Matrix.Rotation(math.radians(-3), 4, "X")
    kit.add(kit.rod(0.13, 1.1, 20), wood("dark oak"), matrix=hub @ Matrix.Translation((0, 0.42, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X"), grain=2)
    kit.add(kit.lathe([(0.0, 0.26), (0.08, 0.25), (0.17, 0.18), (0.21, 0.08), (0.21, -0.1), (0.15, -0.14)], 28, sharp=60), metal("charcoal", 0.42), matrix=hub @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.5)
    reach = 2.28
    parts = [(kit.box((0.11, 0.1, reach), 0.025), wood("oak"), (0, 0, reach / 2), 1.0)]
    parts += [(kit.box((0.05, 0.05, reach - 0.62), 0.014, 1), wood("oak"), (0.56, -0.0, 0.56 + (reach - 0.62) / 2), 1.0)]
    bars = kit.pick(7, 7, 4)
    for i in range(bars):
        z = 0.62 + (reach - 0.7) * i / (bars - 1)
        parts.append((kit.box((0.6, 0.045, 0.05), 0.014, 1), wood("oak"), (0.28, -0.012, z), 1.0))
    cloth = []
    columns, rows = kit.pick(6, 4, 2), kit.pick(18, 9, 4)
    for i in range(rows + 1):
        for j in range(columns + 1):
            u, v = j / columns, i / rows
            billow = 0.035 * math.sin(math.pi * u) * abs(math.sin(math.pi * v * (bars - 1)))
            cloth.append((0.06 + 0.48 * u, 0.045 + billow, 0.62 + (reach - 0.72) * v))
    n = columns + 1
    sheet = kit.mesh(cloth, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(rows) for j in range(columns)])
    solid = kit.modified(sheet, ("SOLIDIFY", {"thickness": 0.02, "offset": 0.0}))
    solid.shade_smooth()
    solid.set_sharp_from_angle(angle=math.radians(50))
    parts.append((solid, plain("cream", 0.85, 30.0, 0.002), (0, 0, 0), 1.2))
    for index, (shape, skin, place, density) in enumerate(parts):
        own = Matrix.Translation(place)
        first = hub @ Matrix.Rotation(math.radians(45), 4, "Y")
        part = kit.add(shape, skin, matrix=first @ own, density=density)
        kit.repeat(part, [hub @ Matrix.Rotation(math.radians(45 + 90 * k), 4, "Y") @ first.inverted() for k in range(1, 4)])

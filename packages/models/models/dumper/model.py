"""An orange site dumper with a skip full of earth in front, a seat behind it and a roll bar."""

import math

from building_site import beacon, beam, iron, pole, ram, sand
from city import lamp, wheels
from kit import metal, paint, plain, rubber
from shop import put, spot


def build(kit):
    orange, dark, cream = paint("pumpkin", 0.28, edges=0.5), plain("charcoal", 0.5), paint("cream", 0.35)
    wheels(kit, 0.44, 0.36, [(0.74, -0.62), (-0.74, -0.62), (0.74, 0.86), (-0.74, 0.86)], hub="cream", cap="pumpkin")
    # Two frames that meet at a joint.
    kit.add(kit.box((0.84, 1.1, 0.26), 0.05, 3), iron(), at=(0, -0.68, 0.5), tint=0.4)
    kit.add(kit.box((0.84, 1.3, 0.3), 0.05, 3), iron(), at=(0, 0.66, 0.52), tint=0.45)
    kit.add(kit.rod(0.14, 0.44, 26, 0.03), metal("steel", 0.35), at=(0, 0.0, 0.52), tint=0.5)
    # The engine and the step to the seat.
    kit.add(kit.box((0.96, 0.72, 0.52), 0.12, 6), orange, at=(0, 0.98, 0.9), tint=0.5)
    kit.add(kit.box((0.66, 0.05, 0.32), 0.03, 3), dark, at=(0, 1.335, 0.9), tint=0.4)
    for i in range(kit.pick(5, 4, 0)):
        kit.add(kit.box((0.6, 0.04, 0.025), 0.01, 1), orange, at=(0, 1.36, 0.8 + 0.055 * i), tint=0.6, density=0.7)
    kit.add(kit.box((1.3, 0.56, 0.07), 0.025, 2), iron(), at=(0, 0.36, 0.66), tint=0.55)
    for side in (-1, 1):
        kit.add(kit.box((0.42, 0.92, 0.07), 0.03, 3), orange, at=(side * 0.72, 0.86, 0.97), tint=0.6)
        kit.add(kit.box((0.42, 0.07, 0.2), 0.03, 3), orange, at=(side * 0.72, 0.42, 0.89), turn=(-24, 0, 0), tint=0.55)
        lamp(kit, (side * 0.36, 1.35, 1.1), 0.05, colour="#e2402f", turn=(-90, 0, 0))
        kit.add(kit.box((0.24, 0.3, 0.05), 0.016, 2), iron(), at=(side * 0.62, 0.3, 0.36), tint=0.5)
    # The seat, the wheel and the roll bar.
    kit.add(kit.box((0.5, 0.46, 0.14), 0.05, 4), dark, at=(0, 0.72, 1.18), tint=0.5)
    kit.add(kit.box((0.5, 0.13, 0.42), 0.055, 4), dark, at=(0, 0.95, 1.38), turn=(-10, 0, 0), tint=0.55)
    kit.add(kit.box((0.34, 0.16, 0.44), 0.05, 3), orange, at=(0, 0.2, 0.88), turn=(-12, 0, 0), tint=0.5)
    pole(kit, (0, 0.22, 1.06), (0, 0.35, 1.24), 0.03, dark, (14, 8, 5))
    kit.add(kit.ring(0.19, 0.024, 40, 9), dark, at=(0, 0.355, 1.245), turn=(-36, 0, 0), tint=0.5)
    pole(kit, (-0.18, 0.355, 1.245), (0.18, 0.355, 1.245), 0.018, dark, (10, 6, 4))
    hoop = [(-0.54, 1.16, 0.95), (-0.54, 1.16, 1.75), (-0.44, 1.16, 1.89), (0.44, 1.16, 1.89), (0.54, 1.16, 1.75), (0.54, 1.16, 0.95)]
    kit.add(kit.tube(hoop, [0.045, 0.045], segments=14, along=36), cream, tint=0.6)
    beacon(kit, (0.0, 1.16, 1.92), 0.06)
    # The skip: wide at its rim, with a lip that leans out over the front wheels.
    floor, rim = (-0.42, 0.42, -1.12, -0.36), (-0.82, 0.82, -1.36, -0.02)
    low, high, thick = 0.68, 1.34, 0.05
    corners = lambda box, z, inside: [(box[0] + inside, box[2] + inside, z), (box[1] - inside, box[2] + inside, z), (box[1] - inside, box[3] - inside, z), (box[0] + inside, box[3] - inside, z)]
    rings = [corners(floor, low, 0), corners(rim, high, 0), corners(rim, high, thick), corners(floor, low + thick, thick)]
    vertices = [p for ring in rings for p in ring]
    faces = [(3, 2, 1, 0), (12, 13, 14, 15)]
    for r in range(3):
        for i in range(4):
            j = (i + 1) % 4
            faces.append((r * 4 + i, r * 4 + j, r * 4 + 4 + j, r * 4 + 4 + i))
    kit.add(kit.triangulated(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.03, 3, 20)), orange, tint=0.5)
    for (x1, y1), (x2, y2) in (((-0.82, -1.36), (0.82, -1.36)), ((0.82, -1.36), (0.82, -0.02)), ((0.82, -0.02), (-0.82, -0.02)), ((-0.82, -0.02), (-0.82, -1.36))):
        pole(kit, (x1, y1, high), (x2, y2, high), 0.042, orange, (14, 8, 5), 0.62)
    kit.add(kit.box((0.5, 0.03, 0.2), 0.02, 2), cream, at=(0, -1.245, 1.04), turn=(-20, 0, 0), tint=0.6)
    ram(kit, (0.0, -0.02, 0.6), (0.0, -0.18, 1.12), 0.06, iron())
    # Earth, heaped a little above the rim.
    heap = [((x * 0.36, -0.7 + y * 0.28, 1.27 - 0.04 * (abs(x) + abs(y))), (0.74, 0.6, 0.24 + 0.16 * (x == 0 and y == 0))) for x in (-1, 0, 1) for y in (-1, 0, 1)]
    kit.add(kit.blob(heap, 0.05, 6, kit.pick(2200, 700, 200)), sand("#8a5a38", "#5f3b24"), tint=0.5)

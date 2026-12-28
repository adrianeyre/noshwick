"""The harbour master's office: white boards, a blue roof and a glass lookout on top."""

import math

from city import glass, stone
from city_buildings import door, flower_box
from harbour import counted, life_ring, planks, railing
from kit import metal, paint, plain, wood
from mathutils import Matrix


def boards(kit, size, at, look, tint=0.5):
    """A block with level boards on all of its walls."""
    data = kit.box(size, 0.03, 2)
    kit.add(data, look, at=at, tint=tint, grain=0, mask=counted(data, lambda p: p.z / 0.17))


def pane(kit, base, wide, high):
    from city import window

    parts = window(kit, wide, high, frame="#2f6fb0", bars=(2, 2), sill=True)
    for part in parts:
        part.matrix_world = base @ part.matrix_world


def build(kit):
    w, d = 3.3, 2.9
    white, blue = planks("#fdf6e8", True, 0.06), paint("#2f6fb0", 0.4, edges=0.4)
    kit.add(kit.box((w + 0.5, d + 0.6, 0.22), 0.05, 3), stone("#cbbfa9"), at=(0, 0, 0.11), tint=0.5)
    base = 0.22
    boards(kit, (w, d, 2.0), (0, 0, base + 1.0), white)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.16, 0.16, 2.02), 0.03, 2), blue, at=(x * (w / 2 - 0.04), y * (d / 2 - 0.04), base + 1.0), tint=0.5)
    # A skirt of slates around the lookout.
    low, high, z = 0.24, 0.62, base + 1.98
    outer, inner = (w / 2 + low, d / 2 + low), (1.05, 0.95)
    vertices = [(sx * a, sy * b, h) for (a, b), h in ((outer, z), (outer, z + 0.09), (inner, z + high)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    faces = [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(2) for j in range(4)] + [(0, 1, 2, 3), (8, 9, 10, 11)]
    data = kit.soften(kit.mesh(vertices, faces, smooth=False), 0.025, 2)
    kit.add(data, planks("#2f6fb0", True, 0.07, 0.012), tint=0.5, grain=0, mask=counted(data, lambda p: (p.z - z) / 0.11))
    # The lookout: windows all round between corner posts.
    top = z + high - 0.04
    boards(kit, (2.0, 1.8, 0.4), (0, 0, top + 0.2), white, 0.55)
    kit.add(kit.box((1.9, 1.7, 0.78), 0.02, 1), glass(), at=(0, 0, top + 0.78), tint=0.6)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.13, 0.13, 0.8), 0.022, 2), blue, at=(x * 0.94, y * 0.84, top + 0.78), tint=0.5)
        kit.add(kit.box((0.07, 0.07, 0.8), 0.014, 1), blue, at=(x * 0.33, -0.86, top + 0.78), tint=0.6)
        kit.add(kit.box((0.07, 0.07, 0.8), 0.014, 1), blue, at=(x * 0.33, 0.86, top + 0.78), tint=0.6)
        kit.add(kit.box((0.07, 0.07, 0.8), 0.014, 1), blue, at=(x * 0.955, 0, top + 0.78), tint=0.6)
    kit.add(kit.box((2.16, 1.96, 0.09), 0.03, 2), blue, at=(0, 0, top + 0.41), tint=0.6)
    roof = top + 1.18
    vertices = [(sx * a, sy * b, h) for (a, b), h in (((1.22, 1.12), roof), ((1.22, 1.12), roof + 0.1), ((0.07, 0.07), roof + 0.66)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    data = kit.soften(kit.mesh(vertices, faces, smooth=False), 0.025, 2)
    kit.add(data, planks("#2f6fb0", True, 0.07, 0.012), tint=0.55, grain=0, mask=counted(data, lambda p: (p.z - roof) / 0.11))
    kit.add(kit.tube([(0, 0, roof + 0.6), (0, 0, roof + 1.0)], [0.035, 0.026], 10, 1), metal("steel", 0.35, 0.6), tint=0.6)
    kit.add(kit.ball((0.13, 0.13, 0.13), 16), paint("sunshine", 0.3, edges=0), at=(0, 0, roof + 1.03), tint=0.6)
    # A pennant that blows out behind.
    kit.add(kit.plate([(0.0, 0.12), (0.52, 0.03), (0.52, -0.03), (0.0, -0.12)], 0.025, 0.006, 1), plain("barn red", 0.7), at=(0.02, 0, roof + 0.86), turn=(0, 0, 32), tint=0.6)
    # A door, windows, a lifebelt and an anchor.
    door(kit, (-0.72, -d / 2, base), wide=0.78, high=1.5, colour="barn red")
    pane(kit, Matrix.Translation((0.72, -d / 2, base + 1.12)), 1.0, 0.82)
    flower_box(kit, 1.1, [Matrix.Translation((0.72, -d / 2 - 0.05, base + 0.56))])
    for side, turn in ((1, 90), (-1, -90)):
        wall = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -w / 2, base + 1.12))
        pane(kit, wall @ Matrix.Translation((-0.62, 0, 0)), 0.76, 0.82)
        pane(kit, wall @ Matrix.Translation((0.62, 0, 0)), 0.76, 0.82)
    back = Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Translation((0, -d / 2, base + 1.12))
    pane(kit, back @ Matrix.Translation((-0.85, 0, 0)), 0.84, 0.82)
    pane(kit, back @ Matrix.Translation((0.85, 0, 0)), 0.84, 0.82)
    life_ring(kit, back @ Matrix.Translation((0, -0.08, 0.05)) @ Matrix.Rotation(math.pi / 2, 4, "X"), 0.225, 0.075, 34, kit.detail == "high")
    railing(kit, [(-1.6, -d / 2 - 0.26, base), (-1.24, -d / 2 - 0.26, base)], wood("cream", painted=True), 0.52, 2, 0.032)
    railing(kit, [(-0.18, -d / 2 - 0.26, base), (1.6, -d / 2 - 0.26, base)], wood("cream", painted=True), 0.52, 2, 0.032)

"""A painted toy chest with its lid open, full of toys."""

import math

from mathutils import Matrix

from bedroom import foot, fur, star
from kit import metal, paint, plain, wood
from school import bolt
from shop import put, spot


def build(kit):
    blue, cream, oak, inside = wood("sky", painted=True), wood("cream", painted=True), wood("oak", roughness=0.5), wood("oak")
    brass = metal("sunshine", 0.3, 0.85)
    for y in (-0.6, 0.6):
        kit.add(kit.box((2.0, 0.08, 0.86), 0.025, 3), blue, at=(0, y, 0.55), tint=0.5, grain=0)
    for x in (-0.98, 0.98):
        kit.add(kit.box((0.08, 1.24, 0.86), 0.025, 3), blue, at=(x, 0, 0.55), tint=0.55, grain=1)
    kit.add(kit.box((1.9, 1.16, 0.06), 0.02, 1), inside, at=(0, 0, 0.62), tint=0.4)
    kit.add(kit.box((2.1, 1.36, 0.1), 0.035, 3), cream, at=(0, 0, 0.17), tint=0.55, grain=0)
    for y in (-0.62, 0.62):
        kit.add(kit.box((2.1, 0.1, 0.08), 0.03, 3), cream, at=(0, y, 0.98), tint=0.6, grain=0)
    for x in (-1.0, 1.0):
        kit.add(kit.box((0.1, 1.16, 0.08), 0.03, 3), cream, at=(x, 0, 0.98), tint=0.6, grain=1)
    for x in (-0.85, 0.85):
        for y in (-0.5, 0.5):
            foot(kit, (x, y, 0), 0.1, 0.14, oak)
    # Stars on the front and back, and rope handles on the sides.
    for turn, y in ((0, -0.64), (180, 0.64)):
        for x, size, colour in ((-0.6, 0.17, "sunshine"), (0.0, 0.25, "cream"), (0.6, 0.17, "sunshine")):
            kit.add(kit.plate(star(size), 0.035, 0.012, 2), paint(colour, 0.35), at=(x if turn == 0 else -x, y, 0.55), turn=(0, 0, turn), tint=0.65)
    for side in (-1, 1):
        kit.add(kit.tube([(side * 1.0, -0.2, 0.72), (side * 1.05, -0.14, 0.6), (side * 1.06, 0, 0.56), (side * 1.05, 0.14, 0.6), (side * 1.0, 0.2, 0.72)], [0.028, 0.032, 0.028], segments=12, along=20), plain("straw", 0.9, 40.0, 0.003), tint=0.6)
    bolt(kit, [Matrix.Translation((x, -0.645, z)) @ Matrix.Rotation(math.pi / 2, 4, "X") for x in (-0.9, 0.9) for z in (0.3, 0.86)], 0.03, brass)
    # The lid leans back on its hinges.
    lid = spot((0, 0.665, 1.28), (76, 0, 0))
    put(kit, lid, kit.box((2.08, 0.6, 0.09), 0.035, 3), blue, (0, -0.0, 0.0), tint=0.6, grain=0)
    put(kit, lid, kit.box((1.8, 0.4, 0.03), 0.012, 2), cream, (0, 0.0, 0.045), tint=0.6, grain=0)
    # The toys: a ball, a bear, a block, a drum and a kite's tail.
    ball = Matrix.Translation((-0.55, -0.1, 0.93)) @ Matrix.Rotation(0.5, 4, "Y") @ Matrix.Rotation(0.4, 4, "X")
    around = kit.steps(48, 12)
    for k, colour in enumerate(("barn red", "cream", "sunshine", "cream", "leaf", "cream")):
        rows, wide = kit.steps(20, 6), max(2, around // 6)
        vertices = [(0.31 * math.sin(math.pi * j / rows) * math.cos(math.pi / 3 * (k + i / wide)), 0.31 * math.sin(math.pi * j / rows) * math.sin(math.pi / 3 * (k + i / wide)), -0.31 * math.cos(math.pi * j / rows)) for j in range(rows + 1) for i in range(wide + 1)]
        faces = [(j * (wide + 1) + i, j * (wide + 1) + i + 1, (j + 1) * (wide + 1) + i + 1, (j + 1) * (wide + 1) + i) for j in range(rows) for i in range(wide)]
        data = kit.clean(kit.mesh(vertices, faces))
        face = data.polygons[len(data.polygons) // 2]
        if face.normal.dot(face.center) < 0:
            data.flip_normals()
        kit.add(data, paint(colour, 0.28, edges=0), matrix=ball, tint=0.55)
    coat, pale = fur(), fur("#e3bf8d", "#f3dcb4")
    kit.add(kit.blob([((0.08, 0.08, 1.06), (0.44, 0.4, 0.42)), ((0.08, 0.1, 0.84), (0.4, 0.36, 0.3))], 0.014, 6, kit.pick(1600, 500, 160)), coat, tint=0.5)
    for side in (-1, 1):
        kit.add(kit.ball((0.17, 0.1, 0.17), 20), coat, at=(0.08 + side * 0.17, 0.09, 1.24), tint=0.55)
        kit.add(kit.ball((0.1, 0.05, 0.1), 14), pale, at=(0.08 + side * 0.17, 0.045, 1.24), tint=0.6)
        kit.add(kit.ball((0.055, 0.035, 0.06), 14), paint("#2f2328", 0.12, edges=0), at=(0.08 + side * 0.085, -0.107, 1.11), tint=0.4)
    kit.add(kit.ball((0.21, 0.14, 0.155), 20), pale, at=(0.08, -0.115, 1.025), tint=0.6)
    kit.add(kit.ball((0.075, 0.045, 0.055), 14), paint("#4a2c25", 0.3, edges=0), at=(0.08, -0.188, 1.06), tint=0.4)
    drum = spot((0.62, -0.1, 0.72), (-14, 12, 0))
    put(kit, drum, kit.lathe([(0.0, 0.0), (0.27, 0.0), (0.27, 0.34), (0.0, 0.34)], 48, sharp=50), paint("barn red", 0.35), tint=0.5)
    put(kit, drum, kit.lathe([(0.0, 0.33), (0.255, 0.335), (0.26, 0.35), (0.0, 0.355)], 48, sharp=50), plain("#fff3dc", 0.6), tint=0.65)
    for z in (0.03, 0.325):
        put(kit, drum, kit.ring(0.27, 0.025, 48, 10), paint("sunshine", 0.3), (0, 0, z), tint=0.6)
    for way in (-1, 1):
        put(kit, drum, kit.rod(0.017, 0.46, 12, 0.005), oak, (0.05, way * 0.05, 0.385), (90, 0, 30 * way), tint=0.6)
        put(kit, drum, kit.ball((0.06, 0.06, 0.06), 14), oak, (0.05 + 0.115 * way * 1, way * 0.05 - 0.2, 0.39), tint=0.7)

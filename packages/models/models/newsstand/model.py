"""A green newspaper kiosk: racks of bright magazines, piles of papers, a striped blind and a domed roof."""

import math

from city import awning, bowl, dome, stone
from kit import metal, paint, plain, wood

COVERS = ["barn red", "sky", "sunshine", "leaf", "pumpkin", "duck egg", "blossom", "cream"]


def magazine(kit, matrix, index, wide=0.21, high=0.27):
    """A cover with a band along its top and a shape for its picture."""
    from mathutils import Matrix

    first, second = COVERS[index % 8], COVERS[(index * 3 + 2) % 8]
    if first == second:
        second = "charcoal"
    kit.add(kit.box((wide, 0.018, high), 0.004, 1), plain(first, 0.45), matrix=matrix, tint=0.6)
    kit.add(kit.box((wide * 0.82, 0.008, high * 0.17), 0.002, 1), plain(second, 0.45), matrix=matrix @ Matrix.Translation((0, -0.011, high * 0.34)), tint=0.6)
    if index % 3 == 0:
        kit.add(kit.rod(wide * 0.28, 0.008, 18, 0.001), plain(second, 0.45), matrix=matrix @ Matrix.Translation((0, -0.011, -high * 0.1)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.7)
    elif index % 3 == 1:
        kit.add(kit.box((wide * 0.6, 0.008, high * 0.42), 0.002, 1), plain(second, 0.45), matrix=matrix @ Matrix.Translation((0, -0.011, -high * 0.1)), tint=0.7)
    else:
        kit.add(kit.plate([(-wide * 0.36, -high * 0.3), (wide * 0.36, -high * 0.3), (0, high * 0.18)], 0.008, 0.001, 1), plain(second, 0.45), matrix=matrix @ Matrix.Translation((0, -0.011, 0)), tint=0.7)


def papers(kit, at, count, turn):
    for i in range(count):
        kit.add(kit.box((0.34, 0.25, 0.028), 0.007, 1), plain("#efe6d2", 0.8), at=(at[0] + 0.008 * math.sin(i * 2.3), at[1], at[2] + 0.014 + i * 0.029), turn=(0, 0, turn + 3 * math.sin(i * 1.9)), tint=0.4 + 0.4 * (i % 2))
    top = at[2] + count * 0.029
    for x, y, w, d in ((0, 0.085, 0.28, 0.035), (-0.075, -0.02, 0.13, 0.13), (0.08, 0.02, 0.12, 0.012), (0.08, -0.02, 0.12, 0.012), (0.08, -0.06, 0.12, 0.012)):
        a = math.radians(turn)
        kit.add(kit.box((w, d, 0.006), 0.001, 1), plain("charcoal", 0.7), at=(at[0] + x * math.cos(a) - y * math.sin(a), at[1] + x * math.sin(a) + y * math.cos(a), top), turn=(0, 0, turn), tint=0.7)


def build(kit):
    from mathutils import Matrix

    green, light = paint("deep leaf", 0.35, edges=0.6), paint("#4d9145", 0.35, edges=0.5)
    gold = metal("sunshine", 0.3)
    kit.add(kit.box((2.1, 1.9, 0.12), 0.03, 3), stone("#cfc3ae"), at=(0, 0.1, 0.06), tint=0.5)
    # The walls, with the front open above the counter.
    kit.add(kit.box((1.94, 1.5, 0.86), 0.03, 3), green, at=(0, 0.26, 0.53), tint=0.5)
    kit.add(kit.box((1.86, 0.1, 1.2), 0.025, 2), green, at=(0, 0.955, 1.5), tint=0.5)
    for x in (-0.92, 0.92):
        kit.add(kit.box((0.1, 1.5, 1.2), 0.025, 2), green, at=(x, 0.26, 1.5), tint=0.5)
        for y in (-0.1, 0.36, 0.72):
            kit.add(kit.box((0.05, 0.36 if y != 0.72 else 0.3, 1.0), 0.018, 2), light, at=(x + math.copysign(0.045, x), y, 1.52), tint=0.6)
            kit.add(kit.box((0.05, 0.36 if y != 0.72 else 0.3, 0.56), 0.018, 2), light, at=(x + math.copysign(0.05, x), y, 0.56), tint=0.6)
    for x in (-0.46, 0.46):
        kit.add(kit.box((0.76, 0.05, 1.0), 0.018, 2), light, at=(x, 1.005, 1.52), tint=0.6)
        kit.add(kit.box((0.76, 0.05, 0.56), 0.018, 2), light, at=(x, 1.005, 0.56), tint=0.6)
    kit.add(kit.box((1.76, 0.02, 1.16), 0.004, 1), plain("#5a4632", 0.8), at=(0, 0.89, 1.5), tint=0.5, density=0.4)

    # Shelves of magazines inside, then a sloping rack on the front.
    for row in range(2):
        kit.add(kit.box((1.72, 0.2, 0.035), 0.01, 1), wood("oak"), at=(0, 0.78, 1.2 + row * 0.38), tint=0.5)
        for i in range(6):
            magazine(kit, Matrix.Translation((-0.68 + i * 0.272, 0.8, 1.36 + row * 0.38)) @ Matrix.Rotation(math.radians(-8), 4, "X"), i + row * 5 + 1)
    kit.add(kit.box((2.04, 0.56, 0.06), 0.022, 3), wood("oak"), at=(0, -0.5, 1.0), tint=0.6)
    lean = Matrix.Translation((0, -0.68, 0.56)) @ Matrix.Rotation(math.radians(-14), 4, "X")
    kit.add(kit.box((1.86, 0.05, 0.82), 0.018, 2), light, matrix=lean, tint=0.4)
    for row in range(2):
        for i in range(7):
            magazine(kit, lean @ Matrix.Translation((-0.765 + i * 0.255, -0.045, 0.2 - row * 0.37)), i * 2 + row * 3, 0.21, 0.29)
        kit.add(kit.box((1.86, 0.08, 0.05), 0.016, 2), wood("oak"), matrix=lean @ Matrix.Translation((0, -0.055, 0.045 - row * 0.37)), tint=0.6)
    papers(kit, (-0.62, -0.5, 1.03), 7, 4)
    papers(kit, (-0.17, -0.5, 1.03), 4, -5)
    # A jar of lollipops.
    kit.add(kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.1, 0.02), (0.1, 0.15), (0.085, 0.17), (0.0, 0.17)], 28, sharp=60), paint("duck egg", 0.15), at=(0.62, -0.5, 1.03), tint=0.6)
    for i, colour in enumerate(("barn red", "sunshine", "leaf", "pumpkin", "blossom")):
        a = i * 1.257
        tip = (0.62 + 0.09 * math.cos(a), -0.5 + 0.09 * math.sin(a), 1.31 + 0.03 * (i % 2))
        kit.add(kit.tube([(0.62 + 0.03 * math.cos(a), -0.5 + 0.03 * math.sin(a), 1.18), tip], [0.008, 0.008], segments=6, along=2), plain("cream", 0.6))
        kit.add(kit.ball((0.075, 0.075, 0.075), 16), paint(colour, 0.15), at=tip, tint=0.6)

    # The roof: a moulding with gold beads, then a swept dome.
    kit.add(kit.box((2.12, 1.76, 0.16), 0.04, 3), green, at=(0, 0.24, 2.12), tint=0.6)
    kit.add(kit.box((2.2, 1.84, 0.06), 0.024, 3), gold, at=(0, 0.24, 2.21), tint=0.5)
    count, rings = kit.steps(56, 12), kit.pick(10, 5, 3)
    vertices, faces = [], []
    for ring in range(rings + 1):
        share = ring / rings
        size = 1.0 - share * 0.86
        z = 2.23 + 0.36 * (1 - (1 - share) ** 2.1)
        for i in range(count):
            angle = 2 * math.pi * i / count
            c, s = math.cos(angle), math.sin(angle)
            power = 0.26 + 0.7 * share
            vertices.append((1.05 * size * math.copysign(abs(c) ** power, c), 0.24 + 0.87 * size * math.copysign(abs(s) ** power, s), z))
    for ring in range(rings):
        faces += [(ring * count + i, ring * count + (i + 1) % count, (ring + 1) * count + (i + 1) % count, (ring + 1) * count + i) for i in range(count)]
    faces += [tuple(range(rings * count, (rings + 1) * count)), tuple(reversed(range(count)))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(50))
    kit.add(data, light, tint=0.6)
    kit.add(kit.lathe([(0.17, 0.0), (0.17, 0.03), (0.06, 0.05), *bowl(0.03, 0.05, 0.085, 0.13, kit.pick(6, 4, 2)), *dome(0.085, 0.131, 0.0, 0.21, kit.pick(6, 4, 2))], 28, sharp=60), gold, at=(0, 0.24, 2.575), tint=0.6)
    awning(kit, 1.94, 0.52, 0.2, (0, -0.52, 2.13), "barn red", "cream", 0.28)

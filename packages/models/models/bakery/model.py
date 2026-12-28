"""A pale blue bakery with a pink tiled roof, cakes in its window and a giant cupcake over the door."""

import math

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from city_buildings import door, facing, resize
from city import awning, brick, glass, spread, stone, window
from kit import material, paint, plain, wood

WIDE, DEEP = 4.0, 3.5


@material
def tiles(n, colour="#e2757a"):
    """Rounded roof tiles in rows down a slope."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    x, _, z = split.outputs
    row = n.math("DIVIDE", z, 0.15)
    step = n.math("FRACT", row)
    shift = n.math("MULTIPLY", n.math("MODULO", n.math("FLOOR", row), 2.0), 0.5)
    wave = n.math("PINGPONG", n.math("MULTIPLY", n.math("ADD", n.math("DIVIDE", x, 0.22), n.math("ADD", shift, 50.0)), 2.0), 1.0)
    edge = n.math("ADD", step, n.math("MULTIPLY", wave, 0.3))
    shade = n.mix(n.smooth(edge, 0.28, 0.12), colour, n.darker(colour, 0.55))
    blotch = n.noise(n.attribute("local", vector=True), 2.2, 2.0)
    shade = n.mix(n.smooth(blotch, 0.4, 0.7, 0.0, 0.3), shade, n.darker(colour, 0.8))
    return n.finish(shade, 0.6, height=n.smooth(edge, 0.1, 0.32), bump=0.02, edges=0.3)


def cake(kit, at, colour, size=1.0, layers=2):
    x, y, z = at
    for i in range(layers):
        r = (0.17 - 0.045 * i) * size
        kit.add(kit.lathe([(0.0, 0.0), (r, 0.0), (r, 0.11 * size), (r * 0.93, 0.13 * size), (0.0, 0.13 * size)], 32, sharp=50), plain(colour if i % 2 == 0 else "cream", 0.5), at=(x, y, z + 0.13 * size * i), tint=0.6)
    kit.add(kit.ball((0.07 * size,) * 3, 14), paint("barn red", 0.15), at=(x, y, z + 0.13 * size * layers + 0.025), tint=0.6)


def cupcake(kit, at, size):
    """A cupcake with a ribbed case and a swirl of icing."""
    base = Matrix.Translation(at) @ Matrix.Scale(size, 4)
    count = kit.pick(72, 36, 16)
    vertices, faces = [], []
    for z, r in ((0.0, 0.26), (0.34, 0.37)):
        for i in range(count):
            rib = 1 + (0.045 if i % 2 else 0)
            a = 2 * math.pi * i / count
            vertices.append((r * rib * math.cos(a), r * rib * math.sin(a), z))
    faces = [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)] + [tuple(reversed(range(count))), tuple(range(count, 2 * count))]
    case = kit.triangulated(kit.mesh(vertices, faces, smooth=False))
    kit.add(case, paint("sunshine", 0.4), matrix=base, tint=0.6)
    balls = [((0, 0, 0.38), (0.84, 0.84, 0.3)), ((0.02, 0, 0.53), (0.66, 0.66, 0.26)), ((-0.01, 0, 0.67), (0.46, 0.46, 0.24)), ((0, 0, 0.8), (0.26, 0.26, 0.22))]
    icing = kit.blob(balls, 0.03, 3, kit.pick(1800, 600, 180))
    skin = BVHTree.FromPolygons([v.co.copy() for v in icing.vertices], [tuple(p.vertices) for p in icing.polygons])
    kit.add(icing, plain("#f7aeb2", 0.4), matrix=base, tint=0.6)
    kit.add(kit.ball((0.19, 0.19, 0.18), 24), paint("barn red", 0.14), matrix=base @ Matrix.Translation((0, 0, 0.93)), tint=0.6)
    if kit.detail == "low":
        return
    colours = ("sky", "sunshine", "leaf", "cream", "barn red")
    for i in range(34):
        # Steps that spread evenly round and up, then in to where the icing really is.
        a, z = i * 0.7549 * 2 * math.pi, 0.42 + 0.42 * (i * 0.5698 % 1)
        out = Vector((math.cos(a), math.sin(a), 0))
        spot, normal, _, _ = skin.ray_cast(out * 2 + Vector((0, 0, z)), -out)
        lie = Matrix.Translation(spot + normal * 0.006) @ normal.to_track_quat("X", "Z").to_matrix().to_4x4()
        kit.add(kit.rod(0.014, 0.07, 8, 0.006), paint(colours[i % 5], 0.3), matrix=base @ lie @ Matrix.Rotation(i * 1.1, 4, "X"), tint=0.6)


def build(kit):
    blue, trim = brick("duck egg", "#a7d3d0", painted=0.55), paint("cream", 0.35, edges=0.5)
    kit.add(kit.box((4.3, 4.04, 0.12), 0.03, 3), stone("#cfc3ae"), at=(0, 0, 0.06), tint=0.5)
    kit.add(kit.box((WIDE, DEEP, 2.86), 0.03, 2), blue, at=(0, 0.1, 1.53), tint=0.5, density=1.1)
    front = 0.1 - DEEP / 2

    # The roof slopes to the front and back, with a gable at each end.
    eaves, top, reach = 2.9, 4.05, DEEP / 2 + 0.22
    rise = (top - eaves) / reach
    foot = DEEP / 2 - 0.09 / rise
    gable = [(-foot, 2.95), (foot, 2.95), (0.0, 2.84 + rise * DEEP / 2)]
    for x in (-1, 1):
        kit.add(kit.plate(gable, 0.2, 0.006, 1), blue, at=(x * (WIDE / 2 - 0.1), 0.1, 0), turn=(0, 0, 90), tint=0.5)
        # A course of trim hides where the gable stands on the wall.
        kit.add(kit.box((0.08, DEEP - 0.02, 0.1), 0.02, 2), trim, at=(x * WIDE / 2, 0.1, 2.95), tint=0.6)
        kit.add(kit.rod(0.27, 0.06, 32, 0.012), trim, at=(x * (WIDE / 2 + 0.01), 0.1, 3.3), turn=(0, 90, 0), tint=0.7)
        kit.add(kit.rod(0.2, 0.08, 32, 0.01), glass(), at=(x * (WIDE / 2 + 0.012), 0.1, 3.3), turn=(0, 90, 0), tint=0.6)
    slope, long = math.atan2(top - eaves, reach), math.hypot(top - eaves, reach)
    for way in (-1, 1):
        middle = Matrix.Translation((0, 0.1 + way * reach / 2, (eaves + top) / 2 + 0.05)) @ Matrix.Rotation(-way * slope, 4, "X")
        kit.add(kit.box((WIDE + 0.36, long + 0.04, 0.12), 0.03, 2), tiles(), matrix=middle, tint=0.5, density=1.1)
        for x in (-1, 1):
            kit.add(kit.box((0.09, long + 0.05, 0.19), 0.025, 2), trim, matrix=middle @ Matrix.Translation((x * (WIDE / 2 + 0.2), 0, -0.01)), tint=0.6)
        kit.add(kit.box((WIDE + 0.36, 0.1, 0.12), 0.03, 2), trim, at=(0, 0.1 + way * (reach + 0.02), eaves + 0.02), tint=0.6)
    kit.add(kit.tube([(-WIDE / 2 - 0.2, 0.1, top + 0.09), (WIDE / 2 + 0.2, 0.1, top + 0.09)], [0.09, 0.09], segments=16, along=2), paint("#d9646b", 0.5), tint=0.5)
    # Two chimneys that always smell of bread.
    kit.add(kit.box((0.5, 0.46, 1.1), 0.02, 2), brick("#c4644a"), at=(1.35, 0.85, 3.95), tint=0.5)
    kit.add(kit.box((0.6, 0.56, 0.1), 0.025, 2), stone("#eadfc8"), at=(1.35, 0.85, 4.5), tint=0.6)
    for x in (1.24, 1.46):
        kit.add(kit.lathe([(0.0, 0.16), (0.055, 0.16), (0.06, 0.2), (0.085, 0.2), (0.085, 0.16), (0.075, 0.0)], 20, sharp=40), plain("#c4644a", 0.8), at=(x, 0.85, 4.54), tint=0.5)

    # The shop front, with a wide window that shows cakes on two shelves.
    pink = paint("blossom", 0.36, edges=0.5)
    kit.add(kit.box((3.6, 0.14, 1.86), 0.03, 2), pink, at=(0, front - 0.03, 1.02), tint=0.5)
    kit.add(kit.box((2.0, 0.05, 1.14), 0.01, 1), plain("#6d4a3c", 0.8), at=(-0.62, front - 0.1, 1.24), tint=0.5)
    for x in (-1.66, 0.42):
        kit.add(kit.box((0.1, 0.34, 1.3), 0.024, 2), trim, at=(x, front - 0.2, 1.24), tint=0.6)
    for z in (0.6, 1.86):
        kit.add(kit.box((2.18, 0.36, 0.1), 0.024, 2), trim, at=(-0.62, front - 0.2, z), tint=0.6)
    kit.add(kit.box((1.98, 0.26, 0.04), 0.01, 1), wood("oak"), at=(-0.62, front - 0.2, 1.23), tint=0.6)
    for i, (colour, layers) in enumerate((("blossom", 2), ("#8b5a3c", 1), ("sunshine", 2), ("cream", 1))):
        cake(kit, (-1.36 + i * 0.49, front - 0.22, 0.65), colour, 1.0, layers + 1)
    for i in range(4):
        x = -1.36 + i * 0.49
        loaf = [((x - 0.09, 0, 0), (0.2, 0.18, 0.16)), ((x, 0, 0.01), (0.22, 0.2, 0.19)), ((x + 0.09, 0, 0), (0.2, 0.18, 0.16))]
        kit.add(kit.blob(loaf, 0.016, 4, kit.pick(420, 160, 48)), plain("#cf8a3f" if i % 2 else "#dc9f55", 0.65, 14.0, 0.004), at=(0, front - 0.22, 1.33), tint=0.5)
        if kit.detail != "low":
            for k in (-0.08, 0.0, 0.08):
                kit.add(kit.box((0.02, 0.15, 0.02), 0.007, 1), plain("#f3d09a", 0.7), at=(x + k, front - 0.23, 1.422), turn=(0, 0, 24), tint=0.7)
    door(kit, (1.12, front - 0.1, 0.12), 0, 0.8, 1.55, "sky")
    awning(kit, 3.7, 0.46, 0.28, (0, front - 0.04, 2.2), "blossom", "cream", 0.3)

    # Windows upstairs and around the sides.
    small = window(kit, 0.6, 0.56, bars=(2, 1), sill=True)
    middle = Matrix.Translation((0, 0.1, 0))
    spread(kit, small, [facing(0, x, 2.58, -front) for x in (-1.35, 1.35)] + [middle @ facing(turn, x, 1.45, WIDE / 2) for turn in (90, 270) for x in (-0.8, 0.8)] + [middle @ facing(180, x, 1.45, DEEP / 2) for x in (-1.1,)])
    door(kit, (-0.8, 0.1 + DEEP / 2, 0.12), 180, 0.8, 1.5, "sky", pane=False)
    # A sack of flour and a basket of long loaves by the back door.
    kit.add(kit.blob([((0, 0, 0.18), (0.36, 0.3, 0.36)), ((0, 0, 0.36), (0.3, 0.24, 0.24)), ((0, 0, 0.5), (0.13, 0.11, 0.12))], 0.025, 5, kit.pick(700, 260, 80)), plain("#e8d7b6", 0.9, 40.0, 0.003), at=(0.1, 1.98, 0.1), tint=0.5)

    # The cupcake stands on a bracket above the blind.
    kit.add(kit.box((1.1, 0.5, 0.1), 0.03, 2), trim, at=(0, front - 0.12, 2.42), tint=0.6)
    for x in (-0.4, 0.4):
        kit.add(kit.box((0.09, 0.3, 0.2), 0.02, 2), trim, at=(x, front - 0.08, 2.3), tint=0.5)
    cupcake(kit, (0, front - 0.03, 2.46), 1.12)
    resize(kit, 0.9)

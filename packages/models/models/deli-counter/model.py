"""The deli counter: cheeses, hams and pies behind a low curved glass, under a striped blind."""

import math

from mathutils import Matrix

from city import awning, glass
from kit import material, metal, paint, plain, wood
from shop import HERE, fruit, globe, put, spot, stock, wrap


@material
def tiles(n, first="cream", second="duck egg", size=0.2):
    """Small glazed tiles in two colours, for walls that face along x or y."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    x, y, z = split.outputs
    along = n.math("DIVIDE", n.math("ADD", n.math("ADD", x, y), 50.0), size)
    up = n.math("DIVIDE", n.math("ADD", z, 50.0 - size * 0.15), size)
    odd = n.math("MODULO", n.math("ADD", n.math("FLOOR", along), n.math("FLOOR", up)), 2.0)
    near = lambda v: n.math("ABSOLUTE", n.math("SUBTRACT", n.math("FRACT", v), 0.5))
    joint = n.smooth(n.math("MAXIMUM", near(along), near(up)), 0.455, 0.475)
    shade = n.mix(joint, n.mix(odd, first, second), "#b8ab95")
    return n.finish(shade, n.math("ADD", 0.22, n.math("MULTIPLY", joint, 0.5)), height=n.math("SUBTRACT", 1.0, joint), bump=0.005, edges=0.2)


def build(kit):
    red, cream, steel = paint("barn red", 0.3, edges=0.4), paint("cream", 0.35, edges=0.4), metal("steel", 0.25, 0.85)
    dark, oak = plain("charcoal", 0.55), wood("oak")
    # The counter: a dark foot, tiled front and sides, and a steel bed.
    kit.add(kit.box((5.0, 1.5, 0.12), 0.02, 2), dark, at=(0, -0.24, 0.06), tint=0.4)
    kit.add(kit.box((5.1, 1.6, 0.74), 0.03, 3), tiles(), at=(0, -0.24, 0.48), tint=0.5, density=1.4)
    kit.add(kit.box((5.2, 1.7, 0.08), 0.03, 3), red, at=(0, -0.24, 0.87), tint=0.5)
    bed = spot((0, -0.42, 0.98), (9, 0, 0))
    put(kit, bed, kit.box((4.9, 1.16, 0.05), 0.014, 1), steel, tint=0.6)
    # The glass in front: low, curved and held by posts.
    count = kit.pick(8, 4, 2)
    arc = [(-1.02 + 0.32 * (1 - math.cos(math.pi / 2 * i / count)), 0.9 + 0.5 * math.sin(math.pi / 2 * i / count)) for i in range(count + 1)]
    outline = arc + [(y + 0.022, z - 0.012) for y, z in reversed(arc)]
    for x in (-2.5, -0.85, 0.85, 2.5):
        kit.add(kit.plate([(y - 0.014, z + 0.01) for y, z in arc] + [(y + 0.05, z - 0.03) for y, z in reversed(arc)], 0.06, 0.012, 2), steel, matrix=Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.6)
    # Only a lip of glass, so that the food can be seen over it.
    kit.add(kit.box((4.98, 0.03, 0.2), 0.012, 2), glass(), at=(0, -1.03, 1.0), tint=0.6)
    kit.add(kit.rod(0.026, 5.04, 14), steel, at=(0, -0.7, 1.4), turn=(0, 90, 0), tint=0.6)
    # The wall behind, with shelves, and the blind over everything.
    kit.add(kit.box((5.1, 0.14, 2.5), 0.03, 3), cream, at=(0, 1.02, 1.25), tint=0.5)
    kit.add(kit.box((4.9, 0.03, 0.9), 0.008, 1), tiles("cream", "sunshine"), at=(0, 0.945, 1.36), tint=0.5)
    kit.add(kit.box((4.7, 0.03, 1.4), 0.02, 2), red, at=(0, 1.09, 1.3), tint=0.5)
    for x in (-2.48, 2.48):
        kit.add(kit.box((0.13, 0.13, 2.46), 0.03, 3), red, at=(x, 0.9, 1.23), tint=0.55)
        kit.add(kit.box((0.1, 0.1, 1.4), 0.024, 3), red, at=(x, -0.44, 1.58), tint=0.55)
        kit.add(kit.box((0.1, 1.4, 0.1), 0.024, 3), red, at=(x, 0.24, 2.26), tint=0.55)
    kit.add(kit.box((4.8, 0.3, 0.05), 0.014, 2), oak, at=(0, 0.8, 1.72), tint=0.6)
    awning(kit, 5.1, 1.72, 0.36, (0, 1.0, 2.64), "barn red", "cream", 0.425)
    kit.add(kit.box((5.14, 0.2, 0.1), 0.03, 3), red, at=(0, 1.0, 2.64), tint=0.5)

    # What there is to eat. Wheels and wedges of cheese on the left, hams in the middle and pies on the right.
    fine = kit.pick(30, 26, 32)

    def wheel(b, rind, inside):
        turn = 285
        steps = kit.pick(24, 14, 8)
        edge = [(0.21 * math.cos(math.radians(turn * i / steps)), 0.21 * math.sin(math.radians(turn * i / steps))) for i in range(steps + 1)] + [(0.0, 0.0)]
        lie = b @ spot((0, 0, 0.09), (90, 0, 0))
        put(kit, lie, kit.plate(edge, 0.15, 0.012, 2), plain(inside, 0.5), tint=0.5)
        put(kit, b, kit.rod(0.012, 0.01, 6), plain(inside, 0.5), (0, 0, 0.1))
        ring = [(x * 1.03, z * 1.03) for x, z in edge[:-1]] + [(x * 0.9, z * 0.9) for x, z in reversed(edge[:-1])]
        put(kit, lie, kit.plate(ring, 0.165, 0.008, 1), plain(rind, 0.35), tint=0.5)

    def ham(b):
        put(kit, b, kit.blob([((0, 0, 0.17), (0.44, 0.34, 0.32)), ((0.18, 0, 0.17), (0.3, 0.26, 0.26)), ((0.3, 0, 0.17), (0.2, 0.17, 0.17))], 0.025, 6, kit.pick(900, 400, 150)), fruit("#d9715f", "#eb9a80", 0.4), tint=0.5)
        put(kit, b, kit.rod(0.13, 0.03, fine, 0.008), plain("#f3b9a4", 0.5), (-0.205, 0, 0.17), (0, 90, 0), tint=0.6)
        put(kit, b, kit.rod(0.035, 0.24, 12), plain("cream", 0.6), (0.45, 0, 0.17), (0, 90, 0), tint=0.6)
        put(kit, b, kit.ball((0.07, 0.12, 0.09), 12), plain("cream", 0.6), (0.56, 0, 0.17), tint=0.6)

    def pie(b):
        crust = plain("#d99a4e", 0.7, 14.0, 0.004)
        put(kit, b, kit.lathe([(0.0, 0.0), (0.16, 0.0), (0.21, 0.09), (0.0, 0.09)], fine, sharp=50), steel, tint=0.5)
        put(kit, b, kit.lathe([(0.0, 0.17), (0.09, 0.155), (0.17, 0.115), (0.185, 0.09), (0.0, 0.08)], fine, sharp=60), crust, tint=0.6)
        for i in range(kit.pick(12, 9, 0)):
            put(kit, b @ spot((0, 0, 0), (0, 0, 360 * i / kit.pick(12, 9, 1))), kit.ball((0.06, 0.09, 0.045), 8), crust, (0.195, 0, 0.1), tint=0.4)
        for turn in (0, 60, 120):
            put(kit, b, kit.box((0.13, 0.022, 0.014), 0.004, 1), plain("#8a4a24", 0.6), (0, 0, 0.17), (0, 0, turn), tint=0.5)

    def sausage(b):
        for i, y in enumerate((-0.12, 0, 0.12)):
            put(kit, b, kit.tube([(-0.26, y, 0.05), (-0.13, y + 0.012, 0.055), (0.13, y - 0.012, 0.055), (0.26, y, 0.05)], [0.02, 0.052, 0.054, 0.054, 0.052, 0.02], segments=12, along=kit.pick(10, 10, 5)), fruit("#a63d2c", "#c4573c", 0.35), tint=0.4 + 0.15 * i)

    on = lambda x, y, turn=0: bed @ spot((x, y, 0.045), (0, 0, turn))
    stock(kit, lambda b: wheel(b, "barn red", "sunshine"), [on(-2.12, -0.26, 200), on(-1.58, 0.24, 160)])
    stock(kit, lambda b: wheel(b, "#e6bd5c", "#fbeec4"), [on(-1.58, -0.28, 215), on(-2.12, 0.26, 185)])
    stock(kit, ham, [on(-0.62, 0.24, 8), on(0.42, 0.24, -6)])
    stock(kit, sausage, [on(-0.86, -0.28, 5), on(-0.16, -0.28, -4), on(0.54, -0.28, 3)])
    stock(kit, pie, [on(x, y) for x in (1.3, 1.76, 2.22) for y in (-0.26, 0.22)])
    # Small flags with prices, and dividers of green leaves.
    for x in (-1.2, 1.0):
        for i in range(kit.pick(7, 5, 3)):
            y = -0.48 + 0.96 * i / (kit.pick(7, 5, 3) - 1)
            put(kit, bed, globe(kit, (0.15, 0.18, 0.12), 12), fruit("deep leaf", "leaf", 0.6), (x, y, 0.07), (0, 0, 40 * i), tint=0.3 + 0.08 * i)
    for i, x in enumerate((-1.85, -0.5, 0.2, 1.53, 2.0)):
        put(kit, bed, kit.box((0.2, 0.02, 0.13), 0.01, 2), plain("cream", 0.5), (x, -0.53, 0.12), (-14, 0, 0), tint=0.6)
        put(kit, bed, kit.box((0.12, 0.026, 0.03), 0.004, 1), plain("barn red", 0.5), (x, -0.53, 0.13), (-14, 0, 0), tint=0.6)
    # Scales on the counter's back edge, and jars on the shelf.
    kit.add(kit.box((0.4, 0.32, 0.12), 0.035, 3), cream, at=(1.9, 0.38, 0.97), tint=0.5)
    kit.add(kit.rod(0.2, 0.03, 32, 0.01), steel, at=(1.9, 0.38, 1.07), tint=0.6)
    kit.add(kit.rod(0.17, 0.07, 36, 0.02), red, at=(1.9, 0.52, 1.26), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.rod(0.135, 0.02, 32, 0.006), cream, at=(1.9, 0.483, 1.26), turn=(90, 0, 0), tint=0.7)

    def jar(b, look):
        if kit.detail == "low":
            put(kit, b, wrap(kit, [(0.0, 0.0), (0.115, 0.0), (0.115, 0.23)], 6), paint(look, 0.12), tint=0.6)
            put(kit, b, wrap(kit, [(0.1, 0.23), (0.1, 0.29), (0.0, 0.29)], 6), plain("sunshine", 0.4), tint=0.6)
            return
        put(kit, b, kit.lathe([(0.0, 0.0), (0.1, 0.0), (0.115, 0.02), (0.115, 0.2), (0.085, 0.24), (0.0, 0.24)], kit.pick(20, 18, 28), sharp=60), paint(look, 0.12), tint=0.6)
        put(kit, b, kit.lathe([(0.0, 0.29), (0.092, 0.29), (0.1, 0.27), (0.1, 0.235), (0.0, 0.235)], kit.pick(20, 18, 28), sharp=50), plain("sunshine", 0.4), tint=0.6)

    for k, look in enumerate(("deep leaf", "pumpkin", "barn red")):
        stock(kit, lambda b, c=look: jar(b, c), [spot((-2.1 + 0.3 * i, 0.78, 1.745)) for i in range(15) if i % 3 == k])

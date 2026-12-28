"""An award: an enormous ice cream with four scoops, held up by golden arms."""

import math
import random

from mathutils import Matrix, Vector

from awards import TOP, baked, cherry, crumb, everything, gold, place, plinth, sauce
from kit import material, paint


@material
def scoop_ice(n, colour, fleck=None):
    """Ice cream, rougher where the scoop tore it."""
    at = n.attribute("local", vector=True)
    torn = n.noise(at, 13.0, 4.0, 0.6)
    shade = n.mix(n.smooth(torn, 0.35, 0.7, 0.0, 0.4), colour, n.darker(colour, 0.82))
    if fleck:
        bits = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 17.0})
        shade = n.mix(n.smooth(bits, 0.22, 0.17), shade, fleck)
    return n.finish(shade, 0.42, height=torn, bump=0.007, creases=0.45)


def scoop(kit, seed, size):
    """A ball with a ragged skirt where it was pressed down."""
    shuffle = random.Random(seed)
    balls = [((0, 0, 0), size)]
    for i in range(17):
        a = 2 * math.pi * i / 17 + shuffle.uniform(-0.1, 0.1)
        balls.append(((size * 0.45 * math.cos(a), size * 0.45 * math.sin(a), -size * shuffle.uniform(0.24, 0.32)), size * shuffle.uniform(0.17, 0.27)))
    return kit.blob(balls, kit.pick(0.011, 0.015, 0.024), 3, kit.pick(2800, 820, 260))


def build(kit):
    plinth(kit, "blossom")
    group, shine = everything(kit), gold()
    tip, brim, wide = TOP + 0.03, TOP + 0.52, 0.225
    # The wafer, with ridges that cross.
    around, rows = kit.pick(84, 48, 16), kit.pick(30, 16, 6)
    vertices, faces, mask = [], [], []
    for row in range(rows + 1):
        s = row / rows
        for i in range(around):
            a = 2 * math.pi * i / around
            net = max(abs(math.cos(a * 6 + s * 13)), abs(math.cos(a * 6 - s * 13))) ** 8
            r = 0.012 + (wide - 0.012) * s + 0.0105 * net * min(1, s * 5)
            vertices.append((r * math.cos(a), r * math.sin(a), tip + (brim - tip) * s))
            mask.append(0.25 + 0.6 * net)
    for row in range(rows):
        for i in range(around):
            j = (i + 1) % around
            faces.append((row * around + i, row * around + j, (row + 1) * around + j, (row + 1) * around + i))
    # Closed at both ends, so that it is clear which side is out.
    for ring, z in ((0, tip), (rows, brim)):
        vertices.append((0.0, 0.0, z))
        mask.append(0.4)
        faces += [(ring * around + i, ring * around + (i + 1) % around, len(vertices) - 1) for i in range(around)]
    lookup = {tuple(round(c, 4) for c in v): m for v, m in zip(vertices, mask)}
    data = kit.mesh(vertices, faces)
    group.add(data, baked("#efb765", "#c47b33", 0.6), mask=[lookup.get(tuple(round(c, 4) for c in v.co), 0.4) for v in data.vertices], tint=0.5)
    group.add(kit.ring(wide + 0.004, 0.022, 72, 12), baked("#efb765", "#c47b33", 0.6), at=(0, 0, brim), mask=0.5, tint=0.6)
    # The holder.
    level = TOP + 0.3
    group.add(kit.ring(wide * 0.62, 0.0165, 72, 14), shine, at=(0, 0, level), tint=0.6)
    for turn in (-90, 30, 150):
        a = math.radians(turn)
        path = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((wide * 0.63, level), (0.215, level + 0.015), (0.25, level - 0.1), (0.235, TOP + 0.09), (0.3, TOP + 0.02), (0.33, TOP + 0.03))]
        group.add(kit.tube(path, [0.013, 0.016, 0.018, 0.018, 0.02, 0.014], segments=16, along=34), shine, tint=0.6)
        group.add(kit.ball((0.05, 0.05, 0.05), 20), shine, at=path[-1], tint=0.6)

    pink, mint, vanilla, brown = scoop_ice("#f2929c"), scoop_ice("#a5dcb4", "#5a3423"), scoop_ice("#fbe6b0"), scoop_ice("#7d4a30")
    z = brim + 0.105
    for (x, y, up, size), look, seed in (((-0.15, -0.03, 0, 0.34), pink, 1), ((0.15, -0.03, 0, 0.34), mint, 2), ((0.0, 0.13, 0.02, 0.32), brown, 3), ((0.0, 0.0, 0.225, 0.35), vanilla, 4)):
        group.add(scoop(kit, seed, size), look, at=(x, y, z + up), turn=(0, 0, 40 * seed), tint=0.6)
    # Chocolate sauce over the top.
    top = Vector((0, 0, z + 0.225))
    radius = 0.176
    balls = []
    for turn, far in ((-95, 82), (-50, 55), (-140, 62), (0, 74), (180, 70), (50, 58), (95, 78), (135, 52)):
        for k in range(10):
            a, b = math.radians(turn), math.radians(far * k / 9)
            spot = top + Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))) * radius
            balls.append((tuple(spot), 0.058 if k < 9 else 0.07))
    balls.append((tuple(top + Vector((0, 0, radius - 0.012))), (0.2, 0.2, 0.05)))
    group.add(kit.blob(balls, kit.pick(0.008, 0.011, 0.017), 4, kit.pick(3800, 1000, 300)), sauce("#4a2415", 0.1), tint=0.5)
    cherry(kit, group, (0, 0, z + 0.225 + radius + 0.055), 0.115)
    # A rolled wafer, and sprinkles.
    roll = place((0.13, 0.09, z + 0.42), x=-14, y=24)
    group.add(kit.rod(0.036, 0.42, 30, 0.006), crumb("#e3a85a", "#b97532", 14.0, 0.6), matrix=roll, tint=0.6)
    group.add(kit.rod(0.024, 0.424, 20, 0.004), paint("#5a2f1c", 0.5), matrix=roll, tint=0.4)
    if kit.detail != "low":
        shuffle = random.Random(4)
        for k, colour in enumerate(("sunshine", "sky", "barn red")):
            mine = []
            for _ in range(9):
                a, b = shuffle.uniform(0, 2 * math.pi), math.radians(shuffle.uniform(18, 62))
                out = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)))
                mine.append(Matrix.Translation(top + out * (radius + 0.028)) @ out.to_track_quat("X", "Z").to_matrix().to_4x4() @ Matrix.Rotation(shuffle.uniform(0, 3), 4, "X"))
            group.copies(kit.ball((0.0125, 0.0125, 0.036), 8), paint(colour, 0.3, edges=0.0), mine, tint=0.6, density=0.8)

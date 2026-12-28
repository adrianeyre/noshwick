"""An award: a dainty sandwich on a plate, with a feather that floats above it."""

import math

from awards import Group, TOP, baked, crumb, dish, everything, glaze, gold, place, plinth, sauce
from kit import material, paint, plain


@material
def down(n):
    at = n.attribute("local", vector=True)
    barbs = n.noise(n.stretch(at, (3.0, 30.0, 30.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(barbs, 0.35, 0.65, 0.0, 0.4), "#fffaf0", "#bfe0e8")
    shade = n.mix(n.smooth(n.attribute("mask"), 0.5, 1.0, 0.0, 0.85), shade, "sky")
    return n.finish(shade, 0.7, height=barbs, bump=0.003, creases=0.25)


def corner(size, soft, count=6):
    """A triangle with its square corner at the back, and round corners."""
    spots = [(0, -size * 0.62), (size, size * 0.38), (-size, size * 0.38)]
    line = []
    for i in range(3):
        a, b, c = spots[i - 1], spots[i], spots[(i + 1) % 3]
        ways = []
        for other in (a, c):
            far = math.dist(b, other)
            ways.append((b[0] + (other[0] - b[0]) / far * soft, b[1] + (other[1] - b[1]) / far * soft))
        for k in range(count + 1):
            t = k / count
            line.append(tuple((1 - t) ** 2 * ways[0][d] + 2 * t * (1 - t) * b[d] + t * t * ways[1][d] for d in (0, 1)))
    return line


def sandwich(kit, group):
    steps = kit.pick(6, 3, 1)
    # A plate stands up, so each layer is laid down.
    lay = lambda size, thick, z, look, soft=0.05, tint=0.6, turn=0, mask=0.0, edge=0.01: group.add(kit.plate([(x, -y) for x, y in corner(size, soft, steps)], thick, edge, 3), look, matrix=place((0, 0, z + thick / 2), z=turn) @ place(x=90), tint=tint, mask=mask)
    size = 0.31
    white, crust = crumb("#fff1d2", "#e9cd97", 22.0), baked("#d99a4e", "#a5622a", 0.6)
    for z in (0.0, 0.205):
        lay(size * 1.02, 0.074, z, crust, tint=0.5, mask=0.4, edge=0.016)
        lay(size * 0.985, 0.0785, z - 0.002, white, tint=0.6, edge=0.012)
    lay(size * 1.03, 0.022, 0.082, plain("#8cc34a", 0.42, 12.0, 0.004), tint=0.6, turn=2)
    lay(size * 0.99, 0.03, 0.103, sauce("#d8392a", 0.24), tint=0.6, turn=-1)
    lay(size * 1.01, 0.024, 0.134, paint("#ffc83d", 0.34, edges=0.0), tint=0.7, turn=1)
    lay(size * 0.985, 0.022, 0.157, plain("#ef9d92", 0.4), tint=0.6)
    lay(size * 1.03, 0.022, 0.182, plain("#7cb342", 0.42, 12.0, 0.004), tint=0.5, turn=-2)
    if kit.detail != "low":
        # The edge of the lettuce curls out from between the layers.
        for z, shift in ((0.09, 0.0), (0.192, 1.5)):
            for way in (-1, 1):
                a, b = (0.0, -size * 0.6), (way * size * 0.97, size * 0.36)
                path = []
                for i in range(19):
                    t = 0.04 + 0.92 * i / 18
                    wave = math.sin(i * 1.9 + shift)
                    path.append((a[0] + (b[0] - a[0]) * t + way * 0.006, a[1] + (b[1] - a[1]) * t - 0.008 - 0.006 * wave, z + 0.011 * wave))
                group.add(kit.tube(path, [0.011, 0.0125, 0.011], segments=10, along=72), plain("#8cc34a", 0.42), tint=0.7)


def build(kit):
    plinth(kit, "duck egg")
    base, shine = everything(kit), gold()
    dish(kit, base, 0.435, glaze(), shine, TOP - 0.004)
    sandwich(kit, Group(kit, place((0.0, 0.02, TOP + 0.026), z=0)))
    # An olive on a golden pick.
    base.add(kit.rod(0.008, 0.3, 12), shine, at=(0.0, 0.0, TOP + 0.4), tint=0.6)
    base.add(kit.ball((0.1, 0.1, 0.092), 28), paint("#8fa53c", 0.2, edges=0.0), at=(0, 0, TOP + 0.36), tint=0.6)
    base.add(kit.ball((0.034, 0.034, 0.03), 14), sauce("#d3301f", 0.25), at=(0.0, -0.043, TOP + 0.365), tint=0.6)
    for x, y in ((-0.24, -0.24), (-0.3, -0.16), (0.27, -0.21)):
        base.add(kit.ball((0.08, 0.08, 0.076), 24), sauce("#d8392a", 0.16), at=(x, y, TOP + 0.075), tint=0.6)
        base.add(kit.ball((0.03, 0.03, 0.012), 12), plain("#5f8a35", 0.6), at=(x, y, TOP + 0.113), tint=0.5)

    # The feather rests on the pick's tip.
    feather = Group(kit, place((0.02, 0.0, TOP + 0.625), x=-14, y=34))
    spine = lambda s: (0.05 * math.sin(s * 2.6) - 0.02, 0.0, -0.32 + 0.72 * s)
    along, across = kit.pick(64, 32, 12), kit.pick(5, 3, 2)
    vertices, faces, mask = [], [], []
    for i in range(along + 1):
        s = 0.2 + 0.8 * i / along
        t = (s - 0.2) / 0.8
        wide = 0.115 * math.sin(math.pi * min(1, t**0.62 * 0.985 + 0.012)) ** 0.7
        for j in range(-across, across + 1):
            side = j / across
            # Barbs sweep up from the spine, and some have parted.
            notch = 1 - (0.3 if i % 9 in (4,) and j in (-across, across) and kit.detail != "low" else 0)
            x, y, z = spine(s)
            vertices.append((x + wide * side * notch, y - 0.055 * side * side * 0.8 + 0.0, z + 0.06 * abs(side) * (1 - t * 0.5)))
            mask.append(t)
    row = 2 * across + 1
    for i in range(along):
        for j in range(row - 1):
            faces.append((i * row + j, (i + 1) * row + j, (i + 1) * row + j + 1, i * row + j + 1))
    data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.011, "offset": 0.0}))
    data.shade_smooth()
    shares = [max(0.0, min(1.0, (v.co.z + 0.18) / 0.6)) for v in data.vertices]
    feather.add(data, down(), mask=shares, tint=0.6, grain=2, density=1.5)
    feather.add(kit.tube([spine(s) for s in (0.0, 0.2, 0.4, 0.6, 0.8, 0.97)], [0.012, 0.011, 0.009, 0.006, 0.003], segments=12, along=30), shine, tint=0.6)

"""A tea house: paper screens round a wooden room on a raised floor, under a wide grey roof whose corners turn up."""

import math

from garden import stones
from harbour import shift
from kit import paint, plain, wood
from mathutils import Matrix
from shop import HERE, put, spot
from sushi import lantern, noren, shoji, tiled_roof


def corner_roof(kit, half, deep, low, high, top, look):
    """Four slopes from the eaves at `low` to a rectangle at `high`. half and deep are of the eaves, and top of the rectangle."""
    rows = kit.pick(7, 4, 3)
    around = kit.pick(26, 14, 7)
    vertices, faces = [], []
    ring = []
    for side in range(4):
        for i in range(around):
            ring.append((side, i / around * 2 - 1))
    for lift in (0.0, 0.1):
        for k in range(rows + 1):
            t = k / rows
            # The slope is hollow: shallow at the eaves and steep at the top.
            z = low + (high - low) * (0.55 * t + 0.45 * t * t) + lift
            x, y = half + (top[0] - half) * t, deep + (top[1] - deep) * t
            for side, s in ring:
                turned_up = 0.42 * abs(s) ** 5 * (1 - t) ** 2
                px, py = ((s * x, -y), (x, s * y), (-s * x, y), (-x, -s * y))[side]
                vertices.append((px, py, z + turned_up))
    n = len(ring)
    outer = (rows + 1) * n
    for k in range(rows):
        for i in range(n):
            j = (i + 1) % n
            faces.append((outer + k * n + i, outer + k * n + j, outer + (k + 1) * n + j, outer + (k + 1) * n + i))
            faces.append((k * n + i, (k + 1) * n + i, (k + 1) * n + j, k * n + j))
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, outer + j, outer + i))
    data = kit.mesh(vertices, faces)
    data.set_sharp_from_angle(angle=math.radians(28))
    kit.add(data, look, tint=0.4)

    def at(side, s, t, lift):
        z = low + (high - low) * (0.55 * t + 0.45 * t * t) + 0.1 + lift + 0.42 * abs(s) ** 5 * (1 - t) ** 2
        x, y = half + (top[0] - half) * t, deep + (top[1] - deep) * t
        px, py = ((s * x, -y), (x, s * y), (-s * x, y), (-x, -s * y))[side]
        return (px, py, z)

    return at


def build(kit):
    oak, dark = wood("oak"), wood("dark oak")
    grey = paint("#5f6b78", 0.42, edges=0.3)
    w, d = 4.2, 3.4
    floor = 0.5
    # Stones under a raised floor that is wider than the room.
    stones(kit, [((x, y, 0.13), (0.5, 0.5, 0.34), 40 * i) for i, (x, y) in enumerate([(x, y) for x in (-2.0, -0.68, 0.68, 2.0) for y in (-1.95, 0, 1.7)])], 5)
    put(kit, HERE, kit.box((w + 0.5, d + 0.9, 0.12), 0.03, 2), dark, (0, -0.2, floor - 0.18), tint=0.4)
    boards = kit.pick(12, 8, 5)
    for i in range(boards):
        put(kit, HERE, kit.box(((w + 0.6) / boards - 0.015, d + 1.0, 0.1), 0.018, 2), oak, (-(w + 0.6) / 2 + (w + 0.6) * (i + 0.5) / boards, -0.2, floor - 0.06), tint=0.35 + 0.1 * (i % 4))
    put(kit, HERE, kit.box((1.5, 0.42, 0.2), 0.04, 3), dark, (0, -d / 2 - 0.95, 0.1), tint=0.5)
    # Posts, beams and walls of paper.
    wall = 1.75
    for x in (-w / 2, -0.75, 0.75, w / 2):
        for y in (-d / 2, d / 2):
            put(kit, HERE, kit.box((0.15, 0.15, wall), 0.022, 2), dark, (x, y, floor + wall / 2), tint=0.5)
    for z in (floor + 0.06, floor + wall - 0.05):
        for y in (-d / 2, d / 2):
            put(kit, HERE, kit.box((w + 0.1, 0.12, 0.12), 0.02, 2), dark, (0, y, z), tint=0.55)
        for x in (-w / 2, w / 2):
            put(kit, HERE, kit.box((0.12, d, 0.12), 0.02, 2), dark, (x, 0, z), tint=0.6)
    mid = floor + wall / 2
    each = w / 2 - 0.75 - 0.15
    for x in (-1, 1):
        shoji(kit, spot((x * (0.75 + w / 2) / 2, -d / 2 + 0.01, mid)), each, wall - 0.22, 3, 4)
        shoji(kit, spot((x * (0.75 + w / 2) / 2, d / 2 - 0.01, mid), (0, 0, 180)), each, wall - 0.22, 3, 4)
        for y in (-0.82, 0.82):
            shoji(kit, spot((x * (w / 2 - 0.01), y, mid), (0, 0, 90 * x)), 1.56, wall - 0.22, 4, 4)
        put(kit, HERE, kit.box((0.13, 0.13, wall), 0.02, 2), dark, (x * w / 2, 0, mid), tint=0.5)
    shoji(kit, spot((0, d / 2 - 0.01, mid), (0, 0, 180)), 1.34, wall - 0.22, 3, 4)
    # The door stands open behind a curtain. Inside are a mat and a glow.
    put(kit, HERE, kit.box((1.36, 0.06, wall - 0.2), 0.01, 1), plain("#6b4430", 0.8), (0, -d / 2 + 0.36, mid), tint=0.3)
    shoji(kit, spot((0.36, -d / 2 + 0.1, mid)), 0.64, wall - 0.22, 2, 4)
    noren(kit, spot((0, -d / 2 - 0.12, floor + wall - 0.17)), 1.3, 0.72, "#2f5f93", flaps=3)
    # The lower roof, a short wall, and the upper roof with its ridge.
    low = floor + wall + 0.02
    at = corner_roof(kit, 2.72, 2.5, low, low + 1.0, (1.25, 0.95), grey)
    if kit.detail != "low":
        # Round ribs run down each slope.
        for side, count in ((0, 12), (2, 12), (1, 10), (3, 10)):
            for i in range(count):
                s = (i + 0.5) / count * 2 - 1
                line = [at(side, s, t, 0.0) for t in (0.0, 0.12, 0.35, 0.65, 1.0)]
                put(kit, HERE, kit.tube(line, [0.055, 0.04], 6, kit.pick(8, 6, 4)), grey, tint=0.55 + 0.1 * (i % 2), density=0.7)
    for side in range(4):
        line = [at(side, 1.0, t, 0.01) for t in (0.0, 0.12, 0.35, 0.65, 1.0)]
        put(kit, HERE, kit.tube(line, [0.1, 0.075], 10, 12), grey, tint=0.7)
        x, y, z = at(side, 1.0, 0.0, 0.02)
        put(kit, HERE, kit.ball((0.23, 0.23, 0.23), 18), paint("#f2b632", 0.3, 0.3), (x, y, z), tint=0.5, density=0.7)
    top = low + 1.08
    put(kit, HERE, kit.box((2.35, 1.72, 0.5), 0.02, 2), plain("#fff3da", 0.8, 40.0, 0.0008), (0, 0, top + 0.18), tint=0.6)
    for x in (-1.12, -0.38, 0.38, 1.12):
        for y in (-0.87, 0.87):
            put(kit, HERE, kit.box((0.1, 0.05, 0.5), 0.012, 1), dark, (x, y, top + 0.18), tint=0.5)
    reach, rise = 1.32, 0.9
    long = math.hypot(reach, rise)
    for turn in (0, 180):
        side = Matrix.Rotation(math.radians(turn), 4, "Z") @ spot((0, -reach, top + 0.42), (math.degrees(math.atan2(rise, reach)), 0, 0))
        tiled_roof(kit, side, 3.0, long, kit.pick(4, 3, 3), grey)
    ridge = top + 0.42 + rise
    put(kit, HERE, kit.box((3.16, 0.26, 0.24), 0.05, 3), grey, (0, 0, ridge + 0.06), tint=0.6)
    for x in (-1, 1):
        gable = [(-reach + 0.3, 0.0), (0.0, rise - 0.16), (reach - 0.3, 0.0)]
        put(kit, spot((x * 1.18, 0, top + 0.42), (0, 0, 90)), kit.plate(gable, 0.06, 0.012, 1), plain("#fff3da", 0.8), tint=0.55)
        put(kit, HERE, kit.box((0.2, 0.32, 0.38), 0.07, 3), grey, (x * 1.55, 0, ridge + 0.13), tint=0.7)
    for x in (-1, 1):
        lantern(kit, spot((x * 1.15, -d / 2 - 0.42, floor + 0.98)), 0.24, 0.54, ribs=7, segments=32)
        put(kit, HERE, kit.tube([(x * 1.15, -d / 2 - 0.42, floor + 1.5), (x * 1.15, -d / 2 - 0.42, low + 0.2)], [0.014, 0.014], 6, 1), dark, density=0.5)
    shift(kit, y=0.03)
